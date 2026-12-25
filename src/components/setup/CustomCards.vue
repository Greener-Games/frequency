<template>
  <details class="group">
    <summary class="summary">
      <ChevronRight
        :size="22"
        :stroke-width="3"
        aria-hidden="true"
        class="transition-transform group-open:rotate-90"
      />
      Your own cards ({{ settings.customCards.length }})
    </summary>

    <form class="mt-3" novalidate @submit.prevent="add">
      <div class="ends">
        <div>
          <label for="custom-left" class="field-label">Left end</label>
          <input
            id="custom-left"
            ref="leftInput"
            v-model="left"
            class="field"
            autocomplete="off"
            :maxlength="MAX_CONCEPT_LENGTH"
            :aria-describedby="error ? 'custom-error' : undefined"
          />
        </div>
        <div>
          <label for="custom-right" class="field-label">Right end</label>
          <input
            id="custom-right"
            v-model="right"
            class="field"
            autocomplete="off"
            :maxlength="MAX_CONCEPT_LENGTH"
            :aria-describedby="error ? 'custom-error' : undefined"
          />
        </div>
      </div>
      <p v-if="error" id="custom-error" role="alert" class="error-text mt-3">{{ error }}</p>
      <button type="submit" class="key-plain key-small mt-3">Add card</button>
    </form>

    <ul v-if="settings.customCards.length > 0" role="list" class="mt-4">
      <li v-for="(card, index) in settings.customCards" :key="index" class="own-card">
        <span class="min-w-0 flex-1">{{ card.left }} to {{ card.right }}</span>
        <button
          type="button"
          class="icon-key"
          :aria-label="`Remove card ${card.left} to ${card.right}`"
          @click="remove(index)"
        >
          <X :size="20" :stroke-width="3" aria-hidden="true" />
        </button>
      </li>
    </ul>
  </details>
</template>

<script setup lang="ts">
  import { ref } from 'vue';
  import { ChevronRight, X } from '@lucide/vue';
  import { MAX_CONCEPT_LENGTH } from '@/data/packs';
  import { useSettingsStore } from '@/stores/settings.store';

  const settings = useSettingsStore();
  const leftInput = ref<HTMLInputElement | null>(null);
  const left = ref('');
  const right = ref('');
  const error = ref<string | null>(null);

  function add(): void {
    error.value = settings.addCustomCard(left.value, right.value);
    if (error.value) return;
    left.value = '';
    right.value = '';
    leftInput.value?.focus();
  }

  function remove(index: number): void {
    settings.removeCustomCard(index);
    leftInput.value?.focus({ preventScroll: true });
  }
</script>

<style scoped>
  .summary {
    display: inline-flex;
    gap: 0.4rem;
    align-items: center;
    min-height: 2.75rem;
    font-weight: 700;
    list-style: none;
    border-radius: 0.5rem;

    &::-webkit-details-marker {
      display: none;
    }
  }

  .ends {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(14rem, 100%), 1fr));
    gap: 0.75rem;
  }

  .own-card {
    display: flex;
    gap: 0.5rem;
    align-items: center;
    border-block-start: 1px solid rgb(255 255 255 / 30%);
  }
</style>
