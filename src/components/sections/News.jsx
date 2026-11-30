import React, { useEffect, useState } from "react";
import { getNewsCarousel } from "../../services/contentService";
import {
  getNewsSlideActionKinds,
  getNextNewsSlideIndex,
  getPreviousNewsSlideIndex,
} from "./newsCarouselUtils";
import { VideoModal } from "../elements/VideoModal";
import { VideoPoster } from "../elements/VideoPoster";

function isExternalUrl(url) {
  return /^https?:\/\//.test(url);
}

function getLinkProps(url) {
  return isExternalUrl(url) ? { target: "_blank", rel: "noreferrer" } : {};
}

function SlideActions({ slide }) {
  const actionKinds = getNewsSlideActionKinds(slide);

  if (actionKinds.length === 0) {
    return null;
  }

  if (slide.type === "MUSIC") {
    return (
      <div className="news-hero-actions">
        {actionKinds.includes("stream") ? (
          <a className="news-hero-pill" href={slide.streamUrl} {...getLinkProps(slide.streamUrl)}>
            Stream <span aria-hidden="true">&#8599;</span>
          </a>
        ) : null}
        {actionKinds.includes("shop") ? (
          <a className="news-hero-pill" href={slide.shopUrl} {...getLinkProps(slide.shopUrl)}>
            Shop <span aria-hidden="true">&#8599;</span>
          </a>
        ) : null}
        {actionKinds.includes("viewMore") ? (
          <a className="news-hero-pill news-hero-pill-dark" href={slide.viewMoreUrl} {...getLinkProps(slide.viewMoreUrl)}>
            View More <span aria-hidden="true">&rarr;</span>
          </a>
        ) : null}
      </div>
    );
  }

  return actionKinds.includes("viewMore") ? (
    <div className="news-hero-actions">
      <a className="news-hero-pill news-hero-pill-dark" href={slide.viewMoreUrl} {...getLinkProps(slide.viewMoreUrl)}>
        View More <span aria-hidden="true">&rarr;</span>
      </a>
    </div>
  ) : null;
}

function MusicSlide({ slide }) {
  return (
    <article className="news-hero-slide news-hero-slide-music">
      <div className="news-hero-copy">
        {slide.eyebrow ? <p className="news-hero-eyebrow">{slide.eyebrow}</p> : null}
        <h3>{slide.title}</h3>
        {slide.subtitle ? <p className="news-hero-subtitle">{slide.subtitle}</p> : null}
        {slide.date ? <p className="news-hero-date">{slide.date}</p> : null}
        {slide.platform ? <p className="news-hero-platform">Listen on {slide.platform}</p> : null}
        <SlideActions slide={slide} />
      </div>
      {slide.imageUrl ? (
        <div className="news-hero-artwork">
          <img src={slide.imageUrl} alt={slide.title} loading="lazy" />
        </div>
      ) : null}
    </article>
  );
}

function TextNewsSlide({ slide }) {
  return (
    <article className={`news-hero-slide news-hero-slide-news${slide.imageUrl ? " news-hero-slide-illustrated" : ""}`}>
      <div className="news-hero-news-copy">
        {slide.viewMoreUrl ? (
          <a className="news-hero-news-link" href={slide.viewMoreUrl} {...getLinkProps(slide.viewMoreUrl)}>
            <span>{slide.title}</span>
          </a>
        ) : (
          <p className="news-hero-news-link news-hero-news-link-static">
            <span>{slide.title}</span>
          </p>
        )}
        {slide.date ? <p className="news-hero-date">{slide.date}</p> : null}
        {slide.summary ? <p className="news-hero-summary" tabIndex={0}>{slide.summary}</p> : null}
        <SlideActions slide={slide} />
      </div>
      {slide.imageUrl ? (
        <div className="news-hero-artwork news-hero-article-image">
          <img src={slide.imageUrl} alt={slide.title} loading="lazy" />
        </div>
      ) : null}
    </article>
  );
}

function VideoSlide({ slide, onPlay }) {
  return (
    <article className="news-hero-slide news-hero-slide-video">
      <button className="news-hero-video-thumb" type="button" aria-label={`Play ${slide.title}`} onClick={onPlay}>
        <VideoPoster imageUrl={slide.imageUrl} videoUrl={slide.videoUrl} alt="" loading="lazy" aria-hidden="true" />
        <span className="news-hero-play-mark" aria-hidden="true">
          &#9658;
        </span>
        <span className="news-hero-video-title">{slide.title}</span>
      </button>
      <SlideActions slide={slide} />
    </article>
  );
}

export function News() {
  const [slides, setSlides] = useState([]);
  const [retry, setRetry] = useState(0);
  const [source, setSource] = useState("loading");
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeVideo, setActiveVideo] = useState(null);
  const activeSlide = slides[activeIndex];

  useEffect(() => {
    let isMounted = true;

    setSource("loading");
    getNewsCarousel().then((result) => {
      if (!isMounted) return;
      setSlides(result.items);
      setActiveIndex(0);
      setSource(result.source);
    });

    return () => {
      isMounted = false;
    };
  }, [retry]);

  const goToPrevious = () => {
    setActiveIndex((index) => getPreviousNewsSlideIndex(index, slides.length));
  };

  const goToNext = () => {
    setActiveIndex((index) => getNextNewsSlideIndex(index, slides.length));
  };

  if (!activeSlide) {
    return <section id="news" className="content-section news-carousel-section" aria-label="News"><div className="api-feedback" role={source === "error" ? "alert" : "status"}>{source === "loading" ? "Loading news…" : source === "error" ? "Unable to load news." : "No published news yet."}{source === "error" && <button onClick={() => setRetry(n => n + 1)}>Retry</button>}</div></section>;
  }

  return (
    <section id="news" className="content-section news-carousel-section" aria-label="News">
      <div className="news-carousel-topline"><h2 className="news-carousel-label">{activeSlide.type}</h2><span>Latest updates</span></div>

      <div className="news-carousel-frame" data-slide-type={activeSlide.type.toLowerCase()}>
        {slides.length > 1 ? (
          <button
            className="news-carousel-arrow news-carousel-arrow-left"
            type="button"
            aria-label="Previous news slide"
            onClick={goToPrevious}
          >
            <span aria-hidden="true">&larr;</span>
          </button>
        ) : null}

        <div key={activeSlide.id} className="news-carousel-transition" aria-live="polite" aria-atomic="true">
          {activeSlide.type === "MUSIC" ? <MusicSlide slide={activeSlide} /> : null}
          {activeSlide.type === "NEWS" ? <TextNewsSlide slide={activeSlide} /> : null}
          {activeSlide.type === "VIDEO" ? <VideoSlide slide={activeSlide} onPlay={() => setActiveVideo(activeSlide)} /> : null}
        </div>
        {slides.length > 1 ? (
          <button
            className="news-carousel-arrow news-carousel-arrow-right"
            type="button"
            aria-label="Next news slide"
            onClick={goToNext}
          >
            <span aria-hidden="true">&rarr;</span>
          </button>
        ) : null}
      </div>


      {slides.length > 1 ? (
        <div className="news-carousel-dots" aria-label="News slide pagination">
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              className={`news-carousel-dot${activeIndex === index ? " is-active" : ""}`}
              type="button"
              aria-label={`Show ${slide.type.toLowerCase()} slide ${index + 1}`}
              aria-current={activeIndex === index ? "true" : undefined}
              onClick={() => setActiveIndex(index)}
            />
          ))}
        </div>
      ) : null}

      {activeVideo ? <VideoModal url={activeVideo.videoUrl} title={activeVideo.title} onClose={() => setActiveVideo(null)} /> : null}
    </section>
  );
}
