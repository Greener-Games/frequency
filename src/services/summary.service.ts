import type { Match, TeamId, TurnResult } from '@/types/game';
import { playerName } from '@/services/match.service';

export interface Award {
  id: 'psychic' | 'closest' | 'wildest';
  title: string;
  who: string;
  detail: string;
}

/** Returns the winning team, or null in co-op or while scores are level. */
export function winningTeam(match: Match): TeamId | null {
  const { a, b } = match.scores;
  if (match.config.mode === 'coop' || a === b) return null;
  return a > b ? 'a' : 'b';
}

/** Rates a co-op game by points per turn, so different lengths compare fairly. */
export function coopRating(score: number, turns: number): { title: string; detail: string } {
  const average = turns === 0 ? 0 : score / turns;
  if (average >= 3.25) return { title: 'Same brain', detail: 'Frankly, a bit unsettling.' };
  if (average >= 2.25) return { title: 'Coming in clear', detail: 'You really get each other.' };
  if (average >= 1.25) return { title: 'Some static', detail: 'The odd clue got lost on the way.' };
  return { title: 'Different stations', detail: 'At least you were all broadcasting.' };
}

function gap(result: TurnResult): number {
  return Math.abs(result.target - result.needle);
}

function clueText(result: TurnResult): string {
  const spectrum = `${result.card.left} to ${result.card.right}`;
  return result.clue ? `“${result.clue}”, on ${spectrum}` : `A spoken clue, on ${spectrum}`;
}

/** Picks out the moments people will want to argue about afterwards. */
export function buildAwards(match: Match): Award[] {
  const { history, config } = match;
  if (history.length < 2) return [];

  const totals = new Map<string, { points: number; turns: number }>();
  for (const result of history) {
    const total = totals.get(result.psychicId) ?? { points: 0, turns: 0 };
    total.points += result.points;
    total.turns += 1;
    totals.set(result.psychicId, total);
  }

  let bestId = '';
  let bestAverage = 0;
  for (const [id, total] of totals) {
    const average = total.points / total.turns;
    if (average > bestAverage) {
      bestId = id;
      bestAverage = average;
    }
  }

  const awards: Award[] = [];
  if (bestId) {
    const rounded = Math.round(bestAverage * 10) / 10;
    awards.push({
      id: 'psychic',
      title: 'Best psychic',
      who: playerName(config, bestId),
      detail: `${rounded} points per clue on average`,
    });
  }

  const byGap = [...history].sort((first, second) => gap(first) - gap(second));
  const closest = byGap[0];
  const wildest = byGap[byGap.length - 1];

  if (closest.points > 0) {
    awards.push({
      id: 'closest',
      title: 'Closest guess',
      who: `${playerName(config, closest.psychicId)}’s clue`,
      detail: clueText(closest),
    });
  }
  if (wildest.points === 0) {
    awards.push({
      id: 'wildest',
      title: 'Furthest off',
      who: `${playerName(config, wildest.psychicId)}’s clue`,
      detail: clueText(wildest),
    });
  }
  return awards;
}
