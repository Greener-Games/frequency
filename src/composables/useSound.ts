import * as audio from '@/services/audio.service';
import { useSettingsStore } from '@/stores/settings.store';
import type { Points } from '@/types/game';

/** Plays sounds only while the player has them switched on. */
export function useSound() {
  const settings = useSettingsStore();

  function ifOn(play: () => void): void {
    if (settings.soundOn) play();
  }

  return {
    tick: (pitch?: number) => ifOn(() => audio.playTick(pitch)),
    shutter: () => ifOn(audio.playShutter),
    fanfare: (points: Points) => ifOn(() => audio.playFanfare(points)),
  };
}
