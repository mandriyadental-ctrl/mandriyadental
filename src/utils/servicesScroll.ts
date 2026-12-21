export interface CardTiltTransform {
  angle: number;
  yOffset: number;
}

export const COMPACT_SCROLL_DISTANCE_FACTOR = 0.8;

/**
 * Computes the curved-arc tilt angle (degrees) and vertical lift offset (px)
 * for a service card relative to the viewport horizontal center.
 */
export function computeCardTilt(
  cardCenter: number,
  centerOffset: number,
  tiltRange: number,
  maxAngle: number,
  maxYOffset: number
): CardTiltTransform {
  const safeRange = tiltRange > 0 ? tiltRange : 1;
  const norm = Math.max(-1, Math.min(1, (cardCenter - centerOffset) / safeRange));
  const angle = Math.round(norm * maxAngle * 100) / 100;
  const yOffset = Math.round(Math.abs(norm) * maxYOffset * 10) / 10;
  return { angle, yOffset };
}

/**
 * Scales the vertical pin scroll distance for the horizontal services track:
 * 1:1 on desktop and 0.8x on mobile/tablet so traversing all services feels responsive on touch.
 */
export function computePinnedScrollDistance(
  scrollAmount: number,
  isDesktop: boolean
): number {
  const safeAmount = Math.max(0, scrollAmount);
  return isDesktop
    ? safeAmount
    : Math.round(safeAmount * COMPACT_SCROLL_DISTANCE_FACTOR);
}

/**
 * Maps normalized ScrollTrigger progress [0..1] to the 1-based active service index.
 */
export function computeActiveServiceIndex(
  progress: number,
  totalCount: number
): number {
  if (totalCount <= 0) return 0;
  const clamped = Math.max(0, Math.min(1, progress));
  return Math.min(totalCount, Math.floor(clamped * (totalCount - 1) + 0.5) + 1);
}

/**
 * Formats a zero-padded progress counter such as "01 / 17".
 */
export function formatServiceCounter(index: number, totalCount: number): string {
  const pad = (value: number) => String(Math.max(0, value)).padStart(2, '0');
  return `${pad(index)} / ${pad(totalCount)}`;
}
