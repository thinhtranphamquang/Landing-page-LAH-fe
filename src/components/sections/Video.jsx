import React, { useEffect, useRef, useState } from "react";
import { getFeaturedVideo } from "../../services/contentService";

import { getYouTubeEmbedUrl } from "./newsCarouselUtils";

export function Video() {
  const [featuredVideo, setFeaturedVideo] = useState(null);
  const [source, setSource] = useState("loading");
  const [retry, setRetry] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const teaserVideoRef = useRef(null);
  const embedUrl = featuredVideo ? getYouTubeEmbedUrl(featuredVideo.url) : "";

  useEffect(() => {
    let isMounted = true;

    setSource("loading");
    getFeaturedVideo().then((result) => {
      if (!isMounted) return;
      setFeaturedVideo(result.video);
      setSource(result.source);
    });

    return () => {
      isMounted = false;
    };
  }, [retry]);

  useEffect(() => {
    document.body.style.overflow = isModalOpen ? "hidden" : "";

    if (isModalOpen) {
      teaserVideoRef.current?.pause();
    } else {
      teaserVideoRef.current?.play().catch(() => {});
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [isModalOpen]);

  useEffect(() => {
    if (!isModalOpen) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsModalOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isModalOpen]);

  if (!featuredVideo) {
    return <section id="video" className="content-section" aria-label="Video"><div className="api-feedback" role={source === "error" ? "alert" : "status"}>{source === "loading" ? "Loading video…" : source === "error" ? "Unable to load video." : "No published video yet."}{source === "error" && <button onClick={() => setRetry(n => n + 1)}>Retry</button>}</div></section>;
  }

  return (
    <section id="video" className="content-section featured-video-section" aria-label="New video">
      {featuredVideo.teaserUrl ? <video
        ref={teaserVideoRef}
        className="featured-video-media"
        autoPlay
        loop
        muted
        playsInline
        poster={featuredVideo.imageUrl}
        aria-hidden="true"
      >
        <source src={featuredVideo.teaserUrl} type="video/mp4" />
      </video> : featuredVideo.imageUrl ? <img className="featured-video-media" src={featuredVideo.imageUrl} alt="" /> : null}

      <div className="featured-video-scrim" aria-hidden="true" />

      <div className="featured-video-overlay">
        <p>{featuredVideo.label}</p>
        <h2>{featuredVideo.title}</h2>
        <button
          className="featured-video-play"
          type="button"
          aria-label={`Play ${featuredVideo.title}`}
          onClick={() => setIsModalOpen(true)}
        >
          Play
        </button>
      </div>

      {isModalOpen ? (
        <div
          className="video-modal"
          role="dialog"
          aria-modal="true"
          aria-label={`${featuredVideo.title} full video`}
          onMouseDown={() => setIsModalOpen(false)}
        >
          <button
            className="video-modal-close"
            type="button"
            aria-label="Close video"
            onClick={() => setIsModalOpen(false)}
          >
            X
          </button>

          <div className="video-modal-frame" onMouseDown={(event) => event.stopPropagation()}>
            <iframe
              src={embedUrl}
              title={featuredVideo.title}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      ) : null}
    </section>
  );
}
