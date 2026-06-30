import React, { useEffect, useState } from "react";
import { getNews } from "../../services/contentService";
import { ViewMoreButton } from "../elements";

export function News() {
  const [items, setItems] = useState([]);
  const [source, setSource] = useState("api");

  useEffect(() => {
    let isMounted = true;

    getNews({ page: 1, pageSize: 5 }).then((result) => {
      if (!isMounted) return;
      setItems(result.items);
      setSource(result.source);
    });

    return () => {
      isMounted = false;
    };
  }, []);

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
          {items.map((item) => (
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
      {source === "fallback" ? <p className="api-feedback">News API is unavailable. Showing cached editorial data.</p> : null}
      <div className="section-footer">
        <ViewMoreButton href="#newsletter" />
      </div>
    </section>
  );
}
