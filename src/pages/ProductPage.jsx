import { CommerceLayout } from '../components/layout/CommerceLayout';
import { formatPrice } from "../utils/money";
import React, { useEffect, useRef, useState } from "react";
import { CookieBanner } from "../components/elements";
import { Footer } from "../components/layout/Footer";
import { StoreNavbar } from "../components/layout/StoreNavbar";
import { useCart } from "../context";
import { getProductById } from "../services/storeService";

function getProductIdFromPath() {
  if (typeof window === "undefined") {
    return "";
  }

  const segments = window.location.pathname.split("/").filter(Boolean);
  return segments[segments.length - 1] ?? "";
}


export function ProductPage() {
  const productId = getProductIdFromPath();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState("api");
  const [retry, setRetry] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const { addItem, openCart } = useCart();
  const zoomRef = useRef(null);

  // Native <dialog>: showModal() traps focus, Esc closes it and focus returns to the trigger.
  const openZoom = () => {
    const dialog = zoomRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    document.documentElement.classList.add("is-zoom-open");
    // On phones the image is wider than the screen and pans: start from the middle.
    window.requestAnimationFrame(() => {
      dialog.scrollLeft = (dialog.scrollWidth - dialog.clientWidth) / 2;
      dialog.scrollTop = (dialog.scrollHeight - dialog.clientHeight) / 2;
    });
  };
  const closeZoom = () => zoomRef.current?.close();
  // Taps on the image itself must not close it (phones pan by dragging it).
  const handleZoomClick = (event) => { if (event.target.tagName !== "IMG") closeZoom(); };
  const handleZoomClosed = () => document.documentElement.classList.remove("is-zoom-open");

  useEffect(() => () => document.documentElement.classList.remove("is-zoom-open"), []);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    getProductById(productId).then((result) => {
      if (!isMounted) return;
      setProduct(result.product);
      setSource(result.source);
      setLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, [productId, retry]);

  if (loading) {
    return (
      <div className="page-shell theme-store">
        <StoreNavbar />
        <main className="site-main store-page-main product-page-main">
          <section className="product-not-found">
            <p className="section-index">Store Product</p>
            <h1>Loading product</h1>
          </section>
        </main>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="page-shell theme-store">
        <StoreNavbar />
        <main className="site-main store-page-main product-page-main">
          <section className="product-not-found">
            <p className="section-index">Store Product</p>
            <h1>{source === "error" ? "Unable to load product" : "Product not found"}</h1>
            {source === "error" ? <button className="action-button" onClick={() => setRetry((n) => n + 1)}>Retry</button> : null}
            <a className="action-button" href="/store">
              Back to Store
            </a>
          </section>
        </main>
        <Footer />
      </div>
    );
  }

  const isDigital = product.deliveryType === "DIGITAL";
  const decreaseQuantity =() => setQuantity((current) => Math.max(1, current - 1));
  const increaseQuantity = () => setQuantity((current) => Math.min(10, current + 1));
  const handleAddToCart = () => {
    if (product.status === "SOLD OUT") return;
    addItem(product, isDigital ? 1 : quantity);
    openCart();
  };

  return (
    <div className="page-shell theme-store">
      <StoreNavbar />
      <main className="site-main store-page-main product-page-main">
        <a className="store-back-link" href="/store">← Back to Store</a>
        <div className="product-layout">
          <div className="product-media">
            <button
              className="product-media-zoom"
              type="button"
              onClick={openZoom}
              aria-haspopup="dialog"
              aria-label={`View larger image of ${product.title}`}
            >
              <img src={product.imageUrl} alt={`${product.title} ${product.type}`} />
              <span className="product-zoom-hint" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" strokeWidth="1.8" />
                  <path d="M15 15l5 5M10.5 8v5M8 10.5h5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </span>
            </button>
          </div>

          {/* Click outside the image, the close button or Esc closes it. */}
          <dialog
            ref={zoomRef}
            className="product-zoom-dialog"
            aria-label={`${product.title} — larger image`}
            onClick={handleZoomClick}
            onClose={handleZoomClosed}
          >
            <button className="product-zoom-close" type="button" onClick={closeZoom} aria-label="Close larger image">
              ×
            </button>
            <img src={product.imageUrl} alt={`${product.title} ${product.type}`} />
          </dialog>

          <section className="product-details">
            <header className="product-header">
              <h1>
                {product.title} {product.typeLabel}
              </h1>
              <p className="product-price">{formatPrice(product.price)}</p>
              <span className={`product-status${product.status === "PRE-ORDER" ? " is-preorder" : ""}`}>
                {product.status}
              </span>
            </header>

            {/* A digital download is bought once per order, so there is no quantity to pick. */}
            {isDigital ? null : (
              <div className="product-quantity-block">
                <p>Quantity</p>
                <div className="product-quantity-controls" aria-label="Quantity selector">
                  <button type="button" onClick={decreaseQuantity} aria-label="Decrease quantity">
                    -
                  </button>
                  <span>{quantity}</span>
                  <button type="button" onClick={increaseQuantity} aria-label="Increase quantity">
                    +
                  </button>
                </div>
              </div>
            )}

            <button
              className="product-add-to-cart"
              type="button"
              aria-label={`Add ${product.title} to cart`}
              onClick={handleAddToCart}
              disabled={product.status === "SOLD OUT"}
            >
              {product.status === "SOLD OUT" ? "Sold out" : "Add to cart"}
            </button>

            {product.shipsOn ? <p className="product-ships-on">{isDigital ? "Delivery" : "Ships on"}: {product.shipsOn}</p> : null}

            <div className="product-note">
              <p>{product.availabilityNote}</p>
            </div>

            <div className="product-description">
              {product.description.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </section>
        </div>
      </main>
      <Footer />
      <CookieBanner />
    </div>
  );
}

export default function ProductRoute() { return <CommerceLayout><ProductPage /></CommerceLayout>; }
