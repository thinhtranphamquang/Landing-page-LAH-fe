import React from "react";
import { storeItems } from "../../utils";

export function Store() {
  return (
    <section id="store" className="content-section landing-store-section" aria-labelledby="landing-store-heading">
      <div className="store-stage">
        <div className="store-centerpiece">
          <p className="store-eyebrow">Lee Anh Huy Official</p>
          <h2 id="landing-store-heading">STORE</h2>
          <nav className="store-actions" aria-label="Store categories">
            {storeItems.map((item) => (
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
