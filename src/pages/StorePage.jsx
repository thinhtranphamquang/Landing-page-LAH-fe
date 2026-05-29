import React, { useEffect, useMemo, useState } from "react";
import { CookieBanner, CustomCursor } from "../components/elements";
import { Footer, StoreNavbar } from "../components/layout";
import { useEdgeCursor } from "../hooks";
import { getCategories, getProducts } from "../services/storeService";

const INITIAL_VISIBLE_COUNT = 6;
const LOAD_MORE_STEP = 4;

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
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_COUNT);
  const { shellRef, cursor, handlePointerMove, resetCursor } = useEdgeCursor();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await getCategories();
        setCategories(data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);

        const data = await getProducts(activeCategory);

        setProducts(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [activeCategory]);

  // const filteredProducts = useMemo(() => {
  //   return products.filter((item) => item.category === activeCategory);
  // }, [activeCategory]);

  const visibleProducts = products.slice(0, visibleCount);
  const hasMore = visibleCount < products.length;

  const handleCategoryChange = (categoryId) => {
    setActiveCategory(categoryId);
    setVisibleCount(INITIAL_VISIBLE_COUNT);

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
          <h1>S T O R E</h1>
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
            {visibleProducts.map((item) => (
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
                    <p>{item.type}</p>
                  </div>
                </a>
              </article>
            ))}
          </div>
        </div>

        {hasMore ? (
          <div className="section-footer store-page-footer">
            <button className="action-button" type="button" onClick={() => setVisibleCount((count) => count + LOAD_MORE_STEP)}>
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
