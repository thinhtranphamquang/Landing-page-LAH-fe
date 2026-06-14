import test from "node:test";
import assert from "node:assert/strict";
import {
  SECTION_SNAP_LOCK_MS,
  SECTION_SNAP_MIN_WIDTH,
  WHEEL_DELTA_THRESHOLD,
  clampSectionIndex,
  getAdjacentSectionIndex,
  getKeyboardSectionIntent,
  getNearestSectionIndex,
  getSectionIds,
  getWheelSectionIntent,
  shouldEnableSectionSnap,
} from "./useSectionSnapUtils.js";

test("builds landing section ids with intro first and nav items after it", () => {
  assert.deepEqual(
    getSectionIds([
      { id: "news" },
      { id: "music" },
      { id: "video" },
    ]),
    ["intro", "news", "music", "video"],
  );
});

test("clamps section indexes to available bounds", () => {
  assert.equal(clampSectionIndex(-2, 6), 0);
  assert.equal(clampSectionIndex(3, 6), 3);
  assert.equal(clampSectionIndex(8, 6), 5);
  assert.equal(clampSectionIndex(3, 0), 0);
});

test("returns adjacent section indexes without wrapping", () => {
  assert.equal(getAdjacentSectionIndex(0, -1, 6), 0);
  assert.equal(getAdjacentSectionIndex(0, 1, 6), 1);
  assert.equal(getAdjacentSectionIndex(4, 1, 6), 5);
  assert.equal(getAdjacentSectionIndex(5, 1, 6), 5);
});

test("finds the nearest section top for current scroll position", () => {
  assert.equal(getNearestSectionIndex([0, 900, 1800], 40), 0);
  assert.equal(getNearestSectionIndex([0, 900, 1800], 760), 1);
  assert.equal(getNearestSectionIndex([0, 900, 1800], 1550), 2);
  assert.equal(getNearestSectionIndex([], 1550), 0);
});

test("ignores small wheel deltas and returns one-section direction for meaningful gestures", () => {
  assert.equal(getWheelSectionIntent(WHEEL_DELTA_THRESHOLD - 1), 0);
  assert.equal(getWheelSectionIntent(WHEEL_DELTA_THRESHOLD + 1), 1);
  assert.equal(getWheelSectionIntent((WHEEL_DELTA_THRESHOLD + 1) * -1), -1);
});

test("maps keyboard keys to section navigation intents", () => {
  assert.equal(getKeyboardSectionIntent("ArrowDown"), 1);
  assert.equal(getKeyboardSectionIntent("PageDown"), 1);
  assert.equal(getKeyboardSectionIntent(" "), 1);
  assert.equal(getKeyboardSectionIntent("ArrowUp"), -1);
  assert.equal(getKeyboardSectionIntent("PageUp"), -1);
  assert.equal(getKeyboardSectionIntent("Home"), "first");
  assert.equal(getKeyboardSectionIntent("End"), "last");
  assert.equal(getKeyboardSectionIntent("Enter"), 0);
});

test("enables section snapping only for desktop without reduced motion", () => {
  assert.equal(shouldEnableSectionSnap({ isDesktop: true, prefersReducedMotion: false }), true);
  assert.equal(shouldEnableSectionSnap({ isDesktop: false, prefersReducedMotion: false }), false);
  assert.equal(shouldEnableSectionSnap({ isDesktop: true, prefersReducedMotion: true }), false);
});

test("exports desktop threshold constants used by the hook", () => {
  assert.equal(SECTION_SNAP_MIN_WIDTH, 900);
  assert.equal(SECTION_SNAP_LOCK_MS, 850);
});
