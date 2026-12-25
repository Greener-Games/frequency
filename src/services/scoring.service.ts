import type { Points, Side, SpectrumCard } from '@/types/game';

/** Half-width of each scoring zone in degrees, measured from the centre of the target. */
export const ZONE_HALF_WIDTH = { 4: 4.5, 3: 13.5, 2: 22.5 } as const;

/** The needle can sweep this far either side of vertical. */
export const MAX_NEEDLE = 90;

/** Targets stay inside this range so most of the scoring zone is always visible. */
export const MAX_TARGET = 72;

/** Keeps a needle angle on the dial and snaps it to half degrees. */
export function clampNeedle(angle: number): number {
  const snapped = Math.round(angle * 2) / 2;
  return Math.max(-MAX_NEEDLE, Math.min(MAX_NEEDLE, snapped));
}

/** Picks where the hidden target sits for a turn. */
export function randomTarget(random: () => number = Math.random): number {
  return Math.round((random() * 2 - 1) * MAX_TARGET * 2) / 2;
}

/** Turns the gap between needle and target into points. */
export function scoreGuess(target: number, needle: number): Points {
  const gap = Math.abs(target - needle);
  if (gap <= ZONE_HALF_WIDTH[4]) return 4;
  if (gap <= ZONE_HALF_WIDTH[3]) return 3;
  if (gap <= ZONE_HALF_WIDTH[2]) return 2;
  return 0;
}

/** Says which side of the needle the target sits on. */
export function targetSide(target: number, needle: number): Side {
  return target < needle ? 'left' : 'right';
}

/** A bet pays out only when the side is right and the guess was not a bullseye. */
export function isBetWon(bet: Side | null, target: number, needle: number): boolean {
  if (bet === null || scoreGuess(target, needle) === 4) return false;
  return bet === targetSide(target, needle);
}

/** Converts degrees to a signed percentage, which people read more easily than angles. */
export function angleToPercent(angle: number): number {
  return Math.round((angle / MAX_NEEDLE) * 100);
}

/** Describes a dial position in words, for the readout and for screen readers. */
export function describeAngle(angle: number, card: SpectrumCard): string {
  const percent = angleToPercent(angle);
  if (percent === 0) return 'Dead centre';
  const concept = percent < 0 ? card.left : card.right;
  return `${Math.abs(percent)}% towards ${concept || (percent < 0 ? 'the left' : 'the right')}`;
}
