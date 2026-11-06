import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const sectionHeadingUrl = new URL("./SectionHeading.jsx", import.meta.url);
const sectionHeadingPath = fileURLToPath(sectionHeadingUrl);
const musicSource = readFileSync(new URL("../sections/Music.jsx", import.meta.url), "utf8");
const newsletterSource = readFileSync(new URL("../sections/Newsletter.jsx", import.meta.url), "utf8");
const elementsIndexSource = readFileSync(new URL("./index.js", import.meta.url), "utf8");

test("landing section titles use a shared SectionHeading component", () => {
  assert.equal(existsSync(sectionHeadingPath), true);

  const sectionHeadingSource = readFileSync(sectionHeadingUrl, "utf8");

  assert.match(sectionHeadingSource, /export function SectionHeading/);
  assert.match(sectionHeadingSource, /className="section-heading"/);
  assert.doesNotMatch(sectionHeadingSource, /section-index/);
  assert.match(sectionHeadingSource, /<h2>\{title\}<\/h2>/);
  assert.match(elementsIndexSource, /export \* from "\.\/SectionHeading"/);
  assert.match(musicSource, /<SectionHeading\s+title="M U S I C"\s+\/>/);
  assert.match(newsletterSource, /<SectionHeading\s+title="N E W S L E T T E R"\s+\/>/);
});
