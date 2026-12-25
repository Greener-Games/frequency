<template>
  <div class="page home">
    <div class="intro">
      <h1 ref="heading" tabindex="-1" class="title">Frequency</h1>
      <p class="lead mt-6">
        One of you knows where the target is. The rest have a dial and a single clue. How alike do
        you really think?
      </p>
      <div class="mt-6 flex flex-wrap items-start gap-3">
        <RouterLink v-if="game.inProgress" :to="{ name: 'play' }" class="key-primary">
          Carry on playing
        </RouterLink>
        <RouterLink :to="{ name: 'setup' }" :class="game.inProgress ? 'key-plain' : 'key-primary'">
          Set up a game
        </RouterLink>
      </div>
      <p class="soft mt-4">2 to 16 players, one phone, tablet or laptop between you.</p>
    </div>
    <DemoRound class="demo" />
  </div>
</template>

<script setup lang="ts">
  import DemoRound from '@/components/DemoRound.vue';
  import { useScreenHeading } from '@/composables/useScreenHeading';
  import { useGameStore } from '@/stores/game.store';

  const game = useGameStore();
  const { heading } = useScreenHeading();
</script>

<style scoped>
  .home {
    display: grid;
    gap: 2.5rem;
    align-content: center;
    padding-block-start: 1rem;
  }

  .title {
    font-size: clamp(3.4rem, 17vw, 6.6rem);
    line-height: 0.95;
  }

  @media (width >= 56rem) {
    .home {
      grid-template-columns: 5fr 6fr;
      gap: 3.5rem;
      align-items: center;
    }
  }
</style>
