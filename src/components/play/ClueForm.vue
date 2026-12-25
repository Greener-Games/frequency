<template>
  <form class="space-y-4" novalidate @submit.prevent="submit">
    <div v-if="writesCard" class="ends">
      <div>
        <label for="card-left" class="field-label">Left end</label>
        <input
          id="card-left"
          v-model="card.left"
          class="field"
          autocomplete="off"
          :maxlength="MAX_CONCEPT_LENGTH"
          :aria-describedby="error ? 'card-error' : undefined"
        />
      </div>
      <div>
        <label for="card-right" class="field-label">Right end</label>
        <input
          id="card-right"
          v-model="card.right"
          class="field"
          autocomplete="off"
          :maxlength="MAX_CONCEPT_LENGTH"
          :aria-describedby="error ? 'card-error' : undefined"
        />
      </div>
      <p v-if="error" id="card-error" role="alert" class="error-text col-span-full">{{ error }}</p>
    </div>

    <div>
      <label for="clue" class="field-label">Your clue</label>
      <input
        id="clue"
        v-model="clue"
        class="field"
        maxlength="60"
        autocomplete="off"
        enterkeyhint="done"
        aria-describedby="clue-hint"
      />
      <p id="clue-hint" class="soft mt-1.5">Or leave it blank and say it out loud.</p>
    </div>

    <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
      <button type="submit" class="key-primary grow">
        <EyeOff aria-hidden="true" />Hide the target
      </button>
      <button v-if="swapsLeft > 0" type="button" class="quiet" @click="emit('swap')">
        <RefreshCw :size="20" aria-hidden="true" />Swap this card
      </button>
    </div>
  </form>
</template>

<script setup lang="ts">
  import { ref } from 'vue';
  import { EyeOff, RefreshCw } from '@lucide/vue';
  import { MAX_CONCEPT_LENGTH } from '@/data/packs';
  import type { SpectrumCard } from '@/types/game';

  const props = defineProps<{ swapsLeft: number; writesCard: boolean }>();
  const emit = defineEmits<{ swap: []; submit: [clue: string, card?: SpectrumCard] }>();

  /** Shared with the dial, so the scale updates while the psychic types. */
  const card = defineModel<SpectrumCard>('card', { required: true });
  const clue = ref('');
  const error = ref<string | null>(null);

  function submit(): void {
    if (!props.writesCard) {
      emit('submit', clue.value);
      return;
    }
    const written = { left: card.value.left.trim(), right: card.value.right.trim() };
    if (!written.left || !written.right) {
      error.value = 'Fill in both ends of the scale first.';
      return;
    }
    emit('submit', clue.value, written);
  }
</script>

<style scoped>
  .ends {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.75rem;
  }
</style>
