import test from "node:test";
import assert from "node:assert/strict";
import {
  getNewsSlideActionKinds,
  getNextNewsSlideIndex,
  getPreviousNewsSlideIndex,
  getVisibleNewsSlides,
  getYouTubeEmbedUrl,
  mergeApiNewsIntoCarouselSlides,
} from "./newsCarouselUtils.js";

test("merges API news into curated carousel slots without removing music or video slides", () => {
  const curatedSlides = [
    { id: "music-1", type: "MUSIC" },
    { id: "cached-news-1", type: "NEWS" },
    { id: "video-1", type: "VIDEO" },
    { id: "cached-news-2", type: "NEWS" },
  ];
  const apiItems = [
    { id: "api-news-1", title: "First API story", date: "2026.07.17", url: "/news/first" },
    { id: "api-news-2", title: "Second API story", date: "2026.07.16", url: "/news/second" },
    { id: "api-news-3", title: "Third API story", date: "2026.07.15", url: "/news/third" },
  ];

  assert.deepEqual(mergeApiNewsIntoCarouselSlides(curatedSlides, apiItems), [
    { id: "music-1", type: "MUSIC" },
    {
      id: "api-news-1",
      type: "NEWS",
      title: "First API story",
      date: "2026.07.17",
      viewMoreUrl: "/news/first",
    },
    { id: "video-1", type: "VIDEO" },
    {
      id: "api-news-2",
      type: "NEWS",
      title: "Second API story",
      date: "2026.07.16",
      viewMoreUrl: "/news/second",
    },
    {
      id: "api-news-3",
      type: "NEWS",
      title: "Third API story",
      date: "2026.07.15",
      viewMoreUrl: "/news/third",
    },
  ]);
});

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
    "https://www.youtube.com/embed/SCTmhN9FW-M?autoplay=1&rel=0&playsinline=1&mute=0",
  );
  assert.equal(
    getYouTubeEmbedUrl("https://youtu.be/SCTmhN9FW-M?si=abc"),
    "https://www.youtube.com/embed/SCTmhN9FW-M?autoplay=1&rel=0&playsinline=1&mute=0",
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

test("embedded video accepts only specific YouTube videos and configures silent inline preview", () => {
  for (const url of ["", "broken", "https://evil.example/watch?v=SCTmhN9FW-M", "https://youtube.com/", "javascript:alert(1)", "https://youtube.com.evil.test/watch?v=SCTmhN9FW-M"]) assert.equal(getYouTubeEmbedUrl(url), "");
  for (const url of ["https://youtube.com/shorts/SCTmhN9FW-M", "https://youtube.com/live/SCTmhN9FW-M", "https://www.youtube-nocookie.com/embed/SCTmhN9FW-M"]) {
    const embed = new URL(getYouTubeEmbedUrl(url, { muted: true, origin: "https://www.leeanhhuy.com" }));
    assert.equal(embed.pathname, "/embed/SCTmhN9FW-M");
    assert.equal(embed.searchParams.get("mute"), "1");
    assert.equal(embed.searchParams.get("playsinline"), "1");
    assert.equal(embed.searchParams.get("origin"), "https://www.leeanhhuy.com");
  }
});
