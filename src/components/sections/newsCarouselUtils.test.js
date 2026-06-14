import test from "node:test";
import assert from "node:assert/strict";
import {
  getNewsSlideActionKinds,
  getNextNewsSlideIndex,
  getPreviousNewsSlideIndex,
  getVisibleNewsSlides,
  getYouTubeEmbedUrl,
} from "./newsCarouselUtils.js";

test("limits visible news slides to 10 curated items", () => {
  const slides = Array.from({ length: 12 }, (_, index) => ({ id: `slide-${index + 1}` }));

  assert.equal(getVisibleNewsSlides(slides).length, 10);
  assert.deepEqual(
    getVisibleNewsSlides(slides).map((slide) => slide.id),
    [
      "slide-1",
      "slide-2",
      "slide-3",
      "slide-4",
      "slide-5",
      "slide-6",
      "slide-7",
      "slide-8",
      "slide-9",
      "slide-10",
    ],
  );
});

test("loops carousel indexes in both directions", () => {
  assert.equal(getNextNewsSlideIndex(2, 3), 0);
  assert.equal(getNextNewsSlideIndex(0, 3), 1);
  assert.equal(getPreviousNewsSlideIndex(0, 3), 2);
  assert.equal(getPreviousNewsSlideIndex(2, 3), 1);
});

test("returns zero index when carousel is empty", () => {
  assert.equal(getNextNewsSlideIndex(0, 0), 0);
  assert.equal(getPreviousNewsSlideIndex(0, 0), 0);
});

test("builds YouTube embed URLs from watch and short links", () => {
  assert.equal(
    getYouTubeEmbedUrl("https://www.youtube.com/watch?v=SCTmhN9FW-M"),
    "https://www.youtube.com/embed/SCTmhN9FW-M?autoplay=1&rel=0&modestbranding=1",
  );
  assert.equal(
    getYouTubeEmbedUrl("https://youtu.be/SCTmhN9FW-M?si=abc"),
    "https://www.youtube.com/embed/SCTmhN9FW-M?autoplay=1&rel=0&modestbranding=1",
  );
});

test("uses only view more as the external action for video slides", () => {
  assert.deepEqual(
    getNewsSlideActionKinds({
      type: "VIDEO",
      videoUrl: "https://www.youtube.com/watch?v=SCTmhN9FW-M",
      viewMoreUrl: "https://www.youtube.com/watch?v=SCTmhN9FW-M",
    }),
    ["viewMore"],
  );
});

test("uses type-specific actions for music slides", () => {
  assert.deepEqual(
    getNewsSlideActionKinds({
      type: "MUSIC",
      streamUrl: "https://www.youtube.com/watch?v=grxFds2cCyo",
      shopUrl: "/store",
      viewMoreUrl: "#music",
    }),
    ["stream", "shop", "viewMore"],
  );
});
