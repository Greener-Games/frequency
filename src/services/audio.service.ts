import type { Points } from '@/types/game';

/** Every sound is synthesised, so there are no audio files to download or license. */

const TICK_GAP_SECONDS = 0.035;

const FANFARES: Record<Points, number[]> = {
  4: [523.25, 659.25, 783.99, 1046.5],
  3: [440, 554.37, 659.25],
  2: [392, 493.88],
  0: [246.94, 207.65],
};

let context: AudioContext | null = null;
let lastTick = 0;

function getContext(): AudioContext | null {
  if (typeof AudioContext === 'undefined') return null;
  context ??= new AudioContext();
  if (context.state === 'suspended') void context.resume();
  return context;
}

function playNote(
  audio: AudioContext,
  options: { from: number; to?: number; start: number; length: number; volume: number },
  type: OscillatorType,
): void {
  const { from, to, start, length, volume } = options;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(from, start);
  if (to) oscillator.frequency.exponentialRampToValueAtTime(to, start + length);
  gain.gain.setValueAtTime(0.001, start);
  gain.gain.linearRampToValueAtTime(volume, start + Math.min(0.02, length / 4));
  gain.gain.exponentialRampToValueAtTime(0.001, start + length);
  oscillator.connect(gain).connect(audio.destination);
  oscillator.start(start);
  oscillator.stop(start + length + 0.02);
}

/** Plays the detent click of a mechanical dial. Rate-limited so fast drags don't buzz. */
export function playTick(pitch = 680): void {
  const audio = getContext();
  if (!audio || audio.currentTime - lastTick < TICK_GAP_SECONDS) return;
  lastTick = audio.currentTime;
  const start = audio.currentTime;
  playNote(audio, { from: pitch, to: 180, start, length: 0.03, volume: 0.12 }, 'triangle');
}

/** Plays the shutter sweeping across the dial. */
export function playShutter(): void {
  const audio = getContext();
  if (!audio) return;
  const start = audio.currentTime;
  const length = Math.floor(audio.sampleRate * 0.45);
  const buffer = audio.createBuffer(1, length, audio.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    samples[i] = (Math.random() * 2 - 1) * Math.exp(-i / (audio.sampleRate * 0.16));
  }
  const noise = audio.createBufferSource();
  noise.buffer = buffer;
  const filter = audio.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 2.2;
  filter.frequency.setValueAtTime(320, start);
  filter.frequency.exponentialRampToValueAtTime(1100, start + 0.35);
  const gain = audio.createGain();
  gain.gain.setValueAtTime(0.22, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + 0.44);
  noise.connect(filter).connect(gain).connect(audio.destination);
  noise.start(start);
}

/** Plays a short tune that gets brighter with a better score. */
export function playFanfare(points: Points): void {
  const audio = getContext();
  if (!audio) return;
  FANFARES[points].forEach((from, index) => {
    const start = audio.currentTime + index * 0.09;
    playNote(audio, { from, start, length: 0.34, volume: 0.14 }, 'triangle');
  });
}
