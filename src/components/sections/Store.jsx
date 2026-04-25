import React from "react";
import { storeItems } from "../../utils";

export function Store() {
  return (
    <section id="store" className="content-section">
      <div className="store-stage">
        <div className="store-backdrop" aria-hidden="true">
          <div className="store-disc" />
          <div className="store-package" />
        </div>
        <div className="store-centerpiece">
          <h2>STORE</h2>
          <div className="store-actions" role="list" aria-label="Store categories">
            {storeItems.map((item) => (
              <a
                key={item.title}
                className="store-pill"
                href={`/store?category=${item.title.toLowerCase()}`}
                role="listitem"
                aria-label={`Open ${item.title}`}
              >
                <span>{item.title}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
