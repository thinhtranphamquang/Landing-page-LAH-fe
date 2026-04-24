import React from "react";
import { useMusicInteraction } from "../../hooks";
import { musicItems } from "../../utils";
import { CustomCursor, ViewMoreButton } from "../elements";

export function Music() {
  const {
    isPaused,
    cursor,
    loopedItems,
    shellRef,
    pause,
    resume,
    handleShellMouseMove,
    resetCursor,
  } = useMusicInteraction(musicItems);

  return (
    <section id="music" className="content-section music-section">
      <div className="section-heading">
        <p className="section-index">02</p>
        <h2>M U S I C</h2>
      </div>
      <div
        ref={shellRef}
        className={`horizontal-shell marquee-shell music-shell${cursor.visible ? ` is-edge-${cursor.side}` : ""}`}
        onMouseMove={handleShellMouseMove}
        onMouseLeave={resetCursor}
      >
        <div className="scroll-hint scroll-hint-right" aria-hidden="true">
          <span>&rarr;</span>
        </div>
        <div className="scroll-hint scroll-hint-left" aria-hidden="true">
          <span>&larr;</span>
        </div>
        <CustomCursor visible={cursor.visible} side={cursor.side} x={cursor.x} y={cursor.y} />
        <div className="music-marquee" data-paused={isPaused ? "true" : "false"}>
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
                      {item.year ? <span>{item.year}</span> : <span>Lee Anh Huy</span>}
                      <strong>{item.title}</strong>
                    </div>
                  </div>
                  <div className="card-copy">
                    <p className="card-kicker">{item.type}</p>
                    <h3>{item.title}</h3>
                  </div>
                </a>
              </article>
            ))}
          </div>
        </div>
      </div>
      <div className="section-footer">
        <ViewMoreButton href="#video" />
      </div>
    </section>
  );
}
