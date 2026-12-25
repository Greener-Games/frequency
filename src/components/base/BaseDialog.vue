<template>
  <dialog
    ref="dialog"
    closedby="any"
    :aria-labelledby="titleId"
    class="sheet"
    @close="open = false"
  >
    <div class="sheet-body">
      <div class="flex items-start justify-between gap-4">
        <h2 :id="titleId">{{ title }}</h2>
        <button type="button" class="icon-key -me-2 -mt-2" aria-label="Close" @click="open = false">
          <X aria-hidden="true" />
        </button>
      </div>
      <slot />
    </div>
  </dialog>
</template>

<script setup lang="ts">
  import { onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';
  import { X } from '@lucide/vue';

  defineProps<{ title: string }>();
  const open = defineModel<boolean>({ required: true });

  const dialog = ref<HTMLDialogElement | null>(null);
  const titleId = useId();

  watch(open, (isOpen) => {
    if (isOpen && !dialog.value?.open) dialog.value?.showModal();
    if (!isOpen && dialog.value?.open) dialog.value.close();
  });

  // Safari has no closedby support yet, so tapping the backdrop needs a hand there.
  function closeFromBackdrop(event: MouseEvent): void {
    if (!dialog.value || event.target !== dialog.value) return;
    const box = dialog.value.getBoundingClientRect();
    const inside =
      event.clientX >= box.left &&
      event.clientX <= box.right &&
      event.clientY >= box.top &&
      event.clientY <= box.bottom;
    if (!inside) open.value = false;
  }

  onMounted(() => {
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dialog.value?.addEventListener('click', closeFromBackdrop);
    }
  });
  onBeforeUnmount(() => dialog.value?.removeEventListener('click', closeFromBackdrop));
</script>

<style scoped>
  .sheet {
    width: min(38rem, calc(100vw - 2rem));
    max-height: calc(100dvh - 2rem);
    padding: 0;
    margin: auto;
    overflow: auto;
    overscroll-behavior: contain;
    color: var(--color-ink);
    background: var(--color-paper);
    border: 4px solid var(--color-ink);
    border-radius: 1.25rem;

    &::backdrop {
      overflow: hidden;
      overscroll-behavior: contain;
      background: rgb(29 22 56 / 75%);
    }
  }

  .sheet-body {
    padding: 1.5rem;
  }
</style>
