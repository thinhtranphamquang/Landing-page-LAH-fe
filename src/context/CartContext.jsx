import { quoteCheckout } from "../services/checkoutService";
import { reconcileCart, sanitizeCart } from "../utils/cartData";
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

const CartContext = createContext(null);
const CART_STORAGE_KEY = "lah-store-cart";
const REVALIDATE_DELAY_MS = 300;

function readStoredCart() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const storedCart = window.localStorage.getItem(CART_STORAGE_KEY);
    const parsedCart = storedCart ? JSON.parse(storedCart) : [];
    return sanitizeCart(parsedCart);
  } catch {
    return [];
  }
}

function toCartItem(product, quantity) {
  return {
    id: product.id,
    title: product.title,
    type: product.type,
    deliveryType: product.deliveryType,
    price: product.price,
    imageUrl: product.imageUrl,
    shipsOn: product.shipsOn,
    availabilityNote: product.availabilityNote,
    quantity,
  };
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readStoredCart);
  const [isCartOpen, setIsCartOpen] = useState(false);
  // Titles of products the server no longer sells, removed from this cart on the last check.
  const [removedTitles, setRemovedTitles] = useState([]);
  const cartKey = items.map((item) => `${item.id}:${item.quantity}`).join("|");

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Cart still works in memory if the browser blocks localStorage.
    }
  }, [items]);

  // The cart lives in localStorage, so a product deleted or sold out in Admin
  // would stay here forever. Check it against the server whenever its products
  // or quantities change (including on page load); any edit in between cancels
  // the pending check, so the result always matches the current cart.
  useEffect(() => {
    if (!items.length) return undefined;
    let active = true;
    const timer = window.setTimeout(async () => {
      const result = await quoteCheckout(items);
      if (!active) return;
      const { items: next, removed } = reconcileCart(items, result);
      setItems(next);
      if (removed.length) {
        setRemovedTitles((current) => [...current, ...removed.map((item) => [item.title, item.type].filter(Boolean).join(" ") || item.id)]);
      }
    }, REVALIDATE_DELAY_MS);
    return () => { active = false; window.clearTimeout(timer); };
  }, [cartKey]);

  const addItem = (product, quantity = 1) => {
    if (!product || product.status === "SOLD OUT") return;
    const isDigital = product.deliveryType === "DIGITAL";
    if (!isDigital && (!Number.isInteger(quantity) || quantity < 1)) return;
    setRemovedTitles([]);
    setItems((currentItems) => {
      const existingItem = currentItems.find((item) => item.id === product.id);
      const nextQuantity = isDigital ? 1 : Math.min(99, (existingItem?.quantity ?? 0) + quantity);
      const nextItem = toCartItem(product, nextQuantity);

      if (existingItem) {
        return currentItems.map((item) => item.id === product.id ? nextItem : item);
      }

      return sanitizeCart([...currentItems, nextItem]);
    });
  };

  const increaseItem = (productId) => {
    setItems((currentItems) =>
      currentItems.map((item) => item.id === productId && item.deliveryType !== "DIGITAL"
        ? { ...item, quantity: Math.min(99, item.quantity + 1) }
        : item),
    );
  };

  const decreaseItem = (productId) => {
    setItems((currentItems) =>
      currentItems
        .map((item) => (item.id === productId ? { ...item, quantity: Math.max(0, item.quantity - 1) } : item))
        .filter((item) => item.quantity > 0),
    );
  };

  const removeItem = (productId) => {
    setItems((currentItems) => currentItems.filter((item) => item.id !== productId));
  };

  const itemCount = items.reduce((total, item) => total + item.quantity, 0);
  const subtotal = items.some(item => item.price == null) ? null : items.reduce((total, item) => total + item.price * item.quantity, 0);

  const value = useMemo(
    () => ({
      items,
      itemCount,
      subtotal,
      isCartOpen,
      addItem,
      increaseItem,
      decreaseItem,
      removeItem,
      clearCart: () => setItems([]),
      removedTitles,
      dismissRemoved: () => setRemovedTitles([]),
      openCart: () => setIsCartOpen(true),
      closeCart: () => setIsCartOpen(false),
    }),
    [items, itemCount, subtotal, isCartOpen, removedTitles],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}
