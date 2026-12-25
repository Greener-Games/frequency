import { describe, expect, it } from 'vitest';
import {
  clampNeedle,
  describeAngle,
  isBetWon,
  MAX_TARGET,
  randomTarget,
  scoreGuess,
} from '@/services/scoring.service';

const card = { left: 'Cold', right: 'Hot' };

describe('scoreGuess', () => {
  it.each([
    [0, 4],
    [4.5, 4],
    [5, 3],
    [13.5, 3],
    [14, 2],
    [22.5, 2],
    [23, 0],
  ])('scores a gap of %s° as %s, on either side', (gap, points) => {
    expect(scoreGuess(10, 10 + gap)).toBe(points);
    expect(scoreGuess(10, 10 - gap)).toBe(points);
  });
});

describe('isBetWon', () => {
  it('pays when the side is right', () => {
    expect(isBetWon('left', -40, 0)).toBe(true);
    expect(isBetWon('right', 40, 0)).toBe(true);
  });
  it('does not pay for the wrong side, a bullseye or no bet', () => {
    expect(isBetWon('right', -40, 0)).toBe(false);
    expect(isBetWon('right', 3, 0)).toBe(false);
    expect(isBetWon(null, 40, 0)).toBe(false);
  });
});

describe('dial positions', () => {
  it('keeps the needle on the dial', () => {
    expect(clampNeedle(140)).toBe(90);
    expect(clampNeedle(-140)).toBe(-90);
    expect(clampNeedle(12.3)).toBe(12.5);
  });
  it('keeps targets in range', () => {
    expect(randomTarget(() => 0)).toBe(-MAX_TARGET);
    expect(randomTarget(() => 1)).toBe(MAX_TARGET);
  });
  it('describes positions in words', () => {
    expect(describeAngle(0, card)).toBe('Dead centre');
    expect(describeAngle(-45, card)).toBe('50% towards Cold');
    expect(describeAngle(90, card)).toBe('100% towards Hot');
  });
});
