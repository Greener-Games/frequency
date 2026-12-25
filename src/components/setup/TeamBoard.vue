<template>
  <div>
    <div class="board">
      <section v-for="team in TEAM_IDS" :key="team" class="side" :class="`side-${team}`">
        <label class="sr-only" :for="`team-name-${team}`">
          Name of {{ team === 'a' ? 'first' : 'second' }} team
        </label>
        <div class="name-row">
          <input
            :id="`team-name-${team}`"
            v-model="settings.teamNames[team]"
            class="team-name"
            maxlength="16"
            autocomplete="off"
            :placeholder="settings.teamLabel(team)"
          />
          <Pencil :size="18" aria-hidden="true" class="pencil" />
        </div>

        <ul role="list" class="mt-2">
          <li v-for="player in settings.playersOn(team)" :key="player.id" class="member">
            <span class="min-w-0 flex-1 font-semibold">{{ player.name }}</span>
            <button
              type="button"
              class="icon-key"
              :aria-label="`Move ${player.name} to ${settings.teamLabel(otherTeam(team))}`"
              @click="move(player)"
            >
              <ArrowLeftRight :size="20" aria-hidden="true" />
            </button>
            <button
              type="button"
              class="icon-key"
              :aria-label="`Remove ${player.name}`"
              @click="emit('remove', player)"
            >
              <X :size="20" :stroke-width="3" aria-hidden="true" />
            </button>
          </li>
        </ul>
        <p v-if="settings.playersOn(team).length === 0" class="soft py-2">Nobody yet.</p>
      </section>
    </div>
    <button
      v-if="settings.players.length > 2"
      type="button"
      class="key-plain key-small mt-4"
      @click="mix"
    >
      <Shuffle :size="20" aria-hidden="true" />Shuffle teams
    </button>
  </div>
</template>

<script setup lang="ts">
  import { ArrowLeftRight, Pencil, Shuffle, X } from '@lucide/vue';
  import { useSound } from '@/composables/useSound';
  import { otherTeam } from '@/services/match.service';
  import { TEAM_IDS, useSettingsStore } from '@/stores/settings.store';
  import type { Player } from '@/types/game';

  const emit = defineEmits<{ remove: [player: Player]; announce: [message: string] }>();

  const settings = useSettingsStore();
  const sound = useSound();

  function move(player: Player): void {
    settings.switchTeam(player.id);
    emit('announce', `${player.name} moved to ${settings.teamLabel(player.team)}.`);
    sound.tick(680);
  }

  function mix(): void {
    settings.shuffleTeams();
    const lineUps = TEAM_IDS.map((team) => {
      const names = settings.playersOn(team).map((player) => player.name);
      return `${settings.teamLabel(team)}: ${names.join(', ')}.`;
    });
    emit('announce', lineUps.join(' '));
    sound.tick(840);
  }
</script>

<style scoped>
  .board {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(15rem, 100%), 1fr));
    gap: 0.75rem;
  }

  .side {
    padding: 0.75rem 1rem;
    border-radius: 1rem;
  }

  .side-a {
    background: var(--color-teal);
  }

  .side-b {
    background: var(--color-berry);
  }

  .name-row {
    position: relative;
  }

  .team-name {
    width: 100%;
    min-height: 2.75rem;
    padding-inline-end: 2rem;
    font-family: var(--font-display);
    font-size: 1.35rem;
    background: transparent;
    border-block-end: 2px solid rgb(255 255 255 / 60%);

    &::placeholder {
      color: #fff;
      opacity: 0.8;
    }
  }

  .pencil {
    position: absolute;
    inset-block-start: 0.8rem;
    inset-inline-end: 0.25rem;
    pointer-events: none;
  }

  .member {
    display: flex;
    align-items: center;
    min-height: 2.75rem;
  }
</style>
