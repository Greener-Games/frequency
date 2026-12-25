<template>
  <section aria-label="Scores" class="strip">
    <template v-if="match.config.mode === 'teams'">
      <p
        v-for="team in TEAM_IDS"
        :key="team"
        class="team"
        :class="{ 'is-up': team === activeTeam }"
      >
        <span class="min-w-0">
          <span class="name">{{ match.config.teamNames[team] }}</span>
          <span v-if="team === activeTeam" class="sr-only"> (up now)</span>
        </span>
        <span class="score">{{ scores[team] }}</span>
      </p>
      <p class="progress">
        {{ match.tieBreakTurns === null ? `First to ${match.config.targetScore}` : 'Tie-break' }}
      </p>
    </template>
    <template v-else>
      <p class="team is-up">
        <span class="name">Your score</span>
        <span class="score">{{ scores.a }}</span>
      </p>
      <p class="progress">Turn {{ turnNumber }} of {{ match.config.rounds }}</p>
    </template>
  </section>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { otherTeam } from '@/services/match.service';
  import { TEAM_IDS } from '@/stores/settings.store';
  import type { Match } from '@/types/game';

  const props = defineProps<{
    match: Match;
    /** Shows the scores from before this turn, so the strip can't spoil the reveal. */
    holdLatest: boolean;
  }>();

  const activeTeam = computed(() => {
    const { phase, turn } = props.match;
    return phase === 'bet' ? otherTeam(turn.team) : turn.team;
  });

  const turnNumber = computed(() => {
    const { history, phase } = props.match;
    return phase === 'reveal' ? history.length : history.length + 1;
  });

  const scores = computed(() => {
    const { scores: current, history } = props.match;
    const latest = history[history.length - 1];
    if (!props.holdLatest || !latest) return current;
    const held = { ...current };
    held[latest.team] -= latest.points;
    if (latest.betWon) held[otherTeam(latest.team)] -= 1;
    return held;
  });
</script>

<style scoped>
  .strip {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem 0.5rem;
    align-items: center;
  }

  .team {
    display: flex;
    flex: 1 1 8rem;
    gap: 0.75rem;
    align-items: center;
    justify-content: space-between;
    min-width: 0;
    padding: 0.35rem 0.9rem;
    border: 2px solid rgb(255 255 255 / 40%);
    border-radius: var(--radius-key);

    &.is-up {
      color: var(--color-ink);
      background: var(--color-paper);
      border-color: var(--color-paper);
    }
  }

  .name {
    font-weight: 700;
    line-height: 1.15;
  }

  .score {
    font-size: 1.75rem;
    font-weight: 900;
    font-variant-numeric: tabular-nums;
    line-height: 1;
  }

  .progress {
    flex: 1 0 100%;
    font-weight: 600;
    text-align: center;
  }

  @media (width >= 40rem) {
    .progress {
      flex: 0 0 auto;
      order: -1;
      padding-inline-end: 1rem;
    }
  }
</style>
