<template>
  <div v-if="match" class="page play">
    <ScoreStrip :match="match" :hold-latest="isReveal && !resultShown" />

    <HandoverPanel
      v-if="match.phase === 'handover'"
      :key="match.history.length"
      :psychic="psychic"
      :team-name="isTeams ? teamName : null"
      :note="handoverNote"
      @ready="game.openTarget"
    />

    <div v-else class="table">
      <div class="words">
        <h1 ref="heading" tabindex="-1" class="phase-title">{{ title }}</h1>
        <p v-if="detail" class="mt-1.5 text-lg leading-snug">{{ detail }}</p>
        <p v-if="showsClue" class="clue">
          <span class="sr-only">Clue: </span>
          {{ match.turn.clue ? `“${match.turn.clue}”` : `${psychic} said it out loud` }}
        </p>
      </div>

      <div class="dial-area">
        <FrequencyDial
          v-model:needle="needle"
          :card="shownCard"
          :target="targetVisible ? match.turn.target : null"
          :open="targetVisible"
          :show-needle="match.phase !== 'clue'"
          :interactive="match.phase === 'guess'"
          :bet="match.phase === 'bet' ? bet : null"
        />
        <p v-if="match.phase === 'clue'" class="sr-only">
          The target is {{ describeAngle(match.turn.target, shownCard) }}.
        </p>
      </div>

      <div class="controls">
        <ClueForm
          v-if="match.phase === 'clue'"
          v-model:card="draftCard"
          :swaps-left="match.turn.swapsLeft"
          :writes-card="match.config.psychicWritesCards"
          @swap="swap"
          @submit="game.giveClue"
        />
        <GuessControls
          v-else-if="match.phase === 'guess'"
          v-model:needle="needle"
          :card="match.turn.card"
          @lock="game.lockGuess(needle)"
        />
        <BetControls v-else-if="match.phase === 'bet'" v-model:bet="bet" @submit="game.placeBet" />
        <button
          v-else-if="resultShown"
          type="button"
          class="key-primary w-full"
          @click="game.advance"
        >
          {{ nextLabel }}
        </button>
      </div>
    </div>

    <div class="mt-6 text-center">
      <TurnLog v-if="!isReveal || resultShown" :match="match" />
      <button type="button" class="quiet mt-2" @click="confirmingEnd = true">End this game</button>
    </div>

    <BaseDialog v-model="confirmingEnd" title="End this game?">
      <p class="mt-2">The scores so far will be lost. Your players and settings are kept.</p>
      <div class="mt-5 flex flex-wrap gap-3">
        <button type="button" class="key-primary" @click="confirmingEnd = false">
          Keep playing
        </button>
        <button type="button" class="quiet decoration-current" @click="endGame">End game</button>
      </div>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { useRouter } from 'vue-router';
  import BaseDialog from '@/components/base/BaseDialog.vue';
  import FrequencyDial from '@/components/dial/FrequencyDial.vue';
  import BetControls from '@/components/play/BetControls.vue';
  import ClueForm from '@/components/play/ClueForm.vue';
  import GuessControls from '@/components/play/GuessControls.vue';
  import HandoverPanel from '@/components/play/HandoverPanel.vue';
  import ScoreStrip from '@/components/play/ScoreStrip.vue';
  import TurnLog from '@/components/play/TurnLog.vue';
  import { usePhaseCopy } from '@/composables/usePhaseCopy';
  import { useTurnFlow } from '@/composables/useTurnFlow';
  import { useWakeLock } from '@/composables/useWakeLock';
  import { describeAngle } from '@/services/scoring.service';

  const router = useRouter();
  const confirmingEnd = ref(false);

  const {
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
  } = useTurnFlow();

  const { psychic, teamName, isTeams, title, detail, handoverNote, nextLabel } = usePhaseCopy(
    match,
    resultShown,
  );

  const showsClue = computed(() => match.value !== null && match.value.phase !== 'clue');

  useWakeLock();

  async function endGame(): Promise<void> {
    confirmingEnd.value = false;
    await router.push({ name: 'home' });
    game.end();
  }
</script>

<style scoped>
  .play {
    display: flex;
    flex-direction: column;
    max-width: 60rem;
  }

  .table {
    display: grid;
    gap: 1rem;
    width: 100%;
    max-width: 40rem;
    margin-block-start: 1rem;
    margin-inline: auto;
  }

  .phase-title {
    font-size: clamp(1.7rem, 7vw, 2.75rem);
  }

  .clue {
    margin-block-start: 0.75rem;
    font-family: var(--font-display);
    font-size: clamp(1.6rem, 7vw, 2.4rem);
    line-height: 1.1;
    color: var(--color-sun);
    text-wrap: balance;
  }

  /* Phones on their side: dial on one half, words and controls on the other. */
  @media (orientation: landscape) and (height <= 540px) and (width >= 36rem) {
    .table {
      grid-template: 'dial words' auto 'dial controls' 1fr / 1.15fr 1fr;
      gap: 0.75rem 1.5rem;
      max-width: none;
    }

    .words {
      grid-area: words;
    }

    .dial-area {
      grid-area: dial;
    }

    .controls {
      grid-area: controls;
    }

    .phase-title,
    .clue {
      font-size: 1.6rem;
    }
  }
</style>
