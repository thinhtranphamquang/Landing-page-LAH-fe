import React, { useEffect, useState } from "react";
import { getNewsCarousel } from "../../services/contentService";
import {
  getNewsSlideActionKinds,
  getNextNewsSlideIndex,
  getPreviousNewsSlideIndex,
  getYouTubeEmbedUrl,
} from "./newsCarouselUtils";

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
    <article className="news-hero-slide news-hero-slide-news">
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
        {slide.summary ? <p>{slide.summary}</p> : null}
        <SlideActions slide={slide} />
      </div>
    </article>
  );
}

function VideoSlide({ slide, onPlay }) {
  return (
    <article className="news-hero-slide news-hero-slide-video">
      <button className="news-hero-video-thumb" type="button" aria-label={`Play ${slide.title}`} onClick={onPlay}>
        {slide.imageUrl ? <img src={slide.imageUrl} alt="" loading="lazy" aria-hidden="true" /> : null}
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
  const activeVideoEmbedUrl = activeVideo ? getYouTubeEmbedUrl(activeVideo.videoUrl) : "";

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

  useEffect(() => {
    document.body.style.overflow = activeVideo ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [activeVideo]);

  useEffect(() => {
    if (!activeVideo) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setActiveVideo(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeVideo]);

  if (!activeSlide) {
    return <section id="news" className="content-section news-carousel-section" aria-label="News"><div className="api-feedback" role={source === "error" ? "alert" : "status"}>{source === "loading" ? "Loading news…" : source === "error" ? "Unable to load news." : "No published news yet."}{source === "error" && <button onClick={() => setRetry(n => n + 1)}>Retry</button>}</div></section>;
  }

  return (
    <section id="news" className="content-section news-carousel-section" aria-label="News">
      <div className="news-carousel-label">{activeSlide.type}</div>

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

        <div key={activeSlide.id} className="news-carousel-transition">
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

      {activeVideo ? (
        <div
          className="video-modal"
          role="dialog"
          aria-modal="true"
          aria-label={`${activeVideo.title} full video`}
          onMouseDown={() => setActiveVideo(null)}
        >
          <button className="video-modal-close" type="button" aria-label="Close video" onClick={() => setActiveVideo(null)}>
            X
          </button>

          <div className="video-modal-frame" onMouseDown={(event) => event.stopPropagation()}>
            <iframe
              src={activeVideoEmbedUrl}
              title={activeVideo.title}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      ) : null}
    </section>
  );
}
