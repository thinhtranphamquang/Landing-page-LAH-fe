import React, { useEffect, useState } from "react";
import { getTourShows } from "../../services/contentService";

export function Tour() {
  const [shows, setShows] = useState([]);
  const [source, setSource] = useState("api");

  useEffect(() => {
    let isMounted = true;

    getTourShows({ page: 1, pageSize: 4 }).then((result) => {
      if (!isMounted) return;
      setShows(result.items);
      setSource(result.source);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section id="tour" className="content-section tour-section">
      <p className="section-index">Upcoming Shows</p>
      <h2>T O U R</h2>
      <div className="tour-list">
        {shows.map((show) => (
          <article key={show.id} className="tour-item">
            <time>{show.date}</time>
            <div>
              <h3>{show.tourName}</h3>
              <p>
                {show.venue} / {show.city}
              </p>
            </div>
            <a className="inline-link" href={show.detailsUrl}>
              {show.detailsLabel}
            </a>
          </article>
        ))}
      </div>
      {source === "fallback" ? <p className="api-feedback">Tour API is unavailable. Showing cached upcoming shows.</p> : null}
    </section>
  );
}
