<template>
  <div class="handover">
    <Smartphone :size="72" :stroke-width="1.75" aria-hidden="true" class="device" />
    <h1 ref="heading" tabindex="-1" class="pass">Pass to {{ psychic }}</h1>
    <p class="lead">
      {{ psychic }} is the psychic{{ teamName ? ` for ${teamName}` : '' }}. Everyone else, look away
      until the target is hidden again.
    </p>
    <p v-if="note" class="error-text">{{ note }}</p>
    <button type="button" class="key-primary" @click="emit('ready')">
      I’m {{ psychic }}, show me the target
    </button>
  </div>
</template>

<script setup lang="ts">
  import { Smartphone } from '@lucide/vue';
  import { useScreenHeading } from '@/composables/useScreenHeading';

  defineProps<{ psychic: string; teamName: string | null; note: string | null }>();
  const emit = defineEmits<{ ready: [] }>();
  const { heading } = useScreenHeading();
</script>

<style scoped>
  .handover {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 1.25rem;
    align-items: center;
    justify-content: center;
    padding-block: 1.5rem;
    text-align: center;
  }

  .pass {
    font-size: clamp(2.5rem, 12vw, 5rem);
  }

  .device {
    animation: hand-over 1.1s ease-in-out 2;
  }

  @keyframes hand-over {
    50% {
      transform: translateX(1.75rem) rotate(14deg);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .device {
      animation: none;
    }
  }
</style>
