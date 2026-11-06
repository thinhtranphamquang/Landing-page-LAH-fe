import React from "react";
import { CartSidebar } from "./components/layout";
import { CartProvider } from "./context";
import { CheckoutPage, Home, ProductPage, StorePage } from "./pages";
import { NewsletterActionPage } from "./pages/NewsletterActionPage";

export default function App() {
  const pathname =
    typeof window !== "undefined" ? window.location.pathname.replace(/\/+$/, "") || "/" : "/";

  let page = <Home />;

  if (pathname === "/newsletter/confirm" || pathname === "/newsletter/unsubscribe") {
    return <NewsletterActionPage action={pathname.endsWith('/confirm') ? 'confirm' : 'unsubscribe'} />;
  }
  if (pathname === "/store/checkout") {
    page = <CheckoutPage />;
  } else if (pathname.startsWith("/store/product/")) {
    page = <ProductPage />;
  } else if (pathname === "/store") {
    page = <StorePage />;
  }

  return (
    <CartProvider>
      {page}
      <CartSidebar />
    </CartProvider>
  );
}
