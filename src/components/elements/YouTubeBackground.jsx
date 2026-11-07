import React, { useEffect, useRef, useState } from "react";
import { getYouTubeEmbedUrl } from "../sections/newsCarouselUtils";
import { loadYouTubeApi } from "../../utils/youtubeApi";

export const VIDEO_PREVIEW_SECONDS = 15;

export function YouTubeBackground({ url, title, onUnavailable }) {
  const frameRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const source = getYouTubeEmbedUrl(url, { muted: true, origin: window.location.origin });
  const src = source ? `${source}&enablejsapi=1&controls=0&disablekb=1&start=0&end=${VIDEO_PREVIEW_SECONDS}` : "";

  useEffect(() => {
    if (!src) { onUnavailable(); return; }
    let cancelled = false;
    let player;
    let interval;
    const restart = target => { target.seekTo(0, true); target.playVideo(); };
    loadYouTubeApi().then(YT => {
      if (cancelled || !frameRef.current) return;
      player = new YT.Player(frameRef.current, {
        events: {
          onReady: event => {
            if (cancelled) return;
            event.target.mute();
            event.target.playVideo();
            interval = window.setInterval(() => {
              if (event.target.getPlayerState() === YT.PlayerState.PLAYING && event.target.getCurrentTime() >= VIDEO_PREVIEW_SECONDS) restart(event.target);
            }, 200);
          },
          onStateChange: event => {
            if (cancelled) return;
            if (event.data === YT.PlayerState.PLAYING) setPlaying(true);
            if (event.data === YT.PlayerState.ENDED) restart(event.target);
          },
          onError: () => { if (!cancelled) onUnavailable(); },
          onAutoplayBlocked: () => { if (!cancelled) onUnavailable(); },
        },
      });
    }).catch(() => { if (!cancelled) onUnavailable(); });
    return () => {
      cancelled = true;
      window.clearInterval(interval);
      player?.destroy();
    };
  }, [src, onUnavailable]);

  return <div className={`video-background-youtube${playing ? " is-playing" : ""}`} aria-hidden="true">
    {src && <iframe ref={frameRef} src={src} title={`${title} background preview`}
      tabIndex={-1} referrerPolicy="strict-origin-when-cross-origin"
      allow="autoplay; encrypted-media" />}
  </div>;
}
