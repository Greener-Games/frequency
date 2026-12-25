<template>
  <BaseDialog v-model="open" title="How to play">
    <ol class="mt-4 space-y-4">
      <li v-for="(step, index) in steps" :key="step.title" class="flex gap-3">
        <span class="step-number" aria-hidden="true">{{ index + 1 }}</span>
        <div>
          <h3>{{ step.title }}</h3>
          <p class="mt-1">{{ step.text }}</p>
        </div>
      </li>
    </ol>

    <h3 class="mt-6">Points</h3>
    <ul class="mt-2 grid grid-cols-3 gap-2 text-center">
      <li v-for="zone in zones" :key="zone.points" class="zone" :class="zone.class">
        <span class="font-display block text-3xl">{{ zone.points }}</span>
        {{ zone.name }}
      </li>
    </ul>

    <h3 class="mt-6">Good clues</h3>
    <p class="mt-1">
      Name a thing, a person or a situation. Don’t use numbers, percentages or the words on the
      card, and keep a straight face while they argue.
    </p>

    <h3 class="mt-6">Teams or co-op</h3>
    <p class="mt-1">
      Teams race to a target score. A bullseye that still leaves you behind earns another turn, and
      a tie at the finish means one more turn each. In co-op, everyone builds one score over a set
      number of turns.
    </p>
  </BaseDialog>
</template>

<script setup lang="ts">
  import BaseDialog from '@/components/base/BaseDialog.vue';

  const open = defineModel<boolean>({ required: true });

  const steps = [
    {
      title: 'The psychic peeks',
      text: 'One player takes the device and sees where the target sits between two opposites, such as Cold and Hot.',
    },
    {
      title: 'They give one clue',
      text: 'If the target is a little way towards Hot, they might say “a bath you forgot about”.',
    },
    {
      title: 'Everyone else turns the dial',
      text: 'With the target covered, their team talks it over, drags the needle and locks it in.',
    },
    {
      title: 'The other team bets',
      text: 'They say whether the target is left or right of the needle. A correct bet is worth 1 point, unless the guess was a bullseye.',
    },
  ];

  const zones = [
    { points: 4, name: 'Bullseye', class: 'bg-zone-4 text-white' },
    { points: 3, name: 'Close', class: 'bg-zone-3' },
    { points: 2, name: 'On the edge', class: 'bg-zone-2' },
  ];
</script>

<style scoped>
  .step-number {
    display: grid;
    flex-shrink: 0;
    place-items: center;
    width: 2.25rem;
    height: 2.25rem;
    font-family: var(--font-display);
    font-size: 1.25rem;
    color: #fff;
    background: var(--color-ink);
    border-radius: 50%;
  }

  .zone {
    padding: 0.75rem 0.25rem;
    font-weight: 600;
    border-radius: var(--radius-key);
  }
</style>
