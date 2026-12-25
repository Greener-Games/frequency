<template>
  <div class="shell" :data-ground="ground">
    <a href="#main" class="skip-link">Skip to the game</a>

    <header class="bar">
      <RouterLink :to="{ name: 'home' }" class="wordmark">
        <img src="/icon.svg" alt="" width="36" height="36" />
        <span :class="route.name === 'home' ? 'sr-only' : 'max-[23rem]:sr-only'">Frequency</span>
      </RouterLink>
      <div class="flex items-center gap-1">
        <button type="button" class="quiet whitespace-nowrap" @click="rulesOpen = true">
          <CircleQuestionMark :size="22" aria-hidden="true" />How to play
        </button>
        <button
          type="button"
          class="icon-key"
          aria-label="Sound"
          :aria-pressed="settings.soundOn"
          @click="toggleSound"
        >
          <Volume2 v-if="settings.soundOn" aria-hidden="true" />
          <VolumeX v-else aria-hidden="true" />
        </button>
      </div>
    </header>

    <main id="main" tabindex="-1" class="flex flex-1 flex-col">
      <RouterView />
    </main>

    <RulesDialog v-model="rulesOpen" />
  </div>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { useRoute } from 'vue-router';
  import { CircleQuestionMark, Volume2, VolumeX } from '@lucide/vue';
  import RulesDialog from '@/components/RulesDialog.vue';
  import { useSound } from '@/composables/useSound';
  import { otherTeam } from '@/services/match.service';
  import { winningTeam } from '@/services/summary.service';
  import { useGameStore } from '@/stores/game.store';
  import { useSettingsStore } from '@/stores/settings.store';

  const route = useRoute();
  const settings = useSettingsStore();
  const game = useGameStore();
  const sound = useSound();
  const rulesOpen = ref(false);

  /** Floods the screen with the colour of whichever team should be holding the device. */
  const ground = computed(() => {
    const match = game.match;
    if (!match || match.config.mode === 'coop') return 'neutral';
    if (route.name === 'results') return winningTeam(match) ?? 'neutral';
    if (route.name !== 'play') return 'neutral';
    return match.phase === 'bet' ? otherTeam(match.turn.team) : match.turn.team;
  });

  function toggleSound(): void {
    settings.soundOn = !settings.soundOn;
    sound.tick();
  }
</script>

<style scoped>
  .shell {
    display: flex;
    flex-direction: column;
    min-height: 100dvh;
    color: var(--color-on-ground);
    background: var(--color-ground);
    transition: background-color 0.45s ease;

    &[data-ground='a'] {
      --color-ground: var(--color-teal);
    }

    &[data-ground='b'] {
      --color-ground: var(--color-berry);
    }
  }

  .bar {
    display: flex;
    gap: 1rem;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    max-width: 72rem;
    padding-block: max(0.5rem, env(safe-area-inset-top)) 0.5rem;
    padding-inline: max(var(--gutter), env(safe-area-inset-left), env(safe-area-inset-right));
    margin-inline: auto;
  }

  .wordmark {
    display: inline-flex;
    gap: 0.6rem;
    align-items: center;
    min-height: 2.75rem;
    font-family: var(--font-display);
    font-size: 1.35rem;
    border-radius: 0.6rem;

    & img {
      flex-shrink: 0;
    }
  }

  .skip-link {
    position: absolute;
    z-index: 70;
    padding: 0.75rem 1rem;
    margin: 0.5rem;
    font-weight: 700;
    color: var(--color-ink);
    background: var(--color-sun);
    border-radius: var(--radius-key);
    transform: translateY(-200%);

    &:focus {
      transform: none;
    }
  }
</style>
