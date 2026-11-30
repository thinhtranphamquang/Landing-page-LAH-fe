import React, { useEffect, useState } from "react";
import { getVideoPosterCandidates } from "../../utils/media";

// YouTube answers a missing maxresdefault with a 120x90 grey placeholder
// rather than always failing, so treat that size as missing too.
const PLACEHOLDER_MAX_WIDTH = 120;

// Shows the poster uploaded in Admin, or else the video's YouTube thumbnail,
// moving to the next source when one fails. Renders nothing if none load.
export function VideoPoster({ imageUrl, videoUrl, ...imgProps }) {
  const candidates = getVideoPosterCandidates(imageUrl, videoUrl);
  const key = candidates.join(" ");
  const [index, setIndex] = useState(0);
  useEffect(() => setIndex(0), [key]);

  const src = candidates[index];
  if (!src) return null;
  const next = () => setIndex(current => current + 1);
  return (
    <img
      {...imgProps}
      src={src}
      onError={next}
      onLoad={event => {
        if (src.startsWith("https://i.ytimg.com/") && event.currentTarget.naturalWidth <= PLACEHOLDER_MAX_WIDTH) next();
      }}
    />
  );
}
