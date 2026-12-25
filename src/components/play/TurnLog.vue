<template>
  <details v-if="match.history.length > 0" class="log">
    <summary class="quiet">Turns so far ({{ match.history.length }})</summary>
    <ol role="list" class="mt-2 text-start">
      <li v-for="result in newestFirst" :key="result.number" class="entry">
        <div class="min-w-0 flex-1">
          <p class="font-bold">
            {{ result.clue ? `“${result.clue}”` : 'Spoken clue' }}
            <span class="soft font-normal"
              >from {{ playerName(match.config, result.psychicId) }}</span
            >
          </p>
          <div class="scale" aria-hidden="true">
            <span class="target" :style="{ insetInlineStart: position(result.target) }"></span>
            <span class="needle" :style="{ insetInlineStart: position(result.needle) }"></span>
          </div>
          <p class="soft flex justify-between gap-4 leading-tight">
            <span>{{ result.card.left }}</span>
            <span class="text-end">{{ result.card.right }}</span>
          </p>
          <p class="sr-only">
            Guess {{ describeAngle(result.needle, result.card) }}. Target
            {{ describeAngle(result.target, result.card) }}.
          </p>
        </div>
        <p class="points">{{ result.points }}<span class="sr-only"> points</span></p>
      </li>
    </ol>
  </details>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { playerName } from '@/services/match.service';
  import { angleToPercent, describeAngle } from '@/services/scoring.service';
  import type { Match } from '@/types/game';

  const props = defineProps<{ match: Match }>();
  const newestFirst = computed(() => [...props.match.history].reverse());

  function position(angle: number): string {
    return `${50 + angleToPercent(angle) / 2}%`;
  }
</script>

<style scoped>
  .log {
    max-width: 44rem;
    margin-inline: auto;
    text-align: center;
  }

  .entry {
    display: flex;
    gap: 1.25rem;
    align-items: center;
    padding-block: 0.85rem;
    border-block-start: 1px solid rgb(255 255 255 / 30%);
  }

  .scale {
    position: relative;
    height: 0.6rem;
    margin-block: 0.6rem 0.4rem;
    overflow: clip;
    overflow-clip-margin: 0.3rem;
    background: rgb(255 255 255 / 30%);
    border-radius: 999px;
  }

  .target,
  .needle {
    position: absolute;
    inset-block: 0;
    translate: -50%;
  }

  .target {
    width: 25%;
    max-width: 100%;
    background: linear-gradient(
      to right,
      var(--color-zone-2) 0 20%,
      var(--color-zone-3) 0 40%,
      var(--color-zone-4) 0 60%,
      var(--color-zone-3) 0 80%,
      var(--color-zone-2) 0
    );
  }

  .needle {
    inset-block: -0.25rem;
    width: 0.35rem;
    background: #fff;
    border: 1px solid var(--color-ink);
    border-radius: 999px;
  }

  .points {
    font-family: var(--font-display);
    font-size: 2rem;
  }
</style>
