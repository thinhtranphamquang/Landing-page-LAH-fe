import React, { useCallback, useEffect, useRef, useState } from "react";
import { getFeaturedVideo } from "../../services/contentService";
import { isDirectVideoUrl } from "../../utils/media";
import { YouTubeBackground, VIDEO_PREVIEW_SECONDS } from "../elements/YouTubeBackground";
import { VideoModal } from "../elements/VideoModal";

function FeaturedVideo({ video }) {
  const stageRef = useRef(null);
  const teaserRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(!document.hidden);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [paused, setPaused] = useState(false);
  const [requested, setRequested] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [anyModalOpen, setAnyModalOpen] = useState(false);
  const [teaserFailed, setTeaserFailed] = useState(false);
  const previewActive = visible && pageVisible && !anyModalOpen && !modalOpen && !paused && (!reducedMotion || requested);
  const useTeaser = !teaserFailed && isDirectVideoUrl(video.teaserUrl);
  const pauseUnavailableBackground = useCallback(() => setPaused(true), []);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting && entry.intersectionRatio >= 0.5), { threshold: [0, 0.5] });
    observer.observe(stageRef.current);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotion = () => { setReducedMotion(motion.matches); setRequested(false); };
    const onVisibility = () => setPageVisible(!document.hidden);
    const onModal = event => setAnyModalOpen(Boolean(event.detail));
    motion.addEventListener("change", onMotion);
    document.addEventListener("visibilitychange", onVisibility);
    document.addEventListener("lah:video-modal", onModal);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", onMotion);
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("lah:video-modal", onModal);
    };
  }, []);

  useEffect(() => {
    if (!previewActive || !useTeaser) return;
    let cancelled = false;
    const media = teaserRef.current;
    media?.play().catch(error => {
      if (cancelled) return;
      if (error.name === "NotAllowedError") setPaused(true);
      else setTeaserFailed(true);
    });
    return () => { cancelled = true; media?.pause(); };
  }, [previewActive, useTeaser]);

  return <>
    <div ref={stageRef} className="featured-video-background" aria-hidden="true">
      {video.imageUrl && <img className="featured-video-poster" src={video.imageUrl} alt="" />}
      {previewActive ? useTeaser ? <video
        ref={teaserRef} className="featured-video-media" muted loop playsInline tabIndex={-1}
        poster={video.imageUrl || undefined} src={video.teaserUrl}
        onTimeUpdate={event => { if (event.currentTarget.currentTime >= VIDEO_PREVIEW_SECONDS) event.currentTarget.currentTime = 0; }}
        onError={() => setTeaserFailed(true)}
      /> : <YouTubeBackground url={video.url} title={video.title} onUnavailable={pauseUnavailableBackground} /> : null}
    </div>
    <header className="featured-video-heading">
      <p>NEW VIDEO</p>
      <h2>{video.title.trim()}</h2>
      <button className="featured-video-play" type="button" aria-label={`Play full video: ${video.title.trim()}`} onClick={() => setModalOpen(true)}>Play</button>
    </header>
    <button className="video-background-toggle" type="button" onClick={() => {
      if (previewActive) setPaused(true);
      else { setPaused(false); setRequested(true); }
    }}>{previewActive ? "Pause background" : "Start background"}</button>
    {modalOpen && <VideoModal url={video.url} title={video.title} onClose={() => setModalOpen(false)} />}
  </>;
}

export function Video() {
  const [featuredVideo, setFeaturedVideo] = useState(null);
  const [source, setSource] = useState("loading");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let mounted = true;
    setSource("loading");
    getFeaturedVideo().then(result => {
      if (!mounted) return;
      setFeaturedVideo(result.video);
      setSource(result.source);
    });
    return () => { mounted = false; };
  }, [retry]);

  return <section id="video" className={`content-section${featuredVideo ? " featured-video-section" : ""}`} aria-label="Video">
    {featuredVideo ? <FeaturedVideo key={featuredVideo.id} video={featuredVideo} /> : <div className="api-feedback" role={source === "error" ? "alert" : "status"}>
      {source === "loading" ? "Loading video…" : source === "error" ? "Unable to load video." : "No published video yet."}
      {source === "error" && <button onClick={() => setRetry(n => n + 1)}>Retry</button>}
    </div>}
  </section>;
}
