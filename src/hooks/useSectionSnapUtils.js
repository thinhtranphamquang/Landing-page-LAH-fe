export const SECTION_SNAP_MIN_WIDTH = 901;
export const SECTION_SNAP_ANIMATION_MS = 480;
export const SECTION_SNAP_RELEASE_DELAY_MS = 160;
export const SECTION_SNAP_LOCK_MS = SECTION_SNAP_ANIMATION_MS + SECTION_SNAP_RELEASE_DELAY_MS;
export const SECTION_SNAP_SETTLE_TOLERANCE_PX = 2;
export const WHEEL_DELTA_THRESHOLD = 36;
export const POST_SNAP_TAIL_QUIET_MS = 180;
export const POST_SNAP_INTENT_DELTA_THRESHOLD = WHEEL_DELTA_THRESHOLD * 2;

function getSectionSnapEasedProgress(progress) {
  const clampedProgress = Math.min(Math.max(progress, 0), 1);

  return 1 - Math.pow(1 - clampedProgress, 3);
}

export function getSectionIds(navItems) {
  return ["intro", ...navItems.map((item) => item.id)];
}

export function clampSectionIndex(index, sectionCount) {
  if (sectionCount <= 0) {
    return 0;
  }

  return Math.min(Math.max(index, 0), sectionCount - 1);
}

export function getAdjacentSectionIndex(currentIndex, direction, sectionCount) {
  return clampSectionIndex(currentIndex + direction, sectionCount);
}

export function getNearestSectionIndex(sectionTops, scrollTop) {
  if (!sectionTops.length) {
    return 0;
  }

  return sectionTops.reduce((nearestIndex, sectionTop, index) => {
    const nearestDistance = Math.abs(sectionTops[nearestIndex] - scrollTop);
    const currentDistance = Math.abs(sectionTop - scrollTop);

    return currentDistance < nearestDistance ? index : nearestIndex;
  }, 0);
}

export function getSectionSnapTarget(sectionTop, maxScrollTop) {
  const scrollableMax = Math.max(0, Math.round(maxScrollTop));

  return Math.min(Math.max(Math.round(sectionTop), 0), scrollableMax);
}

export function getSectionSnapScrollPosition(startTop, targetTop, progress) {
  const easedProgress = getSectionSnapEasedProgress(progress);

  return Math.round(startTop + (targetTop - startTop) * easedProgress);
}

export function isSectionSnapSettled(scrollTop, targetTop, tolerance = SECTION_SNAP_SETTLE_TOLERANCE_PX) {
  return Math.abs(scrollTop - targetTop) <= tolerance;
}

export function shouldPreventNativeWheel({ canSnap, hasOpenVideoModal, isModalInteraction }) {
  return Boolean(canSnap && !hasOpenVideoModal && !isModalInteraction);
}

export function shouldRefreshSnapLock() {
  return false;
}

export function getWheelSectionIntent(deltaY, threshold = WHEEL_DELTA_THRESHOLD) {
  if (deltaY > threshold) {
    return 1;
  }

  if (deltaY < threshold * -1) {
    return -1;
  }

  return 0;
}

export function getWheelGestureState(
  accumulatedDelta,
  deltaY,
  threshold = WHEEL_DELTA_THRESHOLD,
  shouldDiscardDelta = false,
) {
  if (shouldDiscardDelta) {
    return {
      accumulatedDelta: 0,
      direction: 0,
    };
  }

  const hasReversedDirection =
    accumulatedDelta !== 0 && deltaY !== 0 && Math.sign(accumulatedDelta) !== Math.sign(deltaY);
  const nextAccumulatedDelta = hasReversedDirection ? deltaY : accumulatedDelta + deltaY;
  const direction = getWheelSectionIntent(nextAccumulatedDelta, threshold);

  return {
    accumulatedDelta: direction ? 0 : nextAccumulatedDelta,
    direction,
  };
}

export function getKeyboardSectionIntent(key) {
  if (key === "ArrowDown" || key === "PageDown" || key === " ") {
    return 1;
  }

  if (key === "ArrowUp" || key === "PageUp") {
    return -1;
  }

  if (key === "Home") {
    return "first";
  }

  if (key === "End") {
    return "last";
  }

  return 0;
}

export function shouldEnableSectionSnap({ isDesktop, prefersReducedMotion }) {
  return Boolean(isDesktop && !prefersReducedMotion);
}
