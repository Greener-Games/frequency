import { nextTick, onMounted, ref } from 'vue';
import router from '@/router';

/** Moves focus to a screen's heading, so keyboard and screen reader users land in the new content. */
export function useScreenHeading() {
  const heading = ref<HTMLHeadingElement | null>(null);

  async function focusHeading(): Promise<void> {
    await nextTick();
    heading.value?.focus({ preventScroll: true });
  }

  onMounted(() => {
    // On the very first page load the browser already starts in the right place.
    if (router.options.history.state.back) void focusHeading();
  });

  return { heading, focusHeading };
}
