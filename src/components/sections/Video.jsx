import React, { useEffect, useRef, useState } from "react";
import { getFeaturedVideo } from "../../services/contentService";
import { isDirectVideoUrl } from "../../utils/media";
import { VideoModal } from "../elements/VideoModal";
import { VideoPoster } from "../elements/VideoPoster";

function FeaturedVideo({ video, intent }) {
  const stageRef = useRef(null);
  const teaserRef = useRef(null);
  const reloadPending = useRef(false);
  const [reloadAttempt, setReloadAttempt] = useState(0);
  const [teaserReady, setTeaserReady] = useState(false);
  const [visible, setVisible] = useState(false);
  const [nearby, setNearby] = useState(false);
  const [sourceAttached, setSourceAttached] = useState(false);
  const [pageVisible, setPageVisible] = useState(!document.hidden);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [modalOpen, setModalOpen] = useState(false);
  const [anyModalOpen, setAnyModalOpen] = useState(false);
  const [teaserFailed, setTeaserFailed] = useState(false);
  const previewActive = visible && pageVisible && !anyModalOpen && !modalOpen && !reducedMotion;
  const useTeaser = !teaserFailed && isDirectVideoUrl(video.teaserUrl);
  const connection = navigator.connection;
  const mayPreload = pageVisible && !reducedMotion && !connection?.saveData && !['slow-2g', '2g'].includes(connection?.effectiveType);
  const warm = previewActive || (mayPreload && (nearby || intent));

  useEffect(() => { if (warm) setSourceAttached(true); }, [warm]);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting && entry.intersectionRatio >= 0.5), { threshold: [0, 0.5] });
    observer.observe(stageRef.current);
    // Percentage root margins use viewport width, even on the vertical axis.
    // Use height-based pixels so wide desktops do not preload from the hero.
    let approach;
    const observeApproach = () => {
      approach?.disconnect();
      approach = new IntersectionObserver(([entry]) => setNearby(entry.isIntersecting), { rootMargin: `${Math.min(window.innerHeight, 1200)}px 0px` });
      approach.observe(stageRef.current);
    };
    observeApproach();
    window.addEventListener('resize', observeApproach);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotion = () => setReducedMotion(motion.matches);
    const onVisibility = () => setPageVisible(!document.hidden);
    const onModal = event => setAnyModalOpen(Boolean(event.detail));
    motion.addEventListener("change", onMotion);
    document.addEventListener("visibilitychange", onVisibility);
    document.addEventListener("lah:video-modal", onModal);
    return () => {
      observer.disconnect();
      approach.disconnect();
      window.removeEventListener('resize', observeApproach);
      motion.removeEventListener("change", onMotion);
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("lah:video-modal", onModal);
    };
  }, []);

  useEffect(() => {
    const media = teaserRef.current;
    if (!previewActive || !useTeaser || !sourceAttached) { media?.pause(); return; }
    let cancelled = false;
    // A deferred Range read may use an expired Storage redirect. Reload the
    // original gated API URL once, only when visible; do not extend its grant.
    if (reloadPending.current) { reloadPending.current = false; media?.load(); }
    media?.play().catch(() => {
      if (cancelled) return;
      if (media?.error) return; // onError owns bounded network recovery.
      setTeaserFailed(true);
    });
    return () => { cancelled = true; media?.pause(); };
  }, [previewActive, useTeaser, sourceAttached, reloadAttempt]);

  return <>
    <div ref={stageRef} className="featured-video-background" aria-hidden="true">
      <VideoPoster className="featured-video-poster" imageUrl={video.imageUrl} videoUrl={video.url} alt="" />
      {useTeaser && <video
        ref={teaserRef} className="featured-video-media" muted loop playsInline tabIndex={-1}
        preload={warm ? 'auto' : 'none'}
        style={{ opacity: teaserReady && previewActive ? 1 : 0 }}
        poster={video.imageUrl || undefined} src={sourceAttached ? video.teaserUrl : undefined}
        onPlaying={() => setTeaserReady(true)}
        onError={event => {
          setTeaserReady(false);
          const managed = new URL(video.teaserUrl, window.location.href).pathname.startsWith('/api/video-media/');
          if (!reloadAttempt && managed && event.currentTarget.error?.code !== 3) {
            reloadPending.current = true;
            setReloadAttempt(1);
          } else setTeaserFailed(true);
        }}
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
  const [intent, setIntent] = useState(false);
  const [featuredVideo, setFeaturedVideo] = useState(null);
  const [source, setSource] = useState("loading");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const onIntent = () => setIntent(true);
    document.addEventListener('lah:video-intent', onIntent);
    return () => document.removeEventListener('lah:video-intent', onIntent);
  }, []);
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
    {featuredVideo ? <FeaturedVideo key={featuredVideo.id} video={featuredVideo} intent={intent} /> : <div className="api-feedback" role={source === "error" ? "alert" : "status"}>
      {source === "loading" ? "Loading video…" : source === "error" ? "Unable to load video." : "No published video yet."}
      {source === "error" && <button onClick={() => setRetry(n => n + 1)}>Retry</button>}
    </div>}
  </section>;
}
