import test from "node:test";
import assert from "node:assert/strict";
import { getVideoPosterCandidates, getYouTubeThumbnail } from "./media.js";

test("YouTube thumbnail is built from the video id for every URL shape", () => {
  for (const url of [
    "https://www.youtube.com/watch?v=upC0R-u8XhQ",
    "https://youtu.be/upC0R-u8XhQ?si=abc",
    "https://www.youtube.com/shorts/upC0R-u8XhQ",
  ]) {
    assert.equal(getYouTubeThumbnail(url), "https://i.ytimg.com/vi/upC0R-u8XhQ/maxresdefault.jpg");
  }
  assert.equal(getYouTubeThumbnail("https://youtu.be/upC0R-u8XhQ", "hqdefault"), "https://i.ytimg.com/vi/upC0R-u8XhQ/hqdefault.jpg");
});

test("non-YouTube or missing URLs give no thumbnail", () => {
  for (const url of ["", "#", undefined, "https://vimeo.com/123", "https://evil.example/watch?v=upC0R-u8XhQ"]) {
    assert.equal(getYouTubeThumbnail(url), "");
  }
});

test("uploaded poster comes first, then YouTube large and always-present sizes", () => {
  assert.deepEqual(getVideoPosterCandidates("https://media.example/poster.webp", "https://youtu.be/upC0R-u8XhQ"), [
    "https://media.example/poster.webp",
    "https://i.ytimg.com/vi/upC0R-u8XhQ/maxresdefault.jpg",
    "https://i.ytimg.com/vi/upC0R-u8XhQ/hqdefault.jpg",
  ]);
  assert.deepEqual(getVideoPosterCandidates("", "https://youtu.be/upC0R-u8XhQ"), [
    "https://i.ytimg.com/vi/upC0R-u8XhQ/maxresdefault.jpg",
    "https://i.ytimg.com/vi/upC0R-u8XhQ/hqdefault.jpg",
  ]);
  assert.deepEqual(getVideoPosterCandidates("", "#"), []);
});
