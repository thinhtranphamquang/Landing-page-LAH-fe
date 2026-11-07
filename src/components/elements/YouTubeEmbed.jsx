import React from "react";
import { getYouTubeEmbedUrl } from "../sections/newsCarouselUtils";

export function YouTubeEmbed({ url, title, muted = false }) {
  const src = getYouTubeEmbedUrl(url, { muted, origin: window.location.origin });
  if (!src) return <p role="status">This video link is unavailable.</p>;
  return <iframe
    className="youtube-player"
    src={src}
    title={title}
    referrerPolicy="strict-origin-when-cross-origin"
    allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
    allowFullScreen
  />;
}
