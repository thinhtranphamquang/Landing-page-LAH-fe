import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("./global.css", import.meta.url), "utf8").replace(/\r\n/g, "\n");
const html = readFileSync(new URL("../../index.html", import.meta.url), "utf8");

function getRule(selector) {
  const escapedSelector = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = css.match(new RegExp(`(?:^|\n)${escapedSelector}\\s*\\{(?<body>[^}]*)\\}`));

  assert.ok(match, `Expected ${selector} rule to exist`);

  return match.groups.body;
}

test("landing page content sections use the shared home section height", () => {
  const baseSectionRule = getRule(".content-section,\n.placeholder-section");
  const introRule = getRule(".intro-section");
  const musicRule = getRule(".music-section");
  const videoRule = getRule(".featured-video-section");
  const storeRule = getRule("#store.content-section");

  assert.match(baseSectionRule, /height:\s*var\(--home-section-height\)/);
  assert.match(introRule, /height:\s*var\(--home-section-height\)/);
  assert.match(musicRule, /height:\s*var\(--home-section-height\)/);
  assert.match(videoRule, /height:\s*var\(--home-section-height\)/);
  assert.match(storeRule, /height:\s*var\(--home-section-height\)/);
});

test("news carousel keeps frame and slide heights fixed so pagination does not shift", () => {
  const sectionRule = getRule(".news-carousel-section");
  const frameRule = getRule(".news-carousel-frame");
  const transitionRule = getRule(".news-carousel-transition");
  const slideRule = getRule(".news-hero-slide");

  assert.match(sectionRule, /height:\s*var\(--home-section-height\)/);
  assert.doesNotMatch(frameRule, /min-height:/);
  assert.match(frameRule, /height:\s*clamp\(/);
  assert.match(transitionRule, /height:\s*100%/);
  assert.match(slideRule, /height:\s*100%/);
  assert.match(slideRule, /overflow:\s*hidden/);
});

test("landing page imports the Fuji Kaze reference font", () => {
  assert.match(html, /family=Raleway:wght@100;300;400;500;700;900/);
});

test("landing page uses Raleway as the base font", () => {
  const bodyRule = getRule("body");

  assert.match(bodyRule, /font-family:\s*"Raleway",\s*sans-serif/);
});

test("landing canvas uses flat Fuji Kaze inspired off-white without decorative texture", () => {
  const rootRule = getRule(":root");

  assert.match(rootRule, /--bg:\s*#f2f2f2/);
  assert.match(rootRule, /--color-lime:\s*#e4ff9c/i);
  assert.doesNotMatch(css, /body::before\s*\{[^}]*background-image:/s);
});

test("landing editorial surfaces are unframed rather than card panels", () => {
  const newsletterPanelRule = getRule(".newsletter-panel");
  const artworkRule = getRule(".artwork");

  assert.match(newsletterPanelRule, /border:\s*0/);
  assert.match(newsletterPanelRule, /background:\s*transparent/);
  assert.match(artworkRule, /border-radius:\s*0/);
});

test("intro section keeps the artist image clean without a large pseudo title", () => {
  assert.doesNotMatch(css, /\.intro-section::before\s*\{[^}]*LAH\\A OFFICIAL SITE/s);
});

test("landing section headings are centered in their section canvas", () => {
  const headingRule = getRule(".section-heading");
  const headingTitleRule = getRule(".section-heading h2");
  const musicHeadingRule = getRule(".music-section .section-heading");
  const newsletterHeadingRule = getRule("#newsletter .section-heading");

  assert.match(headingRule, /justify-items:\s*center/);
  assert.match(headingRule, /text-align:\s*center/);
  assert.match(headingTitleRule, /font-size:\s*max\(5\.625rem,\s*6\.25vw\)/);
  assert.match(headingTitleRule, /color:\s*#2d2d2d/i);
  assert.match(headingTitleRule, /font-weight:\s*500/);
  assert.match(headingTitleRule, /letter-spacing:\s*-0\.01em/);
  assert.match(headingTitleRule, /line-height:\s*1/);
  assert.match(musicHeadingRule, /left:\s*50%/);
  assert.match(musicHeadingRule, /transform:\s*translateX\(-50%\)/);
  assert.match(newsletterHeadingRule, /justify-self:\s*center/);
});

test("news and store sections use flat reference blocks with modest labels", () => {
  const newsLabelRule = getRule(".news-carousel-label");
  const storeStageRule = getRule(".store-stage");

  assert.match(newsLabelRule, /padding:\s*0/);
  assert.match(newsLabelRule, /font-size:\s*clamp\(2rem,\s*2\.8vw,\s*2\.75rem\)/);
  assert.match(newsLabelRule, /font-weight:\s*500/);
  assert.match(newsLabelRule, /line-height:\s*1/);
  assert.match(storeStageRule, /background:\s*#e4ff9c/i);
});

test("text news slide centers the label and article panel like the reference", () => {
  const newsLabelRule = getRule(".news-carousel-label");
  const newsCopyRule = getRule(".news-hero-news-copy");
  const newsLinkRule = getRule(".news-hero-news-link");

  assert.match(newsLabelRule, /justify-self:\s*center/);
  assert.match(newsLabelRule, /text-align:\s*center/);
  assert.match(newsCopyRule, /justify-items:\s*center/);
  assert.match(newsCopyRule, /text-align:\s*center/);
  assert.match(newsLinkRule, /background:\s*transparent/);
});

test("news carousel arrows stay inside the content frame away from fixed rails", () => {
  const frameRule = getRule(".news-carousel-frame");
  const transitionRule = getRule(".news-carousel-transition");
  const arrowRule = getRule(".news-carousel-arrow");
  const leftArrowRule = getRule(".news-carousel-arrow-left");
  const rightArrowRule = getRule(".news-carousel-arrow-right");

  assert.match(frameRule, /grid-template-columns:\s*var\(--news-control-column\)\s+minmax\(0,\s*1fr\)\s+var\(--news-control-column\)/);
  assert.match(transitionRule, /grid-column:\s*2/);
  assert.doesNotMatch(arrowRule, /position:\s*absolute/);
  assert.match(leftArrowRule, /grid-column:\s*1/);
  assert.match(rightArrowRule, /grid-column:\s*3/);
});

test("news carousel music headlines preserve Vietnamese diacritics", () => {
  const headlineRule = getRule(".news-hero-slide h3");
  const musicSlideRule = getRule(".news-hero-slide-music");

  assert.match(headlineRule, /font-family:\s*"Raleway",\s*sans-serif/);
  assert.match(headlineRule, /line-height:\s*1\.14/);
  assert.match(headlineRule, /font-size:\s*clamp\(2rem,\s*3\.2vw,\s*3\.2rem\)/);
  assert.match(musicSlideRule, /gap:\s*clamp\(1\.5rem,\s*4vw,\s*4rem\)/);
  assert.doesNotMatch(headlineRule, /display:\s*-webkit-box/);
  assert.doesNotMatch(headlineRule, /overflow:\s*hidden/);
  assert.doesNotMatch(headlineRule, /-webkit-line-clamp/);
});

test("news carousel article links use Fuji Kaze style hover without clamping content", () => {
  const linkRule = getRule(".news-hero-news-link");

  assert.match(linkRule, /display:\s*block/);
  assert.match(linkRule, /font-family:\s*"Raleway",\s*sans-serif/);
  assert.match(linkRule, /font-size:\s*clamp\(/);
  assert.match(linkRule, /font-weight:\s*500/);
  assert.match(linkRule, /line-height:\s*1/);
  assert.match(linkRule, /letter-spacing:\s*0\.02em/);
  assert.doesNotMatch(linkRule, /line-clamp/);
  assert.match(
    css,
    /\.news-hero-news-link:hover,\s*\.news-hero-news-link:focus-visible\s*\{[^}]*background-color:\s*rgba\(118,\s*118,\s*118,\s*0\.22\)/s,
  );
});

test("landing section snap CSS is scoped to the landing page class", () => {
  const htmlSnapRule = getRule("html.landing-section-snap");

  assert.match(htmlSnapRule, /scroll-snap-type:\s*none/);
  assert.match(css, /\.landing-section-snap\s+\.site-main\s*>\s*section\s*\{[^}]*scroll-snap-align:\s*start/s);
  assert.match(css, /\.landing-section-snap\s+\.site-main\s*>\s*section\s*\{[^}]*scroll-snap-stop:\s*always/s);
});

test("section snapping respects reduced motion", () => {
  assert.match(
    css,
    /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[^}]*html\.landing-section-snap\s*\{[^}]*scroll-snap-type:\s*none/s,
  );
});
