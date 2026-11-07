let apiPromise;

// Load only when a visible background needs playback; share one loader across remounts.
export function loadYouTubeApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve, reject) => {
    const previousReady = window.onYouTubeIframeAPIReady;
    const script = document.createElement("script");
    let timer;
    const cleanup = () => {
      window.clearTimeout(timer);
      script.onerror = null;
      if (window.onYouTubeIframeAPIReady === ready) window.onYouTubeIframeAPIReady = previousReady;
    };
    const ready = () => {
      cleanup();
      resolve(window.YT);
      previousReady?.();
    };
    const fail = () => {
      cleanup();
      script.remove();
      apiPromise = undefined;
      reject(new Error("YouTube player could not be loaded"));
    };
    window.onYouTubeIframeAPIReady = ready;
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    script.onerror = fail;
    timer = window.setTimeout(fail, 15000);
    document.head.appendChild(script);
  });
  return apiPromise;
}
