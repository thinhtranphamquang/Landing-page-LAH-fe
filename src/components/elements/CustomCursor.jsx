import React from "react";

export function CustomCursor({ visible, side, x, y }) {
  if (!visible || !side) {
    return null;
  }

  return (
    <div
      className={`music-edge-cursor is-${side}`}
      style={{ left: x, top: y }}
      aria-hidden="true"
    >
      <span>{side === "left" ? "\u2190" : "\u2192"}</span>
    </div>
  );
}
