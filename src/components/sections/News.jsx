import React from "react";
import { newsItems } from "../../utils";
import { ViewMoreButton } from "../elements";

export function News() {
  return (
    <section id="news" className="content-section">
      <div className="section-heading">
        <p className="section-index">01</p>
        <h2>N E W S</h2>
      </div>
      <div className="horizontal-shell">
        <div className="scroll-hint" aria-hidden="true">
          <span>&rarr;</span>
        </div>
        <div className="news-strip">
          {newsItems.map((item) => (
            <article key={`${item.date}-${item.title}`} className="news-item">
              <p className="news-date">{item.date}</p>
              <h3>{item.title}</h3>
              <a className="inline-link" href={item.url}>
                View More
              </a>
            </article>
          ))}
        </div>
      </div>
      <div className="section-footer">
        <ViewMoreButton href="#newsletter" />
      </div>
    </section>
  );
}
