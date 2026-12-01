import React, { lazy } from "react";
import { Home } from "./pages/Home";
import { PageBoundary } from "./components/layout/PageBoundary";

const StorePage = lazy(() => import('./pages/StorePage'));
const ProductPage = lazy(() => import('./pages/ProductPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const RefundPolicyPage = lazy(() => import('./pages/RefundPolicyPage'));
const NewsletterActionPage = lazy(() => import('./pages/NewsletterActionPage').then(module => ({ default: module.NewsletterActionPage })));

export default function App() {
  const pathname =
    typeof window !== "undefined" ? window.location.pathname.replace(/\/+$/, "") || "/" : "/";

  let page = <Home />;

  if (pathname === "/newsletter/confirm" || pathname === "/newsletter/unsubscribe") {
    return <PageBoundary><NewsletterActionPage action={pathname.endsWith('/confirm') ? 'confirm' : 'unsubscribe'} /></PageBoundary>;
  }
  if (pathname === "/refund-policy") {
    page = <RefundPolicyPage />;
  } else if (pathname === "/store/checkout") {
    page = <CheckoutPage />;
  } else if (pathname.startsWith("/store/product/")) {
    page = <ProductPage />;
  } else if (pathname === "/store") {
    page = <StorePage />;
  }

  return <PageBoundary>{page}</PageBoundary>;
}
