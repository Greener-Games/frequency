import { beforeEach, describe, expect, it } from 'vitest';
import { nextTick } from 'vue';
import { createPinia, setActivePinia } from 'pinia';
import { CARD_PACKS, MAX_CONCEPT_LENGTH } from '@/data/packs';
import { useGameStore } from '@/stores/game.store';
import { useSettingsStore } from '@/stores/settings.store';

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
});

describe('settings store', () => {
  it('balances teams as players join and names blank entries', () => {
    const settings = useSettingsStore();
    ['Ada', 'Bo', '', 'Dee'].forEach((name) => expect(settings.addPlayer(name)).toBeNull());
    expect(settings.playersOn('a')).toHaveLength(2);
    expect(settings.playersOn('b')).toHaveLength(2);
    expect(settings.players[2].name).toBe('Player 3');
  });

  it('refuses duplicate names whatever the case', () => {
    const settings = useSettingsStore();
    settings.addPlayer('Ada');
    expect(settings.addPlayer(' ada ')).toContain('already playing');
  });

  it('explains what is missing before a game can start', () => {
    const settings = useSettingsStore();
    expect(settings.problem).toContain('two players');
    ['Ada', 'Bo', 'Cy'].forEach((name) => settings.addPlayer(name));
    expect(settings.problem).toContain('switch to co-op');
    settings.mode = 'coop';
    expect(settings.problem).toBeNull();
    settings.packIds = [];
    expect(settings.problem).toContain('card pack');
  });

  it('will not start with a team of one', () => {
    const settings = useSettingsStore();
    ['Ada', 'Bo', 'Cy', 'Dee'].forEach((name) => settings.addPlayer(name));
    expect(settings.problem).toBeNull();
    settings.switchTeam(settings.players[0].id);
    expect(settings.problem).toContain('needs at least two');
  });

  it('remembers choices between visits', async () => {
    const settings = useSettingsStore();
    settings.addPlayer('Ada');
    settings.targetScore = 15;
    await nextTick();
    setActivePinia(createPinia());
    const restored = useSettingsStore();
    expect(restored.players[0].name).toBe('Ada');
    expect(restored.targetScore).toBe(15);
  });
});

describe('game store', () => {
  it('saves the match so a refresh can pick it up', async () => {
    const settings = useSettingsStore();
    ['Ada', 'Bo', 'Cy', 'Dee'].forEach((name) => settings.addPlayer(name));
    const game = useGameStore();
    game.start(settings.buildConfig());
    game.openTarget();
    await nextTick();
    setActivePinia(createPinia());
    const restored = useGameStore();
    expect(restored.inProgress).toBe(true);
    expect(restored.match?.turn).toEqual(game.match?.turn);
  });

  it('starts clean when saved data is corrupt', () => {
    localStorage.setItem('frequency:match-v1', '{nope');
    expect(useGameStore().match).toBeNull();
  });
});

describe('card packs', () => {
  it('has no duplicate or oversized cards', () => {
    const cards = CARD_PACKS.flatMap((pack) => pack.cards);
    const keys = cards.map((card) => [card.left, card.right].sort().join('|').toLowerCase());
    expect(new Set(keys).size).toBe(cards.length);
    for (const card of cards) {
      expect(card.left.length).toBeLessThanOrEqual(MAX_CONCEPT_LENGTH);
      expect(card.right.length).toBeLessThanOrEqual(MAX_CONCEPT_LENGTH);
    }
  });
});
