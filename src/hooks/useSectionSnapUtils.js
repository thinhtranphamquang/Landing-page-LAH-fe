export const SECTION_SNAP_MIN_WIDTH = 900;
export const SECTION_SNAP_LOCK_MS = 850;
export const WHEEL_DELTA_THRESHOLD = 36;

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

export function getWheelSectionIntent(deltaY, threshold = WHEEL_DELTA_THRESHOLD) {
  if (deltaY > threshold) {
    return 1;
  }

  if (deltaY < threshold * -1) {
    return -1;
  }

  return 0;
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
