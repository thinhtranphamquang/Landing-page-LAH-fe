import React, { useEffect, useRef, useState } from "react";
import { getFeaturedVideo } from "../../services/contentService";
import { isDirectVideoUrl } from "../../utils/media";
import { getVideoLoopBounds } from "../../utils/videoLoop";
import { VideoModal } from "../elements/VideoModal";

function FeaturedVideo({ video }) {
  const stageRef = useRef(null);
  const teaserRef = useRef(null);
  const boundsRef = useRef(null);
  const [teaserReady, setTeaserReady] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(!document.hidden);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [modalOpen, setModalOpen] = useState(false);
  const [anyModalOpen, setAnyModalOpen] = useState(false);
  const [teaserFailed, setTeaserFailed] = useState(false);
  const previewActive = visible && pageVisible && !anyModalOpen && !modalOpen && !reducedMotion;
  const useTeaser = !teaserFailed && isDirectVideoUrl(video.teaserUrl);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting && entry.intersectionRatio >= 0.5), { threshold: [0, 0.5] });
    observer.observe(stageRef.current);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotion = () => setReducedMotion(motion.matches);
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
    if (!previewActive || !useTeaser) { setTeaserReady(false); return; }
    if (!teaserReady) return;
    let cancelled = false;
    let frame;
    const media = teaserRef.current;
    media?.play().catch(() => {
      if (cancelled) return;
      setTeaserFailed(true);
    });
    const loop = () => {
      const bounds = boundsRef.current;
      if (media && bounds && !media.seeking && (media.currentTime >= bounds.end || media.currentTime < bounds.start)) media.currentTime = bounds.start;
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => { cancelled = true; cancelAnimationFrame(frame); media?.pause(); };
  }, [previewActive, useTeaser, teaserReady]);

  return <>
    <div ref={stageRef} className="featured-video-background" aria-hidden="true">
      {video.imageUrl && <img className="featured-video-poster" src={video.imageUrl} alt="" />}
      {previewActive && useTeaser && <video
        ref={teaserRef} className="featured-video-media" muted playsInline tabIndex={-1}
        style={{ opacity: teaserReady ? 1 : 0 }}
        poster={video.imageUrl || undefined} src={video.teaserUrl}
        onLoadedMetadata={event => {
          const media = event.currentTarget;
          const bounds = getVideoLoopBounds(video.teaserStartSeconds, video.teaserEndSeconds, media.duration);
          if (!bounds) { setTeaserFailed(true); return; }
          boundsRef.current = bounds;
          if (bounds.start > 0) media.currentTime = bounds.start;
          else setTeaserReady(true);
        }}
        onSeeked={() => setTeaserReady(true)}
        onEnded={event => {
          if (!boundsRef.current) return;
          event.currentTarget.currentTime = boundsRef.current.start;
          void event.currentTarget.play().catch(() => setTeaserFailed(true));
        }}
        onError={() => setTeaserFailed(true)}
      />}
    </div>
    <header className="featured-video-heading">
      <p>NEW VIDEO</p>
      <h2>{video.title.trim()}</h2>
      <button className="featured-video-play" type="button" aria-label={`Play full video: ${video.title.trim()}`} onClick={() => setModalOpen(true)}>Play</button>
    </header>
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
