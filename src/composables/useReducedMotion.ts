/** Checks the system setting at the moment of use, so changing it mid-game takes effect. */
export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
