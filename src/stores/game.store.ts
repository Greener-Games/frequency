import { computed, ref, shallowRef, watch } from 'vue';
import { defineStore } from 'pinia';
import type { Match, MatchConfig, Side, SpectrumCard } from '@/types/game';
import * as rules from '@/services/match.service';
import { isRecord, loadJson, removeSaved, saveJson } from '@/services/storage.service';

const MATCH_KEY = 'match-v1';
const BEST_KEY = 'coop-best-v1';

function isMatch(value: unknown): value is Match {
  return (
    isRecord(value) &&
    isRecord(value.config) &&
    isRecord(value.turn) &&
    isRecord(value.scores) &&
    Array.isArray(value.history) &&
    typeof value.phase === 'string'
  );
}

function isBestScores(value: unknown): value is Record<string, number> {
  return isRecord(value) && Object.values(value).every((score) => typeof score === 'number');
}

/** The match in progress. Rules live in match.service; this holds state and saves it after each step. */
export const useGameStore = defineStore('game', () => {
  const match = shallowRef<Match | null>(loadJson(MATCH_KEY, isMatch));
  const bestScores = ref<Record<string, number>>(loadJson(BEST_KEY, isBestScores) ?? {});
  const beatBest = ref(false);

  const inProgress = computed(() => match.value !== null && match.value.phase !== 'finished');
  const isFinished = computed(() => match.value?.phase === 'finished');

  watch(match, (value) => {
    if (value) saveJson(MATCH_KEY, value);
    else removeSaved(MATCH_KEY);
  });

  function update(step: (current: Match) => Match): void {
    if (match.value) match.value = step(match.value);
  }

  /** Starts a new match. */
  function start(config: MatchConfig): void {
    beatBest.value = false;
    match.value = rules.createMatch(config);
  }

  /** Plays again with the same people. */
  function playAgain(): void {
    beatBest.value = false;
    update((current) => rules.rematch(current));
  }

  /** Shows the target to the psychic. */
  function openTarget(): void {
    update(rules.openTarget);
  }

  /** Hides the target again after a refresh or a trip to another screen. */
  function secureTarget(): void {
    update(rules.secureTarget);
  }

  /** Swaps the spectrum card. */
  function swapCard(): void {
    update((current) => rules.swapCard(current));
  }

  /** Records the clue and hides the target. */
  function giveClue(clue: string, card?: SpectrumCard): void {
    update((current) => rules.giveClue(current, clue, card));
  }

  /** Locks the needle in place. */
  function lockGuess(needle: number): void {
    update((current) => rules.lockGuess(current, needle));
  }

  /** Records the side bet. */
  function placeBet(bet: Side): void {
    update((current) => rules.placeBet(current, bet));
  }

  /** Moves on after a reveal, saving a co-op best score if the game just ended. */
  function advance(): void {
    update((current) => rules.advance(current));
    const current = match.value;
    if (current?.phase !== 'finished' || current.config.mode !== 'coop') return;
    const key = String(current.config.rounds);
    const previous = bestScores.value[key] ?? 0;
    if (current.scores.a > previous) {
      beatBest.value = previous > 0;
      bestScores.value = { ...bestScores.value, [key]: current.scores.a };
      saveJson(BEST_KEY, bestScores.value);
    }
  }

  /** Abandons the match. */
  function end(): void {
    match.value = null;
  }

  return {
    match,
    bestScores,
    beatBest,
    inProgress,
    isFinished,
    start,
    playAgain,
    openTarget,
    secureTarget,
    swapCard,
    giveClue,
    lockGuess,
    placeBet,
    advance,
    end,
  };
});
