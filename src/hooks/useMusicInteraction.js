import { useMemo, useRef, useState } from "react";

export function useMusicInteraction(items) {
  const [isPaused, setIsPaused] = useState(false);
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

  return {
    isPaused,
    cursor,
    loopedItems,
    shellRef,
    pause: () => setIsPaused(true),
    resume: () => setIsPaused(false),
    handleShellMouseMove,
    resetCursor,
  };
}
