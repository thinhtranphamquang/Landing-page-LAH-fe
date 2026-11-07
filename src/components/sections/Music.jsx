import React, { useEffect, useState } from "react";
import { getMusic } from "../../services/contentService";

export function Music() {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [source, setSource] = useState("loading");
  const [retry, setRetry] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const item = items[activeIndex];

  useEffect(() => {
    let mounted = true;
    setSource("loading");
    getMusic({ page, pageSize: 4 }).then(result => {
      if (!mounted) return;
      setItems(current => result.error ? current : page === 1 ? result.items : [...current, ...result.items]);
      setHasMore(result.pagination.hasMore);
      setSource(result.source);
    });
    return () => { mounted = false; };
  }, [page, retry]);

  return (
    <section id="music" className="content-section music-section" aria-labelledby="music-title">
      <header className="landing-section-heading"><h2 id="music-title">MUSIC</h2><p>Releases by Lee Anh Huy</p></header>
      {item && <article className="release-feature" key={item.id} aria-live="polite">
        <div className="release-artwork">
          {item.imageUrl && <img src={item.imageUrl} alt={`${item.title} cover`} loading="lazy" />}
        </div>
        <div className="release-copy">
          <p className="release-type">{item.releaseType || item.type}</p>
          <h3>{item.title}</h3>
          {item.date && <p className="release-date">{item.date}</p>}
          {item.platform && <p className="release-platform">Listen on {item.platform}</p>}
          <div className="release-actions">
            {item.streamUrl && <a className="landing-pill is-dark" href={item.streamUrl} target="_blank" rel="noopener noreferrer">Stream <span aria-hidden="true">↗</span></a>}
            {item.youtubeUrl && <a className="landing-pill" href={item.youtubeUrl} target="_blank" rel="noopener noreferrer">View More <span aria-hidden="true">↗</span></a>}
            {item.shopUrl && <a className="landing-pill" href={item.shopUrl}>Shop <span aria-hidden="true">↗</span></a>}
          </div>
        </div>
      </article>}
      <div className="release-navigation">
        {items.length > 1 && <div className="release-controls" aria-label="Music releases">
          <button type="button" aria-label="Previous music item" disabled={activeIndex === 0} onClick={() => setActiveIndex(index => index - 1)}>←</button>
          <span aria-live="polite">{String(activeIndex + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}</span>
          <button type="button" aria-label="Next music item" disabled={activeIndex === items.length - 1} onClick={() => setActiveIndex(index => index + 1)}>→</button>
        </div>}
        {source === "loading" && <p className="api-feedback" role="status">Loading music…</p>}
        {source === "api" && !items.length && <p className="api-feedback">No published music yet.</p>}
        {source === "error" && <p className="api-feedback" role="alert">Unable to load music. <button type="button" onClick={() => setRetry(n => n + 1)}>Retry</button></p>}
        {hasMore && <button className="landing-pill" type="button" disabled={source === "loading"} onClick={() => setPage(current => current + 1)}>Load more releases <span aria-hidden="true">+</span></button>}
      </div>
    </section>
  );
}
