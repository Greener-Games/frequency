import { describe, expect, it } from 'vitest';
import type { Match, MatchConfig, TeamId } from '@/types/game';
import {
  advance,
  createMatch,
  giveClue,
  lockGuess,
  openTarget,
  placeBet,
  rematch,
  secureTarget,
  swapCard,
} from '@/services/match.service';
import { buildAwards, coopRating, winningTeam } from '@/services/summary.service';

function player(id: string, team: TeamId) {
  return { id, name: id.toUpperCase(), team };
}

function config(overrides: Partial<MatchConfig> = {}): MatchConfig {
  return {
    mode: 'teams',
    players: [player('a1', 'a'), player('b1', 'b'), player('a2', 'a'), player('b2', 'b')],
    teamNames: { a: 'AM', b: 'FM' },
    targetScore: 10,
    rounds: 3,
    sideBet: true,
    psychicWritesCards: false,
    startingTeam: 'a',
    deck: [1, 2, 3, 4].map((n) => ({ left: `L${n}`, right: `R${n}` })),
    ...overrides,
  };
}

/** Plays one turn with the needle a set distance to the right of the target. */
function playTurn(match: Match, gap: number, bet: 'left' | 'right' = 'right'): Match {
  const fixed = { ...match, turn: { ...match.turn, target: 0 } };
  const guessed = lockGuess(giveClue(openTarget(fixed), 'clue'), gap);
  return guessed.phase === 'bet' ? placeBet(guessed, bet) : guessed;
}

describe('a turn', () => {
  it('walks through every phase in order', () => {
    let match = createMatch(config());
    expect(match.phase).toBe('handover');
    match = openTarget(match);
    expect(match.phase).toBe('clue');
    match = giveClue(match, '  tea ');
    expect(match.phase).toBe('guess');
    expect(match.turn.clue).toBe('tea');
    match = lockGuess(match, 10);
    expect(match.phase).toBe('bet');
    match = placeBet(match, 'left');
    expect(match.phase).toBe('reveal');
    expect(advance(match).phase).toBe('handover');
  });

  it('ignores steps taken out of order', () => {
    const match = createMatch(config());
    expect(lockGuess(match, 10)).toBe(match);
    expect(placeBet(match, 'left')).toBe(match);
    expect(advance(match)).toBe(match);
  });

  it('skips the bet when it is off', () => {
    const match = giveClue(openTarget(createMatch(config({ sideBet: false }))), '');
    expect(lockGuess(match, 0).phase).toBe('reveal');
  });

  it('hides the target again if the clue phase is interrupted', () => {
    const match = openTarget(createMatch(config()));
    const secured = secureTarget(match);
    expect(secured.phase).toBe('handover');
    expect(secured.turn).toBe(match.turn);
  });

  it('swaps the card once without moving the target', () => {
    const match = openTarget(createMatch(config()));
    const swapped = swapCard(match);
    expect(swapped.turn.card).not.toEqual(match.turn.card);
    expect(swapped.turn.target).toBe(match.turn.target);
    expect(swapCard(swapped)).toBe(swapped);
  });
});

describe('teams', () => {
  it('scores the guess and the bet, then changes team and psychic', () => {
    let match = playTurn(createMatch(config()), 10, 'left');
    expect(match.scores).toEqual({ a: 3, b: 1 });
    match = advance(match);
    expect(match.turn).toMatchObject({ team: 'b', psychicId: 'b1' });
    match = advance(playTurn(match, 80));
    expect(match.turn).toMatchObject({ team: 'a', psychicId: 'a2' });
  });

  it('gives a bonus turn for a bullseye that still leaves you behind', () => {
    const behind = { ...createMatch(config()), scores: { a: 0, b: 6 } };
    const match = playTurn(behind, 0);
    expect(match.history[0].bonusTurn).toBe(true);
    expect(advance(match).turn.team).toBe('a');
  });

  it('gives no bonus turn once level', () => {
    const behind = { ...createMatch(config()), scores: { a: 0, b: 4 } };
    expect(advance(playTurn(behind, 0)).turn.team).toBe('b');
  });

  it('ends when a team reaches the target', () => {
    const close = { ...createMatch(config()), scores: { a: 8, b: 2 } };
    const match = advance(playTurn(close, 14));
    expect(match.phase).toBe('finished');
    expect(winningTeam(match)).toBe('a');
  });

  it('plays one more turn each when tied at the target, and repeats if still tied', () => {
    let match: Match = { ...createMatch(config()), scores: { a: 7, b: 9 } };
    match = advance(playTurn(match, 10, 'left'));
    expect(match.scores).toEqual({ a: 10, b: 10 });
    expect(match.tieBreakTurns).toBe(2);
    match = advance(playTurn(match, 0));
    expect(match.phase).toBe('handover');
    match = advance(playTurn(match, 0));
    expect(match.tieBreakTurns).toBe(2);
    match = advance(playTurn(match, 0));
    match = advance(playTurn(match, 80));
    expect(match.phase).toBe('finished');
    expect(winningTeam(match)).toBe('b');
  });
});

describe('co-op', () => {
  it('rotates everyone through psychic and ends after the set number of turns', () => {
    let match = createMatch(config({ mode: 'coop' }));
    const psychics: string[] = [];
    while (match.phase !== 'finished') {
      psychics.push(match.turn.psychicId);
      match = advance(playTurn(match, 0));
    }
    expect(psychics).toEqual(['a1', 'b1', 'a2']);
    expect(match.scores.a).toBe(12);
    expect(coopRating(12, 3).title).toBe('Same brain');
  });
});

describe('cards', () => {
  it('reshuffles when the deck runs out', () => {
    let match = createMatch(config({ mode: 'coop', rounds: 9 }));
    while (match.phase !== 'finished') {
      expect(match.turn.card.left).not.toBe('');
      match = advance(playTurn(match, 0));
    }
    expect(match.history).toHaveLength(9);
  });

  it('starts a rematch with unseen cards and the other team', () => {
    const match = playTurn(createMatch(config()), 0);
    const next = rematch(match);
    expect(next.turn.card.left).toBe('L2');
    expect(next.turn.team).toBe('b');
    expect(next.scores).toEqual({ a: 0, b: 0 });
  });

  it('lets the psychic write the card', () => {
    const match = openTarget(createMatch(config({ psychicWritesCards: true, deck: [] })));
    expect(match.turn.swapsLeft).toBe(0);
    const card = { left: 'Bouba', right: 'Kiki' };
    expect(giveClue(match, '', card).turn.card).toEqual(card);
  });
});

describe('awards', () => {
  it('names the best psychic, closest guess and furthest miss', () => {
    let match = advance(playTurn(createMatch(config()), 0));
    match = playTurn(match, 80);
    const awards = buildAwards(match);
    expect(awards.map((award) => award.id)).toEqual(['psychic', 'closest', 'wildest']);
    expect(awards[0].who).toBe('A1');
    expect(awards[2].who).toContain('B1');
  });
});
