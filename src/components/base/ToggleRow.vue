<template>
  <label class="toggle">
    <span>
      <span class="font-bold">{{ label }}</span>
      <span :id="hintId" class="soft block">{{ hint }}</span>
    </span>
    <input
      v-model="model"
      type="checkbox"
      role="switch"
      class="switch"
      :aria-label="label"
      :aria-describedby="hintId"
    />
  </label>
</template>

<script setup lang="ts">
  import { useId } from 'vue';

  defineProps<{ label: string; hint: string }>();
  const model = defineModel<boolean>({ required: true });
  const hintId = useId();
</script>

<style scoped>
  .toggle {
    display: flex;
    gap: 1.5rem;
    align-items: center;
    justify-content: space-between;
    min-height: 3rem;
    line-height: 1.3;
  }

  .switch {
    position: relative;
    flex-shrink: 0;
    width: 3.5rem;
    height: 2rem;
    appearance: none;
    cursor: pointer;
    background: transparent;
    border: 2px solid #fff;
    border-radius: 999px;
    transition: background-color 0.15s;

    &::before {
      position: absolute;
      inset-block-start: 0.25rem;
      inset-inline-start: 0.25rem;
      width: 1.25rem;
      height: 1.25rem;
      content: '';
      background: #fff;
      border-radius: 50%;
      transition:
        translate 0.15s,
        background-color 0.15s;
    }

    &:checked {
      background: var(--color-sun);
      border-color: var(--color-sun);

      &::before {
        background: var(--color-ink);
        translate: 1.5rem;
      }
    }
  }

  @media (forced-colors: active) {
    .switch {
      appearance: auto;

      &::before {
        content: none;
      }
    }
  }
</style>
