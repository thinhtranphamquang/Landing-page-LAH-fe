import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("./global.css", import.meta.url), "utf8");
const html = readFileSync(new URL("../../index.html", import.meta.url), "utf8");

function getRule(selector) {
  const escapedSelector = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = css.match(new RegExp(`${escapedSelector}\\s*\\{(?<body>[^}]*)\\}`));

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

test("news carousel music headlines preserve Vietnamese diacritics", () => {
  const headlineRule = getRule(".news-hero-slide h3");

  assert.match(headlineRule, /font-family:\s*"Raleway",\s*sans-serif/);
  assert.match(headlineRule, /line-height:\s*1\.14/);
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
    /\.news-hero-news-link:hover,\s*\.news-hero-news-link:focus-visible\s*\{[^}]*background-color:\s*rgba\(118,\s*118,\s*118,\s*0\.8\)/s,
  );
});

test("landing section snap CSS is scoped to the landing page class", () => {
  const htmlSnapRule = getRule("html.landing-section-snap");

  assert.match(htmlSnapRule, /scroll-snap-type:\s*y proximity/);
  assert.match(css, /\.landing-section-snap\s+\.site-main\s*>\s*section\s*\{[^}]*scroll-snap-align:\s*start/s);
  assert.match(css, /\.landing-section-snap\s+\.site-main\s*>\s*section\s*\{[^}]*scroll-snap-stop:\s*always/s);
});

test("section snapping respects reduced motion", () => {
  assert.match(
    css,
    /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[^}]*html\.landing-section-snap\s*\{[^}]*scroll-snap-type:\s*none/s,
  );
});
