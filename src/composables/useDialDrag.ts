import { ref } from 'vue';
import type { Ref } from 'vue';
import { clampNeedle, MAX_NEEDLE } from '@/services/scoring.service';

interface DialGeometry {
  /** Pivot position as a fraction of the element's width and height. */
  pivotX: number;
  pivotY: number;
}

/** Turns pointer and keyboard input on the dial into needle angles. */
export function useDialDrag(
  surface: Ref<SVGSVGElement | null>,
  geometry: DialGeometry,
  isEnabled: () => boolean,
  current: () => number,
  onChange: (angle: number) => void,
) {
  const dragging = ref(false);

  function angleAt(event: PointerEvent): number | null {
    const box = surface.value?.getBoundingClientRect();
    if (!box) return null;
    const dx = event.clientX - (box.left + box.width * geometry.pivotX);
    const dy = event.clientY - (box.top + box.height * geometry.pivotY);
    // Too close to the pivot, the angle swings wildly with tiny movements.
    if (Math.hypot(dx, dy) < box.width * 0.04) return null;
    return clampNeedle(Math.atan2(dx, -dy) * (180 / Math.PI));
  }

  function moveTo(event: PointerEvent): void {
    const angle = angleAt(event);
    if (angle !== null) onChange(angle);
  }

  function onPointerDown(event: PointerEvent): void {
    if (!isEnabled() || event.button !== 0) return;
    dragging.value = true;
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
    moveTo(event);
  }

  function onPointerMove(event: PointerEvent): void {
    if (dragging.value && isEnabled()) moveTo(event);
  }

  function onPointerEnd(): void {
    dragging.value = false;
  }

  function onKeydown(event: KeyboardEvent): void {
    if (!isEnabled()) return;
    const step = event.shiftKey ? 10 : 2;
    const targets: Record<string, number> = {
      ArrowLeft: current() - step,
      ArrowDown: current() - step,
      ArrowRight: current() + step,
      ArrowUp: current() + step,
      PageDown: current() - 10,
      PageUp: current() + 10,
      Home: -MAX_NEEDLE,
      End: MAX_NEEDLE,
    };
    const angle = targets[event.key];
    if (angle === undefined) return;
    event.preventDefault();
    onChange(clampNeedle(angle));
  }

  return { dragging, onPointerDown, onPointerMove, onPointerEnd, onKeydown };
}
