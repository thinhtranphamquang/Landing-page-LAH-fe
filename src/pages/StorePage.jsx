import { CommerceLayout } from '../components/layout/CommerceLayout';
import React, { useEffect, useState } from "react";
import { CookieBanner, CustomCursor } from "../components/elements";
import { Footer } from "../components/layout/Footer";
import { StoreNavbar } from "../components/layout/StoreNavbar";
import { useEdgeCursor } from "../hooks";
import { getActiveCategories, getProducts } from "../services/storeService";
import { formatPrice } from "../utils/money";

const INITIAL_VISIBLE_COUNT = 6;
function getInitialCategory() {
  if (typeof window === "undefined") {
    return "music";
  }

  const selected = new URLSearchParams(window.location.search).get("category");
  if (selected === "music" || selected === "merch") {
    return selected;
  }

  return "music";
}

export function StorePage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState(getInitialCategory);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [source, setSource] = useState("api");
  const [categoryError, setCategoryError] = useState(false);
  const [retry, setRetry] = useState(0);
  const { shellRef, cursor, handlePointerMove, resetCursor } = useEdgeCursor();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    // Only categories with products get a tab (MERCH is hidden while empty).
    getActiveCategories().then((result) => {
      if (!active) return;
      setCategories(result.categories);
      setCategoryError(Boolean(result.error));
      // An old link such as /store?category=merch would land on an empty, unlisted
      // category: switch to the first one that has products.
      const ids = result.categories.map((category) => category.id);
      setActiveCategory((current) => {
        if (!ids.length || ids.includes(current)) return current;
        setProducts([]);
        setPage(1);
        if (typeof window !== "undefined") window.history.replaceState({}, "", `/store?category=${encodeURIComponent(ids[0])}`);
        return ids[0];
      });
    });
    return () => { active = false; };
  }, [retry]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setSource("api");
    getProducts({ category: activeCategory, page, pageSize: INITIAL_VISIBLE_COUNT }).then((result) => {
      if (!active) return;
      setProducts((current) => result.error ? [] : page === 1 ? result.items : [...current, ...result.items]);
      setHasMore(result.pagination.hasMore);
      setSource(result.source);
      setLoading(false);
    });
    return () => { active = false; };
  }, [activeCategory, page, retry]);

  const handleCategoryChange = (categoryId) => {
    // Re-selecting the active tab must not clear the list: the fetch effect would not run again.
    if (categoryId === activeCategory) return;
    setActiveCategory(categoryId);
    setProducts([]);
    setPage(1);

    if (typeof window !== "undefined") {
      const nextUrl = `/store?category=${encodeURIComponent(categoryId)}`;
      window.history.replaceState({}, "", nextUrl);
    }
  };

  return (
    <div className="page-shell theme-store">
      <StoreNavbar />
      <main className="site-main store-page-main">
        <header className="store-page-header">
          <p className="section-index">Official Store</p>
          <h1><span aria-hidden="true">S T O R E</span><span className="sr-only">Store</span></h1>
        </header>

        <div className="store-filter-nav" role="tablist" aria-label="Store categories">
          {categories.map((category) => (
            <button
              key={category.id}
              className={`store-filter-pill${activeCategory === category.id ? " is-active" : ""}`}
              type="button"
              role="tab"
              aria-selected={activeCategory === category.id}
              onClick={() => handleCategoryChange(category.id)}
            >
              {category.label}
            </button>
          ))}
        </div>

        <div
          ref={shellRef}
          className={`store-grid-shell${cursor.visible ? ` is-edge-${cursor.side}` : ""}`}
          onMouseMove={handlePointerMove}
          onMouseLeave={resetCursor}
        >
          <CustomCursor visible={cursor.visible} side={cursor.side} x={cursor.x} y={cursor.y} />

          <div className="store-page-grid">
            {products.map((item) => (
              <article key={item.id} className="store-product-card">
                <a className="store-product-link" href={item.href} aria-label={`${item.title} ${item.type}`}>
                  <div className="store-product-image-wrap">
                    <img
                      className="store-product-image"
                      src={item.imageUrl}
                      alt={`${item.title} ${item.type}`}
                      loading="lazy"
                    />
                  </div>
                  <div className="store-product-copy">
                    <h2>{item.title}</h2>
                    <p>{item.typeLabel}</p>
                    {item.price != null ? <p className="store-product-price">{formatPrice(item.price)}</p> : null}
                  </div>
                </a>
              </article>
            ))}
          </div>
        </div>

        {loading ? <p role="status" className="api-feedback">Loading products…</p> : null}
        {source === "error" || categoryError ? <div role="alert" className="api-feedback">Unable to load the store. <button onClick={() => { setPage(1); setProducts([]); setRetry((n) => n + 1); }}>Retry</button></div> : null}
        {!loading && source === "api" && !categoryError && !products.length ? <p className="api-feedback">No products found for this category.</p> : null}
        {hasMore && !loading ? (
          <div className="section-footer store-page-footer">
            <button className="action-button" type="button" onClick={() => setPage((currentPage) => currentPage + 1)}>
              Load More
            </button>
          </div>
        ) : null}
      </main>

      <Footer />
      <CookieBanner />
    </div>
  );
}

export default function StoreRoute() { return <CommerceLayout><StorePage /></CommerceLayout>; }
