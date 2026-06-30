import { useMemo, useRef, useState } from "react";

export function useMusicInteraction(items) {
  const [isPaused, setIsPaused] = useState(false);
  const [offsetIndex, setOffsetIndex] = useState(0);
  const [cursor, setCursor] = useState({ visible: false, side: null, x: 0, y: 0 });
  const shellRef = useRef(null);
  const loopedItems = useMemo(() => [...items, ...items], [items]);

  const handleShellMouseMove = (event) => {
    const shell = shellRef.current;
    if (!shell) {
      return;
    }

    const rect = shell.getBoundingClientRect();
    const relativeX = event.clientX - rect.left;
    const relativeY = event.clientY - rect.top;
    const edgeSize = Math.min(120, rect.width * 0.14);

    let side = null;
    if (relativeX <= edgeSize) {
      side = "left";
    } else if (relativeX >= rect.width - edgeSize) {
      side = "right";
    }

    setCursor({
      visible: Boolean(side),
      side,
      x: relativeX,
      y: relativeY,
    });
  };

  const resetCursor = () => {
    setCursor({ visible: false, side: null, x: 0, y: 0 });
  };

  const goToPrevious = () => {
    if (!items.length) return;
    setIsPaused(false);
    setOffsetIndex((current) => (current - 1 + items.length) % items.length);
  };

  const goToNext = () => {
    if (!items.length) return;
    setIsPaused(false);
    setOffsetIndex((current) => (current + 1) % items.length);
  };

  const resume = () => {
    setIsPaused(false);
  };

  return {
    isPaused,
    offsetIndex,
    cursor,
    loopedItems,
    shellRef,
    pause: () => setIsPaused(true),
    resume,
    goToPrevious,
    goToNext,
    handleShellMouseMove,
    resetCursor,
  };
}
