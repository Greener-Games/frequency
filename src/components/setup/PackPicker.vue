<template>
  <fieldset>
    <legend class="font-display mb-1 text-2xl">Card packs</legend>
    <p class="soft mb-3">{{ settings.deck.length }} cards in the deck.</p>
    <div class="packs">
      <label v-for="pack in CARD_PACKS" :key="pack.id" class="pack">
        <input v-model="settings.packIds" type="checkbox" class="box" :value="pack.id" />
        <span>
          <span class="font-bold">{{ pack.name }}</span>
          <span class="block">{{ pack.blurb }}</span>
        </span>
      </label>
    </div>
  </fieldset>
</template>

<script setup lang="ts">
  import { CARD_PACKS } from '@/data/packs';
  import { useSettingsStore } from '@/stores/settings.store';

  const settings = useSettingsStore();
</script>

<style scoped>
  .packs {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(15rem, 100%), 1fr));
    gap: 0.25rem 1.5rem;
  }

  .pack {
    display: flex;
    gap: 0.85rem;
    align-items: flex-start;
    padding-block: 0.6rem;
    line-height: 1.3;
  }

  .box {
    flex-shrink: 0;
    width: 1.6rem;
    height: 1.6rem;
  }
</style>
