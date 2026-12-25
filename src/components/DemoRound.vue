<template>
  <section aria-labelledby="demo-title">
    <h2 id="demo-title">Have a go</h2>
    <p class="mt-2 text-lg leading-snug">
      Sam can see a hidden target somewhere between
      <strong>{{ round.card.left }}</strong> and <strong>{{ round.card.right }}</strong
      >. To help you find it, Sam says:
    </p>
    <p class="clue">“{{ round.clue }}”</p>

    <FrequencyDial
      v-model:needle="needle"
      :card="round.card"
      :target="revealed ? round.target : null"
      :open="revealed"
      show-needle
      :interactive="!revealed"
    />

    <div class="outcome" aria-live="polite">
      <template v-if="revealed">
        <p class="font-display text-2xl">{{ RESULTS[points] }}</p>
        <p class="mt-1 leading-snug">{{ round.reason }}</p>
      </template>
      <p v-else class="leading-snug">
        How {{ round.question }} is that? Drag the needle to where you think Sam means.
      </p>
    </div>

    <button type="button" class="key-plain mt-4" @click="revealed ? next() : lockIn()">
      {{ revealed ? 'Try another clue' : 'Lock it in' }}
    </button>
  </section>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue';
  import FrequencyDial from '@/components/dial/FrequencyDial.vue';
  import { useSound } from '@/composables/useSound';
  import { DEMO_ROUNDS } from '@/data/demo';
  import { scoreGuess } from '@/services/scoring.service';
  import type { Points } from '@/types/game';

  const RESULTS: Record<Points, string> = {
    4: 'Bullseye! 4 points',
    3: 'So close: 3 points',
    2: 'On the edge: 2 points',
    0: 'Not this time: no points',
  };

  const sound = useSound();
  const index = ref(0);
  const needle = ref(0);
  const revealed = ref(false);
  const round = computed(() => DEMO_ROUNDS[index.value]);
  const points = computed(() => scoreGuess(round.value.target, needle.value));

  function lockIn(): void {
    revealed.value = true;
    sound.shutter();
  }

  function next(): void {
    revealed.value = false;
    needle.value = 0;
    index.value = (index.value + 1) % DEMO_ROUNDS.length;
  }
</script>

<style scoped>
  .clue {
    margin-block: 0.5rem 1rem;
    font-family: var(--font-display);
    font-size: clamp(1.8rem, 8vw, 2.6rem);
    line-height: 1.1;
    color: var(--color-sun);
  }

  /* Holds its height, so the button doesn't jump when the result appears. */
  .outcome {
    min-height: 5.5rem;
    margin-block-start: 1rem;
  }
</style>
