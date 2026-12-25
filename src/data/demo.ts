import type { SpectrumCard } from '@/types/game';

interface DemoRound {
  card: SpectrumCard;
  clue: string;
  /** Finishes "How … is that?", to nudge people towards thinking in degrees. */
  question: string;
  target: number;
  reason: string;
}

/** Home screen rounds. They start obvious and get more debatable, which is how the game clicks. */
export const DEMO_ROUNDS: DemoRound[] = [
  {
    card: { left: 'Cold', right: 'Hot' },
    clue: 'Ice cream',
    question: 'cold',
    target: -63,
    reason: 'Sam’s target was very cold, but not quite as cold as it gets.',
  },
  {
    card: { left: 'Slow', right: 'Fast' },
    clue: 'A bicycle',
    question: 'fast',
    target: -18,
    reason:
      'Sam’s target was a bit slower than the middle. Quicker than walking, slower than a car.',
  },
  {
    card: { left: 'Quiet', right: 'Loud' },
    clue: 'A vacuum cleaner',
    question: 'loud',
    target: 36,
    reason: 'Sam’s target was fairly loud. You’d have to raise your voice, but it’s no jet engine.',
  },
  {
    card: { left: 'Harmless', right: 'Deadly' },
    clue: 'A wasp',
    question: 'deadly',
    target: -27,
    reason: 'Sam’s target was on the harmless side. Disagree? That argument is the game.',
  },
];
