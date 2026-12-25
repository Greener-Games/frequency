<template>
  <div v-if="match" class="page results">
    <h1 ref="heading" tabindex="-1" class="headline">{{ headline.title }}</h1>
    <p class="lead mx-auto mt-3">{{ headline.detail }}</p>

    <dl v-if="isTeams" class="scores">
      <div v-for="team in TEAM_IDS" :key="team" class="score" :class="`score-${team}`">
        <dt>
          <span class="block text-xl font-bold">{{ match.config.teamNames[team] }}</span>
          <span class="leading-tight">{{ names(team) }}</span>
        </dt>
        <dd class="number">{{ match.scores[team] }}</dd>
      </div>
    </dl>
    <p v-else class="mt-6">
      <span class="number block">{{ match.scores.a }}</span>
      <span class="text-lg font-semibold">
        out of {{ match.config.rounds * 4 }}, over {{ match.config.rounds }} turns
      </span>
      <span class="soft block">{{ bestText }}</span>
    </p>

    <ul v-if="awards.length > 0" role="list" class="awards">
      <li v-for="award in awards" :key="award.id">
        <component :is="ICONS[award.id]" :size="32" aria-hidden="true" class="text-sun shrink-0" />
        <div>
          <h2 class="text-xl">{{ award.title }}</h2>
          <p class="font-bold">{{ award.who }}</p>
          <p class="soft leading-snug">{{ award.detail }}</p>
        </div>
      </li>
    </ul>

    <div class="mt-8 flex flex-wrap items-start justify-center gap-3">
      <button type="button" class="key-primary" @click="playAgain">Play again</button>
      <RouterLink :to="{ name: 'setup' }" class="key-plain">Change players or rules</RouterLink>
    </div>

    <TurnLog :match="match" class="mt-8 w-full" />
  </div>
</template>

<script setup lang="ts">
  import { computed, onMounted } from 'vue';
  import { storeToRefs } from 'pinia';
  import { useRouter } from 'vue-router';
  import { Brain, Crosshair, Wind } from '@lucide/vue';
  import TurnLog from '@/components/play/TurnLog.vue';
  import { useConfetti } from '@/composables/useConfetti';
  import { listNames } from '@/composables/usePhaseCopy';
  import { useScreenHeading } from '@/composables/useScreenHeading';
  import { useSound } from '@/composables/useSound';
  import { otherTeam, teamPlayers } from '@/services/match.service';
  import { buildAwards, coopRating, winningTeam } from '@/services/summary.service';
  import { useGameStore } from '@/stores/game.store';
  import { TEAM_IDS } from '@/stores/settings.store';
  import type { TeamId } from '@/types/game';

  const ICONS = { psychic: Brain, closest: Crosshair, wildest: Wind };

  const game = useGameStore();
  const { match } = storeToRefs(game);
  const router = useRouter();
  const sound = useSound();
  const { burst } = useConfetti();
  const { heading } = useScreenHeading();

  const isTeams = computed(() => match.value?.config.mode === 'teams');
  const awards = computed(() => (match.value ? buildAwards(match.value) : []));

  const headline = computed(() => {
    const current = match.value;
    if (!current) return { title: '', detail: '' };
    const winner = winningTeam(current);
    if (!winner) return coopRating(current.scores.a, current.history.length);
    const { teamNames } = current.config;
    const margin = current.scores[winner] - current.scores[otherTeam(winner)];
    const by = margin === 1 ? 'a single point' : `${margin} points`;
    return {
      title: `${teamNames[winner]} win!`,
      detail: `They finish ${by} clear of ${teamNames[otherTeam(winner)]}.`,
    };
  });

  const bestText = computed(() => {
    if (!match.value) return '';
    if (game.beatBest) return 'That’s your best yet at this length.';
    const best = game.bestScores[String(match.value.config.rounds)] ?? match.value.scores.a;
    return `Best at this length: ${best}`;
  });

  function names(team: TeamId): string {
    if (!match.value) return '';
    return listNames(teamPlayers(match.value.config, team).map((player) => player.name));
  }

  async function playAgain(): Promise<void> {
    game.playAgain();
    await router.push({ name: 'play' });
  }

  onMounted(() => {
    burst(160);
    sound.fanfare(4);
  });
</script>

<style scoped>
  .results {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding-block-start: 1.5rem;
    text-align: center;
  }

  .headline {
    font-size: clamp(2.75rem, 13vw, 6rem);
  }

  .scores {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.75rem;
    width: 100%;
    max-width: 40rem;
    margin-block-start: 1.75rem;
  }

  .score {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-width: 0;
    padding: 1rem;
    border: 3px solid rgb(255 255 255 / 45%);
    border-radius: 1rem;
  }

  .score-a {
    background: var(--color-teal);
  }

  .score-b {
    background: var(--color-berry);
  }

  .number {
    font-family: var(--font-display);
    font-size: clamp(4rem, 18vw, 7rem);
    line-height: 1;
  }

  .awards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(16rem, 100%), 1fr));
    gap: 1.5rem 2rem;
    width: 100%;
    max-width: 60rem;
    margin-block-start: 2.25rem;
    text-align: start;

    & li {
      display: flex;
      gap: 0.85rem;
    }
  }
</style>
