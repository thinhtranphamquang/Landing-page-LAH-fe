export const MAX_NEWS_SLIDES = 10;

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

export function getYouTubeEmbedUrl(url) {
  if (!url) {
    return "";
  }

  const parsedUrl = new URL(url, "https://www.youtube.com");
  const videoId = parsedUrl.searchParams.get("v") || parsedUrl.pathname.split("/").filter(Boolean).pop();

  return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`;
}
