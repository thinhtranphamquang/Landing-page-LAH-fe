import test from "node:test";
import assert from "node:assert/strict";
import {
  SECTION_SNAP_ANIMATION_MS,
  SECTION_SNAP_LOCK_MS,
  SECTION_SNAP_MIN_WIDTH,
  SECTION_SNAP_RELEASE_DELAY_MS,
  SECTION_SNAP_SETTLE_TOLERANCE_PX,
  WHEEL_DELTA_THRESHOLD,
  clampSectionIndex,
  getAdjacentSectionIndex,
  getKeyboardSectionIntent,
  getNearestSectionIndex,
  getWheelGestureState,
  getSectionSnapScrollPosition,
  getSectionSnapTarget,
  getSectionIds,
  getWheelSectionIntent,
  isSectionSnapSettled,
  shouldRefreshSnapLock,
  shouldPreventNativeWheel,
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

test("captures snap-eligible wheel events before native scroll can leak small deltas", () => {
  assert.equal(
    shouldPreventNativeWheel({
      canSnap: true,
      hasOpenVideoModal: false,
      isModalInteraction: false,
    }),
    true,
  );
  assert.equal(
    shouldPreventNativeWheel({
      canSnap: false,
      hasOpenVideoModal: false,
      isModalInteraction: false,
    }),
    false,
  );
  assert.equal(
    shouldPreventNativeWheel({
      canSnap: true,
      hasOpenVideoModal: true,
      isModalInteraction: false,
    }),
    false,
  );
});

test("accumulates small wheel deltas into one section gesture", () => {
  const partialGesture = getWheelGestureState(0, WHEEL_DELTA_THRESHOLD / 2);

  assert.deepEqual(partialGesture, {
    accumulatedDelta: WHEEL_DELTA_THRESHOLD / 2,
    direction: 0,
  });

  assert.deepEqual(getWheelGestureState(partialGesture.accumulatedDelta, WHEEL_DELTA_THRESHOLD / 2 + 1), {
    accumulatedDelta: 0,
    direction: 1,
  });
});

test("can discard post-snap touchpad tail deltas without creating a new section gesture", () => {
  assert.deepEqual(getWheelGestureState(0, WHEEL_DELTA_THRESHOLD / 2, WHEEL_DELTA_THRESHOLD, true), {
    accumulatedDelta: 0,
    direction: 0,
  });
  assert.deepEqual(
    getWheelGestureState(WHEEL_DELTA_THRESHOLD / 2, WHEEL_DELTA_THRESHOLD / 2 + 1, WHEEL_DELTA_THRESHOLD, true),
    {
      accumulatedDelta: 0,
      direction: 0,
    },
  );
});

test("resets wheel accumulation when the user reverses direction", () => {
  assert.deepEqual(getWheelGestureState(20, -12), {
    accumulatedDelta: -12,
    direction: 0,
  });
});

test("does not extend snap lock from post-animation touchpad tail events", () => {
  assert.equal(shouldRefreshSnapLock({ isSnapping: true, isAnimationInProgress: false }), false);
  assert.equal(shouldRefreshSnapLock({ isSnapping: true, isAnimationInProgress: true }), false);
  assert.equal(shouldRefreshSnapLock({ isSnapping: false, isAnimationInProgress: false }), false);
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

test("computes absolute section snap targets and clamps to the scrollable range", () => {
  assert.equal(getSectionSnapTarget(980.4, 4200), 980);
  assert.equal(getSectionSnapTarget(-30, 4200), 0);
  assert.equal(getSectionSnapTarget(4600, 4200), 4200);
});

test("eases section snap scrolling so gestures feel responsive while settling softly", () => {
  assert.equal(getSectionSnapScrollPosition(100, 900, 0), 100);
  assert.equal(getSectionSnapScrollPosition(100, 900, 0.5), 800);
  assert.equal(getSectionSnapScrollPosition(100, 900, 1), 900);
});

test("treats section snap as settled only within a tight pixel tolerance", () => {
  assert.equal(isSectionSnapSettled(979, 980, SECTION_SNAP_SETTLE_TOLERANCE_PX), true);
  assert.equal(isSectionSnapSettled(976, 980, SECTION_SNAP_SETTLE_TOLERANCE_PX), false);
});

test("exports desktop threshold constants used by the hook", () => {
  assert.equal(SECTION_SNAP_MIN_WIDTH, 901);
  assert.equal(SECTION_SNAP_ANIMATION_MS, 480);
  assert.equal(SECTION_SNAP_RELEASE_DELAY_MS, 160);
  assert.equal(SECTION_SNAP_LOCK_MS, 640);
});
