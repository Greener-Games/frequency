import type { Match, MatchConfig, Player, Side, SpectrumCard, TeamId, Turn } from '@/types/game';
import { clampNeedle, isBetWon, randomTarget, scoreGuess } from '@/services/scoring.service';
import { shuffle } from '@/utils/shuffle';

type Random = () => number;

const BLANK_CARD: SpectrumCard = { left: '', right: '' };

/** Returns the other team. */
export function otherTeam(team: TeamId): TeamId {
  return team === 'a' ? 'b' : 'a';
}

/** Lists who plays for a team. In co-op everyone is on the same side. */
export function teamPlayers(config: MatchConfig, team: TeamId): Player[] {
  if (config.mode === 'coop') return config.players;
  return config.players.filter((player) => player.team === team);
}

/** Looks a player up by id, so history survives without copying names around. */
export function playerName(config: MatchConfig, id: string): string {
  return config.players.find((player) => player.id === id)?.name ?? 'Someone';
}

interface Draw {
  card: SpectrumCard;
  deck: SpectrumCard[];
  deckIndex: number;
}

function drawCard(deck: SpectrumCard[], deckIndex: number, random: Random): Draw {
  if (deckIndex < deck.length) {
    return { card: deck[deckIndex], deck, deckIndex: deckIndex + 1 };
  }
  const reshuffled = shuffle(deck, random);
  return { card: reshuffled[0] ?? BLANK_CARD, deck: reshuffled, deckIndex: 1 };
}

function dealTurn(match: Omit<Match, 'turn'>, team: TeamId, random: Random): Match {
  const players = teamPlayers(match.config, team);
  const psychic = players[match.psychicIndex[team] % players.length];
  const draw = match.config.psychicWritesCards
    ? { card: BLANK_CARD, deck: match.config.deck, deckIndex: match.deckIndex }
    : drawCard(match.config.deck, match.deckIndex, random);

  const turn: Turn = {
    team,
    psychicId: psychic.id,
    card: draw.card,
    target: randomTarget(random),
    needle: 0,
    clue: '',
    bet: null,
    swapsLeft: match.config.psychicWritesCards ? 0 : 1,
  };

  return {
    ...match,
    config: { ...match.config, deck: draw.deck },
    deckIndex: draw.deckIndex,
    psychicIndex: { ...match.psychicIndex, [team]: match.psychicIndex[team] + 1 },
    phase: 'handover',
    turn,
  };
}

/** Starts a match and deals the first turn. */
export function createMatch(config: MatchConfig, random: Random = Math.random): Match {
  const team = config.mode === 'coop' ? 'a' : config.startingTeam;
  return dealTurn(
    {
      config,
      phase: 'handover',
      scores: { a: 0, b: 0 },
      psychicIndex: { a: 0, b: 0 },
      deckIndex: 0,
      history: [],
      tieBreakTurns: null,
    },
    team,
    random,
  );
}

/** Starts a fresh match with the same people, using unseen cards first and swapping who begins. */
export function rematch(match: Match, random: Random = Math.random): Match {
  const { deck, startingTeam } = match.config;
  const unseen = deck.slice(match.deckIndex);
  const seen = shuffle(deck.slice(0, match.deckIndex), random);
  return createMatch(
    { ...match.config, deck: [...unseen, ...seen], startingTeam: otherTeam(startingTeam) },
    random,
  );
}

/** Shows the target to the psychic. */
export function openTarget(match: Match): Match {
  return match.phase === 'handover' ? { ...match, phase: 'clue' } : match;
}

/** Hides the target again if the clue phase was interrupted, e.g. by a page refresh. */
export function secureTarget(match: Match): Match {
  return match.phase === 'clue' ? { ...match, phase: 'handover' } : match;
}

/** Deals another card. The target stays put, so swapping can't be used to fish for an easy one. */
export function swapCard(match: Match, random: Random = Math.random): Match {
  if (match.phase !== 'clue' || match.turn.swapsLeft === 0) return match;
  const draw = drawCard(match.config.deck, match.deckIndex, random);
  return {
    ...match,
    config: { ...match.config, deck: draw.deck },
    deckIndex: draw.deckIndex,
    turn: { ...match.turn, card: draw.card, swapsLeft: match.turn.swapsLeft - 1 },
  };
}

/** Records the clue, hides the target and hands over to the guessers. */
export function giveClue(match: Match, clue: string, card?: SpectrumCard): Match {
  if (match.phase !== 'clue') return match;
  return {
    ...match,
    phase: 'guess',
    turn: { ...match.turn, clue: clue.trim(), card: card ?? match.turn.card },
  };
}

function reveal(match: Match, turn: Turn): Match {
  const points = scoreGuess(turn.target, turn.needle);
  const betWon = isBetWon(turn.bet, turn.target, turn.needle);
  const opponents = otherTeam(turn.team);
  const scores = { ...match.scores };
  scores[turn.team] += points;
  if (betWon) scores[opponents] += 1;

  // Catch-up rule: a bullseye that still leaves you behind earns another go.
  const bonusTurn =
    match.config.mode === 'teams' &&
    match.tieBreakTurns === null &&
    points === 4 &&
    scores[turn.team] < scores[opponents] &&
    scores[opponents] < match.config.targetScore;

  return {
    ...match,
    phase: 'reveal',
    scores,
    turn,
    history: [
      ...match.history,
      {
        number: match.history.length + 1,
        team: turn.team,
        psychicId: turn.psychicId,
        card: turn.card,
        clue: turn.clue,
        target: turn.target,
        needle: turn.needle,
        points,
        bet: turn.bet,
        betWon,
        bonusTurn,
      },
    ],
  };
}

/** Locks the needle, then moves to the side bet or straight to the reveal. */
export function lockGuess(match: Match, needle: number): Match {
  if (match.phase !== 'guess') return match;
  const turn = { ...match.turn, needle: clampNeedle(needle) };
  if (match.config.mode === 'teams' && match.config.sideBet) {
    return { ...match, phase: 'bet', turn };
  }
  return reveal(match, turn);
}

/** Records the other team's side bet and reveals the target. */
export function placeBet(match: Match, bet: Side): Match {
  if (match.phase !== 'bet') return match;
  return reveal(match, { ...match.turn, bet });
}

/** Works out whether the game ends here or needs tie-break turns. */
export function resolveEnding(match: Match): Pick<Match, 'tieBreakTurns'> & { finished: boolean } {
  const { config, scores, history } = match;
  if (config.mode === 'coop') {
    return { finished: history.length >= config.rounds, tieBreakTurns: null };
  }

  const tied = scores.a === scores.b;
  if (match.tieBreakTurns !== null) {
    const turnsLeft = match.tieBreakTurns - 1;
    if (turnsLeft > 0) return { finished: false, tieBreakTurns: turnsLeft };
    return { finished: !tied, tieBreakTurns: tied ? 2 : null };
  }

  const reachedTarget = Math.max(scores.a, scores.b) >= config.targetScore;
  if (!reachedTarget) return { finished: false, tieBreakTurns: null };
  return { finished: !tied, tieBreakTurns: tied ? 2 : null };
}

/** Moves on from the reveal: next turn, bonus turn, tie-break or the end. */
export function advance(match: Match, random: Random = Math.random): Match {
  if (match.phase !== 'reveal') return match;
  const { finished, tieBreakTurns } = resolveEnding(match);
  if (finished) return { ...match, phase: 'finished', tieBreakTurns };

  const last = match.history[match.history.length - 1];
  const staysOn = match.config.mode === 'coop' || last.bonusTurn;
  const team = staysOn ? match.turn.team : otherTeam(match.turn.team);
  return dealTurn({ ...match, tieBreakTurns }, team, random);
}
