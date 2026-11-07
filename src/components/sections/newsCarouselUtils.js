import { getYouTubeId } from "../../utils/media.js";

export const MAX_NEWS_SLIDES = 10;

function toNewsSlide(item) {
  return {
    id: item.id,
    type: "NEWS",
    title: item.title,
    date: item.date,
    viewMoreUrl: item.url,
  };
}

export function mergeApiNewsIntoCarouselSlides(curatedSlides, apiItems) {
  if (apiItems.length === 0) {
    return getVisibleNewsSlides(curatedSlides);
  }

  let apiIndex = 0;
  const mergedSlides = curatedSlides.map((slide) => {
    if (slide.type !== "NEWS" || apiIndex >= apiItems.length) {
      return slide;
    }

    const apiSlide = toNewsSlide(apiItems[apiIndex]);
    apiIndex += 1;
    return apiSlide;
  });
  const remainingSlides = apiItems.slice(apiIndex).map(toNewsSlide);

  return getVisibleNewsSlides([...mergedSlides, ...remainingSlides]);
}

export function getVisibleNewsSlides(slides) {
  return slides.slice(0, MAX_NEWS_SLIDES);
}

export function getNextNewsSlideIndex(currentIndex, slideCount) {
  if (slideCount <= 0) {
    return 0;
  }

  return (currentIndex + 1) % slideCount;
}

export function getPreviousNewsSlideIndex(currentIndex, slideCount) {
  if (slideCount <= 0) {
    return 0;
  }

  return currentIndex === 0 ? slideCount - 1 : currentIndex - 1;
}

export function getNewsSlideActionKinds(slide) {
  if (slide.type === "MUSIC") {
    return [
      slide.streamUrl ? "stream" : null,
      slide.shopUrl ? "shop" : null,
      slide.viewMoreUrl ? "viewMore" : null,
    ].filter(Boolean);
  }

  return slide.viewMoreUrl ? ["viewMore"] : [];
}

export function getYouTubeEmbedUrl(url, { muted = false, origin = "" } = {}) {
  const videoId = getYouTubeId(url);
  if (!videoId) return "";
  const params = new URLSearchParams({ autoplay: "1", rel: "0", playsinline: "1", mute: muted ? "1" : "0" });
  if (origin) params.set("origin", origin);
  return `https://www.youtube.com/embed/${videoId}?${params}`;
}
