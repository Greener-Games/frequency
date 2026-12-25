import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { useRouter } from 'vue-router';
import { useConfetti } from '@/composables/useConfetti';
import { prefersReducedMotion } from '@/composables/useReducedMotion';
import { useScreenHeading } from '@/composables/useScreenHeading';
import { useSound } from '@/composables/useSound';
import { useGameStore } from '@/stores/game.store';
import type { Phase, Side, SpectrumCard } from '@/types/game';

/** Matches the shutter transition in FrequencyDial, plus a beat of suspense. */
const REVEAL_DELAY_MS = 950;

/** Runs the play screen: which phase is showing, when the result lands, and the effects around it. */
export function useTurnFlow() {
  const game = useGameStore();
  const { match } = storeToRefs(game);
  const router = useRouter();
  const sound = useSound();
  const { burst } = useConfetti();
  const { heading, focusHeading } = useScreenHeading();

  const needle = ref(match.value?.turn.needle ?? 0);
  const bet = ref<Side | null>(null);
  const draftCard = ref<SpectrumCard>({ left: '', right: '' });
  const resultShown = ref(match.value?.phase === 'reveal');
  let revealTimer = 0;

  const phase = computed(() => match.value?.phase ?? null);
  const isReveal = computed(() => phase.value === 'reveal');
  const targetVisible = computed(() => phase.value === 'clue' || isReveal.value);

  const shownCard = computed<SpectrumCard>(() => {
    const current = match.value;
    if (!current) return draftCard.value;
    const isDrafting = current.phase === 'clue' && current.config.psychicWritesCards;
    return isDrafting ? draftCard.value : current.turn.card;
  });

  function showResult(): void {
    const results = match.value?.history ?? [];
    const latest = results[results.length - 1];
    if (!latest) return;
    resultShown.value = true;
    sound.fanfare(latest.points);
    if (latest.points === 4) {
      burst();
      navigator.vibrate?.([60, 40, 120]);
    }
    void focusHeading();
  }

  function startReveal(): void {
    sound.shutter();
    void focusHeading();
    revealTimer = window.setTimeout(showResult, prefersReducedMotion() ? 0 : REVEAL_DELAY_MS);
  }

  function resetTurn(): void {
    needle.value = 0;
    bet.value = null;
    draftCard.value = { left: '', right: '' };
    resultShown.value = false;
    window.scrollTo({ top: 0 });
  }

  function onPhaseChange(next: Phase | null): void {
    window.clearTimeout(revealTimer);
    if (next === 'finished') {
      void router.replace({ name: 'results' });
    } else if (next === 'handover') {
      resetTurn();
    } else if (next === 'reveal') {
      startReveal();
    } else if (next !== null) {
      if (next !== 'bet') sound.shutter();
      window.scrollTo({ top: 0 });
      void focusHeading();
    }
  }

  function swap(): void {
    game.swapCard();
    sound.tick(580);
    void focusHeading();
  }

  watch(phase, onPhaseChange);
  onMounted(() => game.secureTarget());
  onBeforeUnmount(() => window.clearTimeout(revealTimer));

  return {
    game,
    match,
    heading,
    needle,
    bet,
    draftCard,
    shownCard,
    targetVisible,
    isReveal,
    resultShown,
    swap,
  };
}
