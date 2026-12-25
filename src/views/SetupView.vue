<template>
  <div class="page setup">
    <h1 ref="heading" tabindex="-1" class="mt-2">Set up a game</h1>

    <div class="columns">
      <div class="space-y-8">
        <ChoiceGroup
          v-model="settings.mode"
          legend="How do you want to play?"
          :options="modes"
          wide
        />
        <RosterEditor />
      </div>

      <div class="space-y-8">
        <PackPicker />
        <CustomCards />

        <section aria-labelledby="length-title" class="space-y-5">
          <h2 id="length-title">House rules</h2>
          <template v-if="settings.mode === 'teams'">
            <ChoiceGroup v-model="settings.targetScore" legend="First to" :options="targets" />
            <ChoiceGroup v-model="settings.startingTeam" legend="Who starts?" :options="starters" />
            <ToggleRow
              v-model="settings.sideBet"
              label="Side bets"
              hint="The other team can win a point by saying which side of the needle the target is on."
            />
          </template>
          <ChoiceGroup v-else v-model="settings.rounds" legend="Length" :options="lengths" />
          <ToggleRow
            v-model="settings.psychicWritesCards"
            label="Psychic writes the cards"
            hint="Make up both ends of the scale each turn instead of using the deck."
          />
        </section>
      </div>
    </div>

    <div class="start">
      <p v-if="problem" id="start-problem" :role="attempted ? 'alert' : undefined">
        <span :class="attempted ? 'error-text' : 'soft'">{{ problem }}</span>
      </p>
      <button
        type="button"
        class="key-primary w-full sm:w-auto sm:px-12"
        :aria-describedby="problem ? 'start-problem' : undefined"
        @click="start"
      >
        Start game
      </button>
      <p v-if="game.inProgress" class="soft">This replaces the game you have in progress.</p>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue';
  import { useRouter } from 'vue-router';
  import ChoiceGroup from '@/components/base/ChoiceGroup.vue';
  import ToggleRow from '@/components/base/ToggleRow.vue';
  import CustomCards from '@/components/setup/CustomCards.vue';
  import PackPicker from '@/components/setup/PackPicker.vue';
  import RosterEditor from '@/components/setup/RosterEditor.vue';
  import { useScreenHeading } from '@/composables/useScreenHeading';
  import { useGameStore } from '@/stores/game.store';
  import { ROUND_COUNTS, TARGET_SCORES, useSettingsStore } from '@/stores/settings.store';
  import type { GameMode, TeamId } from '@/types/game';

  const settings = useSettingsStore();
  const game = useGameStore();
  const router = useRouter();
  const { heading } = useScreenHeading();

  const attempted = ref(false);
  const problem = computed(() => settings.problem);
  watch(problem, () => (attempted.value = false));

  const modes: { value: GameMode; label: string; hint: string }[] = [
    { value: 'teams', label: 'Teams', hint: 'Two sides race to a score. Four or more players.' },
    { value: 'coop', label: 'Co-op', hint: 'Everyone builds one score. Two or more players.' },
  ];
  const targets = TARGET_SCORES.map((value) => ({ value, label: `${value} points` }));
  const lengths = ROUND_COUNTS.map((value) => ({ value, label: `${value} turns` }));
  const starters = computed<{ value: TeamId | 'random'; label: string }[]>(() => [
    { value: 'random', label: 'Toss a coin' },
    { value: 'a', label: settings.teamLabel('a') },
    { value: 'b', label: settings.teamLabel('b') },
  ]);

  async function start(): Promise<void> {
    if (settings.problem) {
      attempted.value = true;
      return;
    }
    game.start(settings.buildConfig());
    await router.push({ name: 'play' });
  }
</script>

<style scoped>
  .columns {
    display: grid;
    gap: 2.5rem;
    margin-block-start: 1.5rem;
  }

  @media (width >= 56rem) {
    .columns {
      grid-template-columns: 1fr 1fr;
      gap: 4rem;
    }
  }

  .start {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    align-items: center;
    padding-block-start: 1.75rem;
    margin-block-start: 2.5rem;
    text-align: center;
    border-block-start: 2px solid rgb(255 255 255 / 30%);
  }
</style>
