/** Shared easing + motion helpers for the deck (used by the Deck transition layer). */

/** Smooth accel→decel. cubic in-out. */
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Decelerate into rest. cubic out. */
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/** Honor the OS "reduce motion" setting — transitions fall back to a fast fade. */
export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Linear interpolation. */
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
