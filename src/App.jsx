import React from "react";
import { Home, ProductPage, StorePage } from "./pages";

export default function App() {
  const pathname =
    typeof window !== "undefined" ? window.location.pathname.replace(/\/+$/, "") || "/" : "/";

  if (pathname.startsWith("/store/product/")) {
    return <ProductPage />;
  }

  if (pathname === "/store") {
    return <StorePage />;
  }

  return <Home />;
}
