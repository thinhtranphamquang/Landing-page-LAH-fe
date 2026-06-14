import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("./global.css", import.meta.url), "utf8");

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
