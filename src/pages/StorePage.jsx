import React from "react";
import { storeItems } from "../utils";

export function StorePage() {
  return (
    <main className="store-page">
      <header className="store-page-header">
        <p className="section-index">Store Page</p>
        <h1>STORE</h1>
      </header>

      <div className="store-page-grid">
        {storeItems.map((item) => (
          <article key={item.title} className="generic-card">
            <p className="card-kicker">Category</p>
            <h3>{item.title}</h3>
            <p className="generic-copy">Product grid and listing data can be connected here once the final store assets arrive.</p>
            <a className="inline-link" href={item.href}>
              Open {item.title}
            </a>
          </article>
        ))}
      </div>
    </main>
  );
}
