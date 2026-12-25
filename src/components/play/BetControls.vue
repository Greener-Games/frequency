<template>
  <div class="space-y-4">
    <fieldset>
      <legend class="sr-only">Which side of the needle is the target on?</legend>
      <div class="grid grid-cols-2 gap-3">
        <label v-for="side in sides" :key="side.value" class="bet">
          <input v-model="bet" type="radio" name="bet" class="sr-only" :value="side.value" />
          <component :is="side.icon" :size="34" :stroke-width="3" aria-hidden="true" />
          {{ side.label }}
        </label>
      </div>
    </fieldset>
    <p v-if="missing" role="alert" class="error-text">Pick left or right first.</p>
    <button type="button" class="key-primary w-full" @click="submit">
      <Eye aria-hidden="true" />Show the target
    </button>
  </div>
</template>

<script setup lang="ts">
  import { ref, watch } from 'vue';
  import { ArrowLeft, ArrowRight, Eye } from '@lucide/vue';
  import type { Side } from '@/types/game';

  const emit = defineEmits<{ submit: [bet: Side] }>();
  const bet = defineModel<Side | null>('bet', { required: true });
  const missing = ref(false);

  const sides = [
    { value: 'left', label: 'Left', icon: ArrowLeft },
    { value: 'right', label: 'Right', icon: ArrowRight },
  ] as const;

  watch(bet, () => (missing.value = false));

  function submit(): void {
    if (bet.value) emit('submit', bet.value);
    else missing.value = true;
  }
</script>

<style scoped>
  .bet {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 0.75rem;
    font-family: var(--font-display);
    font-size: 1.6rem;
    border: 3px solid rgb(255 255 255 / 60%);
    border-radius: var(--radius-key);

    &:hover {
      border-color: #fff;
    }

    &:has(:checked) {
      color: var(--color-ink);
      background: var(--color-sun);
      border-color: var(--color-sun);
    }

    &:has(:focus-visible) {
      outline: 3px solid var(--color-ink);
      outline-offset: 2px;
      box-shadow: 0 0 0 7px var(--color-sun);
    }
  }

  @media (forced-colors: active) {
    .bet:has(:checked) {
      outline: 4px solid Highlight;
    }
  }
</style>
