<template>
  <fieldset>
    <legend class="field-label">{{ legend }}</legend>
    <div class="choices" :class="{ 'is-wide': wide }">
      <label v-for="option in options" :key="String(option.value)" class="choice">
        <input v-model="model" type="radio" class="sr-only" :name="name" :value="option.value" />
        <span class="font-bold">{{ option.label }}</span>
        <span v-if="option.hint" class="hint">{{ option.hint }}</span>
      </label>
    </div>
  </fieldset>
</template>

<script setup lang="ts" generic="T extends string | number">
  import { useId } from 'vue';

  defineProps<{
    legend: string;
    options: { value: T; label: string; hint?: string }[];
    /** Gives options with a hint more room before they wrap. */
    wide?: boolean;
  }>();

  const model = defineModel<T>({ required: true });
  const name = useId();
</script>

<style scoped>
  .choices {
    --choice-min: 6rem;

    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(var(--choice-min), 100%), 1fr));
    gap: 0.5rem;

    &.is-wide {
      --choice-min: 14rem;
    }
  }

  .choice {
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: center;
    min-height: 3rem;
    padding: 0.6rem 1rem;
    line-height: 1.25;
    border: 2px solid rgb(255 255 255 / 55%);
    border-radius: var(--radius-key);

    &:hover {
      border-color: #fff;
    }

    &:has(:checked) {
      color: var(--color-ink);
      background: var(--color-paper);
      border-color: var(--color-paper);
    }

    &:has(:focus-visible) {
      outline: 3px solid var(--color-ink);
      outline-offset: 2px;
      box-shadow: 0 0 0 7px var(--color-sun);
    }
  }

  .hint {
    margin-block-start: 0.15rem;
  }

  /* Windows high contrast drops backgrounds, so the choice needs a visible mark. */
  @media (forced-colors: active) {
    .choice:has(:checked) {
      outline: 4px solid Highlight;
    }
  }
</style>
