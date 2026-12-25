<template>
  <section aria-labelledby="demo-title">
    <h2 id="demo-title">Try one: “{{ round.clue }}”</h2>
    <p class="soft mt-1 mb-4" aria-live="polite">{{ message }}</p>

    <FrequencyDial
      v-model:needle="needle"
      :card="round.card"
      :target="revealed ? round.target : null"
      :open="revealed"
      show-needle
      :interactive="!revealed"
    />

    <button type="button" class="key-plain mt-5" @click="revealed ? next() : reveal()">
      {{ revealed ? 'Try another' : 'Show the target' }}
    </button>
  </section>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue';
  import FrequencyDial from '@/components/dial/FrequencyDial.vue';
  import { useSound } from '@/composables/useSound';
  import { scoreGuess } from '@/services/scoring.service';

  const ROUNDS = [
    { clue: 'A bath you forgot about', card: { left: 'Cold', right: 'Hot' }, target: -22 },
    { clue: 'A Tuesday biscuit', card: { left: 'Snack', right: 'Full meal' }, target: -58 },
    { clue: 'A swan', card: { left: 'Harmless', right: 'Deadly' }, target: 31 },
  ];

  const MESSAGES = {
    4: 'Bullseye, 4 points. You’d be good at this.',
    3: 'So close. That’s 3 points.',
    2: 'On the edge, for 2 points.',
    0: 'Miles off. Now imagine the argument.',
  };

  const sound = useSound();
  const index = ref(0);
  const needle = ref(0);
  const revealed = ref(false);
  const round = computed(() => ROUNDS[index.value]);

  const message = computed(() => {
    if (!revealed.value) return 'Drag the needle to where you think that clue belongs.';
    return MESSAGES[scoreGuess(round.value.target, needle.value)];
  });

  function reveal(): void {
    revealed.value = true;
    sound.shutter();
  }

  function next(): void {
    revealed.value = false;
    needle.value = 0;
    index.value = (index.value + 1) % ROUNDS.length;
  }
</script>
