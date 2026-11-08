export function getVideoLoopBounds(start, end, duration) {
  if (!Number.isFinite(duration) || duration <= 0) return null;
  if (start == null && end == null) return { start: 0, end: Math.min(15, duration) };
  if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end - start < 1 || end - start > 60 || end > duration + 0.01) return null;
  return { start, end: Math.min(end, duration) };
}
