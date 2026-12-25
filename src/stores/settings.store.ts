import { computed, ref, watch } from 'vue';
import { defineStore } from 'pinia';
import type { GameMode, MatchConfig, Player, SpectrumCard, TeamId, TeamRecord } from '@/types/game';
import { CARD_PACKS, PACK_IDS } from '@/data/packs';
import { isRecord, loadJson, saveJson } from '@/services/storage.service';
import { shuffle } from '@/utils/shuffle';

const STORAGE_KEY = 'settings';
const STORAGE_VERSION = 1;

export const TEAM_IDS: TeamId[] = ['a', 'b'];
export const TARGET_SCORES = [5, 10, 15];
export const ROUND_COUNTS = [5, 7, 10];
export const MAX_PLAYERS = 16;

interface SavedSettings {
  version: number;
  players: Player[];
  mode: GameMode;
  teamNames: TeamRecord<string>;
  targetScore: number;
  rounds: number;
  sideBet: boolean;
  psychicWritesCards: boolean;
  startingTeam: TeamId | 'random';
  packIds: string[];
  customCards: SpectrumCard[];
  soundOn: boolean;
}

function isSavedSettings(value: unknown): value is SavedSettings {
  return (
    isRecord(value) &&
    value.version === STORAGE_VERSION &&
    Array.isArray(value.players) &&
    Array.isArray(value.packIds) &&
    Array.isArray(value.customCards) &&
    isRecord(value.teamNames)
  );
}

/** Everything chosen on the setup screen. Saved so the next game night starts where this one left off. */
export const useSettingsStore = defineStore('settings', () => {
  const saved = loadJson(STORAGE_KEY, isSavedSettings);

  const players = ref<Player[]>(saved?.players ?? []);
  const mode = ref<GameMode>(saved?.mode ?? 'teams');
  const teamNames = ref<TeamRecord<string>>(saved?.teamNames ?? { a: 'Team AM', b: 'Team FM' });
  const targetScore = ref(saved?.targetScore ?? 10);
  const rounds = ref(saved?.rounds ?? 7);
  const sideBet = ref(saved?.sideBet ?? true);
  const psychicWritesCards = ref(saved?.psychicWritesCards ?? false);
  const startingTeam = ref<TeamId | 'random'>(saved?.startingTeam ?? 'random');
  const packIds = ref<string[]>(
    saved?.packIds.filter((id) => PACK_IDS.includes(id)) ??
      PACK_IDS.filter((id) => id !== 'surreal'),
  );
  const customCards = ref<SpectrumCard[]>(saved?.customCards ?? []);
  const soundOn = ref(saved?.soundOn ?? true);

  const deck = computed(() => [
    ...CARD_PACKS.filter((pack) => packIds.value.includes(pack.id)).flatMap((pack) => pack.cards),
    ...customCards.value,
  ]);

  /** Says what still needs fixing before a game can start, or null when it's ready. */
  const problem = computed<string | null>(() => {
    const count = players.value.length;
    if (count < 2) {
      const missing = 2 - count;
      return `Add ${missing === 2 ? 'at least two players' : 'one more player'} to start.`;
    }
    if (mode.value === 'teams') {
      if (count < 4) {
        const missing = 4 - count;
        return `Teams needs two players a side. Add ${missing} more, or switch to co-op.`;
      }
      const short = TEAM_IDS.find((id) => playersOn(id).length < 2);
      if (short) {
        return `${teamLabel(short)} needs at least two players: one to give clues, one to guess.`;
      }
    }
    if (!psychicWritesCards.value && deck.value.length === 0) {
      return 'Pick at least one card pack, or add your own cards.';
    }
    return null;
  });

  /** Lists the players on one team. */
  function playersOn(team: TeamId): Player[] {
    return players.value.filter((player) => player.team === team);
  }

  /** Falls back to a default, so an emptied name field never leaves a nameless team. */
  function teamLabel(team: TeamId): string {
    return teamNames.value[team].trim() || (team === 'a' ? 'Team AM' : 'Team FM');
  }

  /** The name a player gets if the field is left blank. */
  const nextDefaultName = computed(() => {
    let number = players.value.length + 1;
    while (hasPlayer(`Player ${number}`)) number += 1;
    return `Player ${number}`;
  });

  function hasPlayer(name: string): boolean {
    return players.value.some((player) => player.name.toLowerCase() === name.toLowerCase());
  }

  /** Adds a player to the smaller team. Returns an error message, or null on success. */
  function addPlayer(rawName: string): string | null {
    const name = rawName.trim() || nextDefaultName.value;
    if (players.value.length >= MAX_PLAYERS) return `That's the limit of ${MAX_PLAYERS} players.`;
    if (hasPlayer(name)) return `${name} is already playing. Try a nickname.`;
    const team = playersOn('a').length <= playersOn('b').length ? 'a' : 'b';
    const id = `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    players.value.push({ id, name, team });
    return null;
  }

  /** Removes a player from the roster. */
  function removePlayer(id: string): void {
    players.value = players.value.filter((player) => player.id !== id);
  }

  /** Moves a player across to the other team. */
  function switchTeam(id: string): void {
    const player = players.value.find((candidate) => candidate.id === id);
    if (player) player.team = player.team === 'a' ? 'b' : 'a';
  }

  /** Deals everyone into two even teams at random. */
  function shuffleTeams(): void {
    players.value = shuffle(players.value).map((player, index) => ({
      ...player,
      team: index % 2 === 0 ? 'a' : 'b',
    }));
  }

  /** Adds one of the group's own cards. Returns an error message, or null on success. */
  function addCustomCard(left: string, right: string): string | null {
    const card = { left: left.trim(), right: right.trim() };
    if (!card.left || !card.right) return 'Fill in both ends of the card.';
    customCards.value.push(card);
    return null;
  }

  /** Removes one of the group's own cards. */
  function removeCustomCard(index: number): void {
    customCards.value.splice(index, 1);
  }

  /** Freezes the current choices into the config for one match. */
  function buildConfig(): MatchConfig {
    const coin: TeamId = Math.random() < 0.5 ? 'a' : 'b';
    return {
      mode: mode.value,
      players: players.value.map((player) => ({ ...player })),
      teamNames: { a: teamLabel('a'), b: teamLabel('b') },
      targetScore: targetScore.value,
      rounds: rounds.value,
      sideBet: sideBet.value,
      psychicWritesCards: psychicWritesCards.value,
      startingTeam: startingTeam.value === 'random' ? coin : startingTeam.value,
      deck: shuffle(deck.value),
    };
  }

  const snapshot = computed<SavedSettings>(() => ({
    version: STORAGE_VERSION,
    players: players.value,
    mode: mode.value,
    teamNames: teamNames.value,
    targetScore: targetScore.value,
    rounds: rounds.value,
    sideBet: sideBet.value,
    psychicWritesCards: psychicWritesCards.value,
    startingTeam: startingTeam.value,
    packIds: packIds.value,
    customCards: customCards.value,
    soundOn: soundOn.value,
  }));
  watch(snapshot, (value) => saveJson(STORAGE_KEY, value), { deep: true });

  return {
    players,
    mode,
    teamNames,
    targetScore,
    rounds,
    sideBet,
    psychicWritesCards,
    startingTeam,
    packIds,
    customCards,
    soundOn,
    deck,
    problem,
    nextDefaultName,
    playersOn,
    teamLabel,
    addPlayer,
    removePlayer,
    switchTeam,
    shuffleTeams,
    addCustomCard,
    removeCustomCard,
    buildConfig,
  };
});
