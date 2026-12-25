import { onBeforeUnmount, onMounted } from 'vue';
import { logger } from '@/utils/logger';

/** Keeps the screen on while people argue about a clue. Quietly does nothing where unsupported. */
export function useWakeLock(): void {
  let lock: WakeLockSentinel | null = null;
  let active = true;

  async function request(): Promise<void> {
    if (!('wakeLock' in navigator) || document.visibilityState !== 'visible') return;
    try {
      const sentinel = await navigator.wakeLock.request('screen');
      if (active) lock = sentinel;
      else await sentinel.release();
    } catch (error) {
      // Refused on low battery, for example. The game plays fine without it.
      logger.debug('Screen wake lock unavailable.', error);
    }
  }

  // The browser drops the lock whenever the tab is hidden, so ask again on return.
  const onVisibilityChange = () => void request();

  onMounted(() => {
    void request();
    document.addEventListener('visibilitychange', onVisibilityChange);
  });

  onBeforeUnmount(() => {
    active = false;
    document.removeEventListener('visibilitychange', onVisibilityChange);
    void lock?.release();
  });
}
