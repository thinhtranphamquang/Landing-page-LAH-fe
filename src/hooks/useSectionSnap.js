import { useEffect, useRef } from "react";
import { navItems } from "../utils";
import {
  SECTION_SNAP_LOCK_MS,
  SECTION_SNAP_MIN_WIDTH,
  getAdjacentSectionIndex,
  getKeyboardSectionIntent,
  getNearestSectionIndex,
  getSectionIds,
  getWheelSectionIntent,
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
  const unlockTimerRef = useRef(0);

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
      });

    const unlockSoon = () => {
      window.clearTimeout(unlockTimerRef.current);
      unlockTimerRef.current = window.setTimeout(() => {
        isAnimatingRef.current = false;
      }, SECTION_SNAP_LOCK_MS);
    };

    const scrollToSectionIndex = (targetIndex, behavior = "smooth") => {
      const sectionElements = getSectionElements(sectionIds);
      const targetSection = sectionElements[targetIndex];

      if (!targetSection) {
        return;
      }

      isAnimatingRef.current = true;
      targetSection.scrollIntoView({ behavior, block: "start" });
      unlockSoon();
    };

    const getCurrentSectionIndex = () => {
      const sectionElements = getSectionElements(sectionIds);
      return getNearestSectionIndex(getSectionTops(sectionElements), window.scrollY);
    };

    const handleWheel = (event) => {
      if (!canSnap() || hasOpenVideoModal() || isModalInteraction(event.target)) {
        return;
      }

      const direction = getWheelSectionIntent(event.deltaY);

      if (!direction) {
        return;
      }

      event.preventDefault();

      if (isAnimatingRef.current) {
        return;
      }

      const sectionElements = getSectionElements(sectionIds);
      const currentIndex = getNearestSectionIndex(getSectionTops(sectionElements), window.scrollY);
      const nextIndex = getAdjacentSectionIndex(currentIndex, direction, sectionElements.length);

      if (nextIndex === currentIndex) {
        return;
      }

      scrollToSectionIndex(nextIndex);
    };

    const handleKeyDown = (event) => {
      if (!canSnap() || hasOpenVideoModal() || isEditableTarget(event.target) || isModalInteraction(event.target)) {
        return;
      }

      const intent = getKeyboardSectionIntent(event.key);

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
      window.clearTimeout(unlockTimerRef.current);
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [enabled]);
}
