import { useEffect, useRef } from "react";
import { navItems } from "../utils";
import {
  SECTION_SNAP_ANIMATION_MS,
  SECTION_SNAP_LOCK_MS,
  SECTION_SNAP_MIN_WIDTH,
  SECTION_SNAP_RELEASE_DELAY_MS,
  POST_SNAP_INTENT_DELTA_THRESHOLD,
  POST_SNAP_TAIL_QUIET_MS,
  getAdjacentSectionIndex,
  getKeyboardSectionIntent,
  getNearestSectionIndex,
  getSectionSnapScrollPosition,
  getSectionSnapTarget,
  getSectionIds,
  getWheelGestureState,
  isSectionSnapSettled,
  shouldRefreshSnapLock,
  shouldPreventNativeWheel,
  shouldEnableSectionSnap,
} from "./useSectionSnapUtils";

function getSectionElements(sectionIds) {
  return sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
}

function getSectionTops(sectionElements) {
  return sectionElements.map((section) => section.getBoundingClientRect().top + window.scrollY);
}

function isEditableTarget(target) {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  const tagName = target.tagName;

  return tagName === "INPUT" || tagName === "TEXTAREA" || tagName === "SELECT" || target.isContentEditable;
}

function isModalInteraction(target) {
  return target instanceof HTMLElement && Boolean(target.closest(".video-modal"));
}

function hasOpenVideoModal() {
  return Boolean(document.querySelector(".video-modal"));
}

export function useSectionSnap({ enabled = true } = {}) {
  const isAnimatingRef = useRef(false);
  const isScrollAnimationInProgressRef = useRef(false);
  const animationFrameRef = useRef(0);
  const fallbackTimerRef = useRef(0);
  const unlockTimerRef = useRef(0);
  const wheelDeltaAccumulatorRef = useRef(0);
  const lastWheelEventAtRef = useRef(0);
  const postSnapTailActiveRef = useRef(false);

  useEffect(() => {
    if (!enabled) {
      return undefined;
    }

    const sectionIds = getSectionIds(navItems);
    const desktopQuery = window.matchMedia(`(min-width: ${SECTION_SNAP_MIN_WIDTH}px)`);
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    document.documentElement.classList.add("landing-section-snap");

    const canSnap = () =>
      shouldEnableSectionSnap({
        isDesktop: desktopQuery.matches,
        prefersReducedMotion: reducedMotionQuery.matches,
      }) && getSectionElements(sectionIds).every(section => section.offsetHeight <= window.innerHeight + 2);

    const clearPendingSnap = () => {
      window.cancelAnimationFrame(animationFrameRef.current);
      window.clearTimeout(fallbackTimerRef.current);
      window.clearTimeout(unlockTimerRef.current);
    };

    const scheduleSnapUnlock = () => {
      window.clearTimeout(unlockTimerRef.current);
      unlockTimerRef.current = window.setTimeout(() => {
        isAnimatingRef.current = false;
        isScrollAnimationInProgressRef.current = false;
        wheelDeltaAccumulatorRef.current = 0;
      }, SECTION_SNAP_RELEASE_DELAY_MS);
    };

    const markSnapComplete = () => {
      postSnapTailActiveRef.current = true;
      scheduleSnapUnlock();
    };

    const getMaxScrollTop = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const animateToScrollTop = (targetTop) => {
      clearPendingSnap();

      const startTop = Math.round(window.scrollY);

      if (isSectionSnapSettled(startTop, targetTop)) {
        window.scrollTo({ top: targetTop, left: window.scrollX, behavior: "instant" });
        isAnimatingRef.current = false;
        isScrollAnimationInProgressRef.current = false;
        wheelDeltaAccumulatorRef.current = 0;
        postSnapTailActiveRef.current = false;
        return;
      }

      isAnimatingRef.current = true;
      isScrollAnimationInProgressRef.current = true;
      wheelDeltaAccumulatorRef.current = 0;
      postSnapTailActiveRef.current = false;
      const startedAt = window.performance.now();

      const step = (now) => {
        const progress = Math.min((now - startedAt) / SECTION_SNAP_ANIMATION_MS, 1);
        const nextTop = getSectionSnapScrollPosition(startTop, targetTop, progress);

        // This RAF already eases movement; do not apply CSS smooth scrolling again.
        window.scrollTo({ top: nextTop, left: window.scrollX, behavior: "instant" });

        if (progress < 1) {
          animationFrameRef.current = window.requestAnimationFrame(step);
          return;
        }

        window.scrollTo({ top: targetTop, left: window.scrollX, behavior: "instant" });
        isScrollAnimationInProgressRef.current = false;
        window.clearTimeout(fallbackTimerRef.current);
        markSnapComplete();
      };

      animationFrameRef.current = window.requestAnimationFrame(step);

      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = window.setTimeout(() => {
        window.cancelAnimationFrame(animationFrameRef.current);
        window.scrollTo({ top: targetTop, left: window.scrollX, behavior: "instant" });
        isScrollAnimationInProgressRef.current = false;
        markSnapComplete();
      }, SECTION_SNAP_LOCK_MS);
    };

    const scrollToSectionIndex = (targetIndex) => {
      const sectionElements = getSectionElements(sectionIds);
      const targetSection = sectionElements[targetIndex];

      if (!targetSection) {
        return;
      }

      const targetTop = getSectionSnapTarget(
        targetSection.getBoundingClientRect().top + window.scrollY,
        getMaxScrollTop(),
      );

      animateToScrollTop(targetTop);
    };

    const getCurrentSectionIndex = () => {
      const sectionElements = getSectionElements(sectionIds);
      return getNearestSectionIndex(getSectionTops(sectionElements), window.scrollY);
    };

    const handleWheel = (event) => {
      // Leave nested text panels and the footer reachable with normal scrolling.
      if (event.target instanceof HTMLElement && event.target.closest(".news-hero-summary")) return;
      const lastSection = getSectionElements(sectionIds).at(-1);
      if (lastSection && window.scrollY >= lastSection.offsetTop - 2 && event.deltaY > 0) return;
      if (lastSection && window.scrollY > lastSection.offsetTop + 2) return;
      const shouldCaptureWheel = shouldPreventNativeWheel({
        canSnap: canSnap(),
        hasOpenVideoModal: hasOpenVideoModal(),
        isModalInteraction: isModalInteraction(event.target),
      });

      if (!shouldCaptureWheel) {
        return;
      }

      event.preventDefault();
      const now = window.performance.now();
      const elapsedSinceLastWheel = lastWheelEventAtRef.current
        ? now - lastWheelEventAtRef.current
        : Number.POSITIVE_INFINITY;
      lastWheelEventAtRef.current = now;

      if (isAnimatingRef.current) {
        wheelDeltaAccumulatorRef.current = 0;
        if (
          shouldRefreshSnapLock({
            isSnapping: isAnimatingRef.current,
            isAnimationInProgress: isScrollAnimationInProgressRef.current,
          })
        ) {
          scheduleSnapUnlock();
        }
        return;
      }

      const shouldDiscardPostSnapTail =
        postSnapTailActiveRef.current &&
        elapsedSinceLastWheel < POST_SNAP_TAIL_QUIET_MS &&
        Math.abs(event.deltaY) < POST_SNAP_INTENT_DELTA_THRESHOLD;
      const wheelGesture = getWheelGestureState(
        wheelDeltaAccumulatorRef.current,
        event.deltaY,
        undefined,
        shouldDiscardPostSnapTail,
      );
      wheelDeltaAccumulatorRef.current = wheelGesture.accumulatedDelta;
      const direction = wheelGesture.direction;

      if (!shouldDiscardPostSnapTail) {
        postSnapTailActiveRef.current = false;
      }

      if (!direction) {
        return;
      }

      const sectionElements = getSectionElements(sectionIds);
      const currentIndex = getNearestSectionIndex(getSectionTops(sectionElements), window.scrollY);
      const nextIndex = getAdjacentSectionIndex(currentIndex, direction, sectionElements.length);

      if (nextIndex === currentIndex) {
        wheelDeltaAccumulatorRef.current = 0;
        return;
      }

      scrollToSectionIndex(nextIndex);
    };

    const handleKeyDown = (event) => {
      if (!canSnap() || hasOpenVideoModal() || isEditableTarget(event.target) || isModalInteraction(event.target) ||
        (event.target instanceof HTMLElement && event.target.closest("a, button, .news-hero-summary"))) {
        return;
      }

      const intent = getKeyboardSectionIntent(event.key);

      const lastSection = getSectionElements(sectionIds).at(-1);
      if (event.key === "End" || (lastSection && window.scrollY >= lastSection.offsetTop - 2 && intent === 1)) return;

      if (!intent) {
        return;
      }

      event.preventDefault();

      if (isAnimatingRef.current) {
        return;
      }

      const sectionElements = getSectionElements(sectionIds);
      const currentIndex = getCurrentSectionIndex();
      const targetIndex =
        intent === "first"
          ? 0
          : intent === "last"
            ? sectionElements.length - 1
            : getAdjacentSectionIndex(currentIndex, intent, sectionElements.length);

      if (targetIndex === currentIndex) {
        return;
      }

      scrollToSectionIndex(targetIndex);
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.documentElement.classList.remove("landing-section-snap");
      clearPendingSnap();
      isAnimatingRef.current = false;
      isScrollAnimationInProgressRef.current = false;
      wheelDeltaAccumulatorRef.current = 0;
      lastWheelEventAtRef.current = 0;
      postSnapTailActiveRef.current = false;
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [enabled]);
}
