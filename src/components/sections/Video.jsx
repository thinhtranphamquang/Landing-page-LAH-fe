import React, { useEffect, useRef, useState } from "react";
import { videoItems } from "../../utils";

function getYouTubeEmbedUrl(url) {
  const parsedUrl = new URL(url, window.location.origin);
  const videoId = parsedUrl.searchParams.get("v") || parsedUrl.pathname.split("/").filter(Boolean).pop();

  return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`;
}

export function Video() {
  const featuredVideo = videoItems[0];
  const [isModalOpen, setIsModalOpen] = useState(false);
  const teaserVideoRef = useRef(null);
  const embedUrl = getYouTubeEmbedUrl(featuredVideo.url);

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

  return (
    <section id="video" className="content-section featured-video-section" aria-label="New video">
      <video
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
      </video>

      <div className="featured-video-scrim" aria-hidden="true" />

      <div className="featured-video-overlay">
        <p>NEW VIDEO</p>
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
