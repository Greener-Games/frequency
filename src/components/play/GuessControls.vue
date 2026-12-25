<template>
  <div class="space-y-4">
    <div class="nudges">
      <button type="button" class="key-plain key-small" aria-label="Nudge left" @click="nudge(-2)">
        <ChevronLeft :stroke-width="3" aria-hidden="true" />
      </button>
      <p class="readout">{{ describeAngle(needle, card) }}</p>
      <button type="button" class="key-plain key-small" aria-label="Nudge right" @click="nudge(2)">
        <ChevronRight :stroke-width="3" aria-hidden="true" />
      </button>
    </div>
    <button type="button" class="key-primary w-full" @click="emit('lock')">
      <Lock :size="22" aria-hidden="true" />Lock it in
    </button>
  </div>
</template>

<script setup lang="ts">
  import { ChevronLeft, ChevronRight, Lock } from '@lucide/vue';
  import { useSound } from '@/composables/useSound';
  import { clampNeedle, describeAngle } from '@/services/scoring.service';
  import type { SpectrumCard } from '@/types/game';

  defineProps<{ card: SpectrumCard }>();
  const emit = defineEmits<{ lock: [] }>();
  const needle = defineModel<number>('needle', { required: true });
  const sound = useSound();

  function nudge(step: number): void {
    needle.value = clampNeedle(needle.value + step);
    sound.tick(620 + Math.abs(needle.value) * 2.5);
  }
</script>

<style scoped>
  .nudges {
    display: grid;
    grid-template-columns: auto 1fr auto;
    gap: 0.75rem;
    align-items: center;
  }

  .readout {
    font-weight: 700;
    line-height: 1.2;
    text-align: center;
  }
</style>
