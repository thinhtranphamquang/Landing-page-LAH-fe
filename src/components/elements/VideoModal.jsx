import React, { useEffect, useRef } from "react";
import { YouTubeEmbed } from "./YouTubeEmbed";
import { getYouTubeId } from "../../utils/media";

export function VideoModal({ url, title, onClose }) {
  const dialogRef = useRef(null);
  const id = getYouTubeId(url);
  useEffect(() => {
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;
    const trigger = document.activeElement;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    document.dispatchEvent(new CustomEvent("lah:video-modal", { detail: true }));
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      document.dispatchEvent(new CustomEvent("lah:video-modal", { detail: false }));
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, []);

  return <dialog ref={dialogRef} className="video-modal" aria-label={`${title} full video`}
    onCancel={event => { event.preventDefault(); onClose(); }}
    onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <button className="video-modal-close" type="button" aria-label="Close video" autoFocus onClick={onClose}>×</button>
    <div className="video-modal-content">
      <div className="video-modal-frame"><YouTubeEmbed url={url} title={title} /></div>
      {id && <a className="video-external-link" href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noopener noreferrer">Watch on YouTube ↗</a>}
      <p className="video-playback-hint">If playback is unavailable, open the video on YouTube.</p>
    </div>
  </dialog>;
}
