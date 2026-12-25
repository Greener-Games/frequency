<template>
  <section aria-labelledby="roster-title">
    <h2 id="roster-title" class="mb-3">Who’s playing?</h2>
    <form novalidate @submit.prevent="add">
      <label for="player-name" class="field-label">Player name</label>
      <div class="flex items-start gap-2">
        <input
          id="player-name"
          ref="input"
          v-model="name"
          class="field"
          maxlength="16"
          autocomplete="off"
          autocapitalize="words"
          enterkeyhint="next"
          :placeholder="settings.nextDefaultName"
          :aria-invalid="error !== null"
          :aria-describedby="error ? 'roster-error' : undefined"
          @input="error = null"
        />
        <button type="submit" class="key-plain key-small min-h-12 shrink-0">Add player</button>
      </div>
      <p v-if="error" id="roster-error" role="alert" class="error-text mt-3">{{ error }}</p>
    </form>

    <p class="sr-only" aria-live="polite">{{ announcement }}</p>

    <TeamBoard
      v-if="settings.mode === 'teams' && settings.players.length > 0"
      class="mt-5"
      @remove="remove"
      @announce="announcement = $event"
    />
    <ul v-else-if="settings.players.length > 0" role="list" class="mt-5 flex flex-wrap gap-2">
      <li v-for="player in settings.players" :key="player.id" class="chip">
        {{ player.name }}
        <button
          type="button"
          class="chip-remove"
          :aria-label="`Remove ${player.name}`"
          @click="remove(player)"
        >
          <X :size="20" :stroke-width="3" aria-hidden="true" />
        </button>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
  import { ref } from 'vue';
  import { X } from '@lucide/vue';
  import TeamBoard from '@/components/setup/TeamBoard.vue';
  import { useSound } from '@/composables/useSound';
  import { useSettingsStore } from '@/stores/settings.store';
  import type { Player } from '@/types/game';

  const settings = useSettingsStore();
  const sound = useSound();
  const input = ref<HTMLInputElement | null>(null);
  const name = ref('');
  const error = ref<string | null>(null);
  const announcement = ref('');

  function add(): void {
    error.value = settings.addPlayer(name.value);
    input.value?.focus();
    if (error.value) return;
    const added = settings.players[settings.players.length - 1];
    announcement.value = `${added.name} added. ${settings.players.length} playing.`;
    name.value = '';
    sound.tick(760);
  }

  function remove(player: Player): void {
    settings.removePlayer(player.id);
    announcement.value = `${player.name} removed. ${settings.players.length} playing.`;
    // The button that had focus has gone, so send focus somewhere sensible.
    input.value?.focus({ preventScroll: true });
    sound.tick(520);
  }
</script>

<style scoped>
  .chip {
    display: inline-flex;
    align-items: center;
    min-height: 2.75rem;
    padding-inline-start: 1rem;
    font-weight: 700;
    color: var(--color-ink);
    background: var(--color-paper);
    border-radius: 999px;
  }

  .chip-remove {
    display: grid;
    place-items: center;
    width: 2.75rem;
    height: 2.75rem;
    border-radius: 50%;

    &:hover {
      color: #fff;
      background: var(--color-ink);
    }
  }
</style>
