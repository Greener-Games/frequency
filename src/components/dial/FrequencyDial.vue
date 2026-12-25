<template>
  <div class="dial">
    <!-- The rule can't see that the handlers only act while the role is "slider". -->
    <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
    <svg
      ref="surface"
      viewBox="0 0 500 284"
      class="dial-face"
      :class="{ 'is-interactive': interactive, 'is-dragging': dragging }"
      :role="interactive ? 'slider' : undefined"
      v-bind="sliderAttributes"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerEnd"
      @pointercancel="onPointerEnd"
      @keydown="onKeydown"
    >
      <defs>
        <clipPath :id="clipId">
          <path :d="halfDisc(RADIUS)" />
        </clipPath>
      </defs>

      <path :d="halfDisc(RADIUS + 9)" class="rim" />
      <rect x="1" y="250" width="498" height="13" rx="4" class="rim" />

      <g :clip-path="`url(#${clipId})`">
        <path :d="halfDisc(RADIUS)" class="paper" />
        <line
          v-for="tick in ticks"
          :key="tick.angle"
          v-bind="tick.line"
          class="tick"
          :class="{ 'is-major': tick.major }"
        />

        <g v-if="target !== null" :transform="`rotate(${target} 250 250)`">
          <g v-for="zone in zones" :key="zone.from">
            <path :d="wedge(zone.from, zone.to)" :class="`zone-${zone.points}`" />
            <text
              v-bind="zone.label"
              class="zone-label"
              :class="{ 'is-hot': zone.points === 4 }"
              :transform="`rotate(${zone.middle} ${zone.label.x} ${zone.label.y})`"
            >
              {{ zone.points }}
            </text>
          </g>
        </g>

        <g class="shutter" :class="{ 'is-open': open }">
          <path :d="halfDisc(RADIUS + 4)" class="shutter-plate" />
          <path v-for="r in SHUTTER_RINGS" :key="r" :d="arc(r)" class="shutter-ring" />
        </g>

        <path v-if="betSector" :d="betSector" class="bet-sector" />
      </g>

      <g v-if="showNeedle" class="needle" :transform="`rotate(${needle} 250 250)`">
        <line x1="250" y1="250" x2="250" y2="34" class="needle-outline" />
        <line x1="250" y1="250" x2="250" y2="34" class="needle-core" />
        <circle v-if="interactive" cx="250" cy="62" r="17" class="needle-grip" />
        <path v-if="interactive" d="M245 56l-6 6 6 6M255 56l6 6-6 6" class="needle-arrows" />
      </g>

      <circle cx="250" cy="252" r="25" class="hub" />
      <circle cx="250" cy="252" r="8" class="hub-cap" />
    </svg>

    <div class="concepts" :class="{ 'is-blank': !card.left && !card.right }">
      <p class="concept">
        <ArrowLeft :size="22" :stroke-width="3" aria-hidden="true" />
        <span class="sr-only">Left end: </span>{{ card.left || 'Left end' }}
      </p>
      <p class="concept is-end">
        <span class="sr-only">Right end: </span>{{ card.right || 'Right end' }}
        <ArrowRight :size="22" :stroke-width="3" aria-hidden="true" />
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref, useId } from 'vue';
  import { ArrowLeft, ArrowRight } from '@lucide/vue';
  import type { Side, SpectrumCard } from '@/types/game';
  import { useDialDrag } from '@/composables/useDialDrag';
  import { useSound } from '@/composables/useSound';
  import { angleToPercent, describeAngle, ZONE_HALF_WIDTH } from '@/services/scoring.service';

  const props = defineProps<{
    card: SpectrumCard;
    needle: number;
    /** Null keeps the target out of the page altogether while people guess. */
    target: number | null;
    open: boolean;
    showNeedle: boolean;
    interactive?: boolean;
    bet?: Side | null;
  }>();

  const emit = defineEmits<{ 'update:needle': [angle: number] }>();

  const RADIUS = 238;
  const SHUTTER_RINGS = [80, 120, 160, 200];
  const clipId = `dial-${useId()}`;

  const sound = useSound();
  const surface = ref<SVGSVGElement | null>(null);
  let lastDetent = 0;

  const { dragging, onPointerDown, onPointerMove, onPointerEnd, onKeydown } = useDialDrag(
    surface,
    { pivotX: 0.5, pivotY: 250 / 284 },
    () => props.interactive,
    () => props.needle,
    (angle) => {
      emit('update:needle', angle);
      const detent = Math.round(angle / 3);
      if (detent === lastDetent) return;
      lastDetent = detent;
      sound.tick(620 + Math.abs(angle) * 2.5);
    },
  );

  const sliderAttributes = computed(() => {
    if (!props.interactive) return { 'aria-hidden': true };
    return {
      tabindex: 0,
      'aria-label': `Dial, from ${props.card.left} to ${props.card.right}`,
      'aria-valuemin': -100,
      'aria-valuemax': 100,
      'aria-valuenow': angleToPercent(props.needle),
      'aria-valuetext': describeAngle(props.needle, props.card),
    };
  });

  function point(radius: number, angle: number): { x: number; y: number } {
    const radians = (angle * Math.PI) / 180;
    return {
      x: Number((250 + radius * Math.sin(radians)).toFixed(2)),
      y: Number((250 - radius * Math.cos(radians)).toFixed(2)),
    };
  }

  function arc(radius: number): string {
    return `M${250 - radius} 250A${radius} ${radius} 0 0 1 ${250 + radius} 250`;
  }

  function halfDisc(radius: number): string {
    return `${arc(radius)}Z`;
  }

  function wedge(from: number, to: number): string {
    const start = point(RADIUS, from);
    const end = point(RADIUS, to);
    return `M250 250L${start.x} ${start.y}A${RADIUS} ${RADIUS} 0 0 1 ${end.x} ${end.y}Z`;
  }

  const ticks = Array.from({ length: 35 }, (_, index) => {
    const angle = index * 5 - 85;
    const major = angle % 15 === 0;
    const inner = point(major ? 212 : 222, angle);
    const outer = point(RADIUS, angle);
    return { angle, major, line: { x1: inner.x, y1: inner.y, x2: outer.x, y2: outer.y } };
  });

  const { 4: hot, 3: warm, 2: edge } = ZONE_HALF_WIDTH;
  const zones = (
    [
      [-edge, -warm, 2],
      [-warm, -hot, 3],
      [-hot, hot, 4],
      [hot, warm, 3],
      [warm, edge, 2],
    ] as const
  ).map(([from, to, points]) => {
    const middle = (from + to) / 2;
    return { from, to, points, middle, label: point(192, middle) };
  });

  const betSector = computed(() => {
    if (!props.bet) return null;
    return props.bet === 'left' ? wedge(-90, props.needle) : wedge(props.needle, 90);
  });
</script>

<style scoped>
  .dial {
    width: 100%;
    margin-inline: auto;
  }

  .dial-face {
    display: block;
    width: 100%;
    height: auto;
    border-radius: 1rem;
    user-select: none;
  }

  .is-interactive {
    cursor: grab;
    touch-action: none;
  }

  .is-dragging {
    cursor: grabbing;
  }

  .rim,
  .hub {
    fill: var(--color-ink);
  }

  .paper,
  .hub-cap {
    fill: var(--color-paper);
  }

  .tick {
    stroke: var(--color-ink);
    stroke-width: 1.5;
    opacity: 0.45;

    &.is-major {
      stroke-width: 3;
    }
  }

  .zone-4 {
    fill: var(--color-zone-4);
  }

  .zone-3 {
    fill: var(--color-zone-3);
  }

  .zone-2 {
    fill: var(--color-zone-2);
  }

  .zone-label {
    font-family: var(--font-display);
    font-size: 25px;
    text-anchor: middle;
    dominant-baseline: central;
    fill: var(--color-ink);

    &.is-hot {
      fill: #fff;
    }
  }

  .shutter {
    transform-origin: 250px 250px;
    transition: transform 0.7s cubic-bezier(0.6, 0, 0.2, 1);

    &.is-open {
      transform: rotate(180deg);
    }
  }

  .shutter-plate {
    fill: color-mix(in srgb, var(--color-ground) 55%, var(--color-ink));
  }

  .shutter-ring {
    fill: none;
    stroke: rgb(255 255 255 / 13%);
    stroke-width: 3;
  }

  .bet-sector {
    fill: var(--color-sun);
    opacity: 0.35;
  }

  .needle-outline {
    stroke: var(--color-ink);
    stroke-width: 13;
    stroke-linecap: round;
  }

  .needle-core {
    stroke: #fff;
    stroke-width: 6;
    stroke-linecap: round;
  }

  .needle-grip {
    fill: var(--color-sun);
    stroke: var(--color-ink);
    stroke-width: 4;
  }

  .needle-arrows {
    fill: none;
    stroke: var(--color-ink);
    stroke-width: 3.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .concepts {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1rem;
    margin-block-start: 0.5rem;
  }

  .concept {
    display: flex;
    gap: 0.4rem;
    align-items: flex-start;
    font-family: var(--font-display);
    font-size: clamp(1.25rem, 5.4vw, 2rem);
    line-height: 1.05;
    text-wrap: balance;

    & svg {
      flex-shrink: 0;
      margin-block-start: 0.2rem;
    }

    &.is-end {
      justify-content: flex-end;
      text-align: end;
    }
  }

  .is-blank {
    opacity: 0.7;
  }
</style>
