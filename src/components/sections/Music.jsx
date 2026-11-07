import React, { useEffect, useState } from "react";
import { useMusicInteraction } from "../../hooks";
import { getMusic } from "../../services/contentService";
import { CustomCursor, SectionHeading, ViewMoreButton } from "../elements";

export function Music() {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [source, setSource] = useState("loading");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let isMounted = true;

    setSource("loading");
    getMusic({ page, pageSize: 4 }).then((result) => {
      if (!isMounted) return;
      setItems((current) => (result.error ? [] : page === 1 ? result.items : [...current, ...result.items]));
      setHasMore(result.pagination.hasMore);
      setSource(result.source);
    });

    return () => {
      isMounted = false;
    };
  }, [page, retry]);

  const {
    isPaused,
    offsetIndex,
    cursor,
    loopedItems,
    shellRef,
    pause,
    resume,
    goToPrevious,
    goToNext,
    handleShellMouseMove,
    resetCursor,
  } = useMusicInteraction(items);

  return (
    <section id="music" className="content-section music-section">
      <SectionHeading title="M U S I C" />
      <div
        ref={shellRef}
        className={`horizontal-shell marquee-shell music-shell${cursor.visible ? ` is-edge-${cursor.side}` : ""}`}
        onMouseMove={handleShellMouseMove}
        onMouseLeave={resetCursor}
      >
        <button
          className="music-edge-button music-edge-button-left"
          type="button"
          aria-label="Previous music item"
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            goToPrevious();
          }}
        >
          <span>&larr;</span>
        </button>
        <button
          className="music-edge-button music-edge-button-right"
          type="button"
          aria-label="Next music item"
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            goToNext();
          }}
        >
          <span>&rarr;</span>
        </button>
        <CustomCursor visible={cursor.visible} side={cursor.side} x={cursor.x} y={cursor.y} />
        <div className="music-marquee" data-paused={isPaused ? "true" : "false"}>
          <div className="music-offset-window" style={{ "--music-offset-index": offsetIndex }}>
            <div className={`music-track${isPaused ? " is-paused" : ""}`}>
              {loopedItems.map((item, index) => (
                <article
                  key={`${item.title}-${index}`}
                  className="music-card"
                  onMouseEnter={pause}
                  onMouseLeave={resume}
                >
                  <a className="music-card-link" href={item.streamUrl}>
                    <div className="artwork artwork-photo">
                      <img src={item.imageUrl} alt={item.title} loading="lazy" />
                      <div className="artwork-inner">
                        {item.date ? <span>{item.date}</span> : <span>Lee Anh Huy</span>}
                        <strong>{item.title}</strong>
                      </div>
                    </div>
                    <div className="card-copy">
                      <p className="card-kicker">{item.type}</p>
                      <h3>{item.title}</h3>
                      {item.platform ? <p>Listen on {item.platform}</p> : null}
                    </div>
                  </a>
                  <div className="music-card-actions">
                    {item.youtubeUrl ? <a className="inline-link" href={item.youtubeUrl} target="_blank" rel="noopener noreferrer">View More ↗</a> : null}
                    {item.shopUrl ? <a className="inline-link" href={item.shopUrl}>Shop</a> : null}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
      {source === "loading" && <p className="api-feedback" role="status">Loading music…</p>}
      {source === "api" && !items.length && <p className="api-feedback">No published music yet.</p>}
      {source === "error" && <p className="api-feedback" role="alert">Unable to load music. <button onClick={() => { setPage(1); setRetry(n => n + 1); }}>Retry</button></p>}
      <div className="section-footer">
        {hasMore ? (
          <button className="action-button" type="button" onClick={() => setPage((currentPage) => currentPage + 1)}>
            Load More
          </button>
        ) : (
          <ViewMoreButton href="#video" />
        )}
      </div>
    </section>
  );
}
