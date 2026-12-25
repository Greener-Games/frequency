import { onBeforeUnmount } from 'vue';
import { prefersReducedMotion } from '@/composables/useReducedMotion';

const COLOURS = ['#ffc93c', '#f58a3c', '#d92d4a', '#eef4ea', '#4fb7b0'];
const FRAMES = 200;

interface Piece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  spin: number;
  turn: number;
  colour: string;
}

/** Throws paper confetti over the page. Skipped entirely when reduced motion is on. */
export function useConfetti() {
  let canvas: HTMLCanvasElement | null = null;
  let frameId = 0;

  function clear(): void {
    cancelAnimationFrame(frameId);
    canvas?.remove();
    canvas = null;
  }

  function burst(count = 90): void {
    if (prefersReducedMotion()) return;
    clear();
    canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:60';
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    document.body.append(canvas);
    const context = canvas.getContext('2d');
    if (!context) return;

    const { width, height } = canvas;
    const pieces: Piece[] = Array.from({ length: count }, (_, index) => ({
      x: width / 2,
      y: height * 0.55,
      vx: (Math.random() - 0.5) * Math.min(width, 900) * 0.03,
      vy: -(Math.random() * 0.018 + 0.008) * height,
      size: Math.random() * 7 + 6,
      spin: Math.random() * Math.PI,
      turn: (Math.random() - 0.5) * 0.25,
      colour: COLOURS[index % COLOURS.length],
    }));

    let frame = 0;
    const draw = () => {
      frame += 1;
      context.clearRect(0, 0, width, height);
      for (const piece of pieces) {
        piece.vy += height * 0.00035;
        piece.vx *= 0.99;
        piece.x += piece.vx;
        piece.y += piece.vy;
        piece.spin += piece.turn;
        context.save();
        context.translate(piece.x, piece.y);
        context.rotate(piece.spin);
        context.fillStyle = piece.colour;
        context.fillRect(-piece.size / 2, -piece.size / 3, piece.size, piece.size * 0.66);
        context.restore();
      }
      if (frame < FRAMES) frameId = requestAnimationFrame(draw);
      else clear();
    };
    draw();
  }

  onBeforeUnmount(clear);
  return { burst };
}
