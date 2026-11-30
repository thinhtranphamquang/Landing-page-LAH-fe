import React, { useEffect, useState } from "react";
import { getActiveCategories } from "../../services/storeService";
import { storeItems } from "../../utils";

export function Store() {
  // Show every category until the store answers, then only those with products
  // (MERCH stays hidden while there is no merch). On error keep all links.
  const [items, setItems] = useState(storeItems);

  useEffect(() => {
    let active = true;
    getActiveCategories().then((result) => {
      if (!active || result.source === "error") return;
      const ids = new Set(result.categories.map((category) => category.id));
      setItems(storeItems.filter((item) => ids.has(item.title.toLowerCase())));
    });
    return () => { active = false; };
  }, []);

  return (
    <section id="store" className="content-section landing-store-section" aria-labelledby="landing-store-heading">
      <div className="store-stage">
        <div className="store-centerpiece">
          <p className="store-eyebrow">Lee Anh Huy Official</p>
          <h2 id="landing-store-heading">STORE</h2>
          <nav className="store-actions" aria-label="Store categories">
            {items.map((item) => (
              <a
                key={item.title}
                className="store-pill"
                href={`/store?category=${item.title.toLowerCase()}`}
                aria-label={`Open ${item.title}`}
              >
                <span>{item.title}</span>
                <span aria-hidden="true">↗</span>
              </a>
            ))}
          </nav>
        </div>
      </div>
    </section>
  );
}
