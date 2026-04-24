import React from "react";
import { videoItems } from "../../utils";
import { PlayButton, ViewMoreButton } from "../elements";

export function Video() {
  return (
    <section id="video" className="content-section">
      <div className="section-heading">
        <p className="section-index">03</p>
        <h2>V I D E O</h2>
      </div>
      <div className="horizontal-shell">
        <div className="scroll-hint" aria-hidden="true">
          <span>&rarr;</span>
        </div>
        <div className="video-strip">
          {videoItems.map((item) => (
            <article key={item.title} className="video-card">
              <a className="video-thumb artwork artwork-photo" href={item.url}>
                <img src={item.imageUrl} alt={item.title} loading="lazy" />
                <PlayButton />
              </a>
              <div className="card-copy">
                <p className="card-kicker">{item.label}</p>
                <h3>{item.title}</h3>
              </div>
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
