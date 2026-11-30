export function getYouTubeId(value) {
  try {
    const url = new URL(value);
    if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) return "";
    const parts = url.pathname.split("/").filter(Boolean);
    let id = "";
    if (url.hostname === "youtu.be" && parts.length === 1) id = parts[0];
    else if (["youtube.com", "www.youtube.com", "m.youtube.com"].includes(url.hostname)) {
      if (url.pathname === "/watch") id = url.searchParams.get("v") || "";
      else if (["embed", "shorts", "live"].includes(parts[0]) && parts.length === 2) id = parts[1];
    } else if (url.hostname === "www.youtube-nocookie.com" && parts[0] === "embed" && parts.length === 2) id = parts[1];
    return /^[\w-]{11}$/.test(id) ? id : "";
  } catch { return ""; }
}

// YouTube serves a public thumbnail for every video. maxresdefault (1280x720)
// is missing on some videos; hqdefault (480x360) always exists.
export function getYouTubeThumbnail(videoUrl, quality = "maxresdefault") {
  const id = getYouTubeId(videoUrl);
  return id ? `https://i.ytimg.com/vi/${id}/${quality}.jpg` : "";
}

// Poster sources to try in order: the poster uploaded in Admin, then the
// video's own YouTube thumbnail (large, then the size that always exists).
export function getVideoPosterCandidates(imageUrl, videoUrl) {
  return [imageUrl, getYouTubeThumbnail(videoUrl), getYouTubeThumbnail(videoUrl, "hqdefault")]
    .filter((src, index, all) => typeof src === "string" && src && all.indexOf(src) === index);
}

export function isDirectVideoUrl(value) {
  try {
    const url = new URL(value, "https://lah.invalid");
    return /^(https?:\/\/|\/(?!\/))/.test(value)
      && ["https:", "http:"].includes(url.protocol)
      && !url.username && !url.password && /\.(mp4|webm)$/i.test(url.pathname);
  } catch { return false; }
}
