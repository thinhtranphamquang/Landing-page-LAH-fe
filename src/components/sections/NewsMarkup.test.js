import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const newsComponentSource = readFileSync(new URL("./News.jsx", import.meta.url), "utf8");

test("text news slides render the article title as a link", () => {
  assert.match(newsComponentSource, /className="news-hero-news-link"/);
  assert.match(newsComponentSource, /<a\s+className="news-hero-news-link"/);
});
