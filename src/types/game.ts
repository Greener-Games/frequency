export type TeamId = 'a' | 'b';
export type GameMode = 'teams' | 'coop';
export type Side = 'left' | 'right';
export type Points = 0 | 2 | 3 | 4;

/** `handover` hides everything while the device changes hands. */
export type Phase = 'handover' | 'clue' | 'guess' | 'bet' | 'reveal' | 'finished';

export interface SpectrumCard {
  left: string;
  right: string;
}

export interface Player {
  id: string;
  name: string;
  team: TeamId;
}

export type TeamRecord<T> = Record<TeamId, T>;

export interface MatchConfig {
  mode: GameMode;
  players: Player[];
  teamNames: TeamRecord<string>;
  /** Teams mode: first to this score wins. */
  targetScore: number;
  /** Co-op mode: number of turns in the game. */
  rounds: number;
  sideBet: boolean;
  psychicWritesCards: boolean;
  startingTeam: TeamId;
  deck: SpectrumCard[];
}

export interface Turn {
  team: TeamId;
  psychicId: string;
  card: SpectrumCard;
  /** Degrees from vertical: negative is left, positive is right. */
  target: number;
  needle: number;
  clue: string;
  bet: Side | null;
  swapsLeft: number;
}

export interface TurnResult {
  number: number;
  team: TeamId;
  psychicId: string;
  card: SpectrumCard;
  clue: string;
  target: number;
  needle: number;
  points: Points;
  bet: Side | null;
  betWon: boolean;
  bonusTurn: boolean;
}

export interface Match {
  config: MatchConfig;
  phase: Phase;
  /** Co-op scores live under team `a`, so both modes share one scoring path. */
  scores: TeamRecord<number>;
  psychicIndex: TeamRecord<number>;
  deckIndex: number;
  turn: Turn;
  history: TurnResult[];
  /** Turns left in the current tie-break, or null when not in one. */
  tieBreakTurns: number | null;
}
