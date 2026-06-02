/**
 * Minimal-scientific visual language for the deck.
 * One accent (blue) for "attention/flow", one warm highlight (amber) for
 * "importance/winner". Everything else is restrained ink-on-near-black.
 */

export const colors = {
  // Backgrounds
  bg: "#0a0e16",
  bgGradientTop: "#0e1320",
  bgGradientBottom: "#070a11",
  surface: "#11151f",
  surfaceRaised: "#161b27",
  border: "#232a3a",

  // Text
  text: "#eef2f8",
  textSecondary: "#9aa4b2",
  textMuted: "#5b6577",

  // Accents (use sparingly)
  accent: "#5b8cff", // attention / flow
  accentSoft: "#3a5fb0",
  accentGlow: "rgba(91, 140, 255, 0.45)",
  highlight: "#ffb454", // importance / TokenRank winner
  highlightGlow: "rgba(255, 180, 84, 0.40)",

  // Semantic
  good: "#4ec98b",
  bad: "#ff6b6b",
} as const;

export const fonts = {
  sans: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  mono: '"SF Mono", ui-monospace, "JetBrains Mono", Menlo, Consolas, monospace',
} as const;

/** Type scale in px (1920x1080 canvas). */
export const type = {
  display: 104,
  h1: 72,
  h2: 52,
  h3: 38,
  body: 32,
  small: 24,
  caption: 19,
} as const;

export const space = {
  gutter: 120, // standard slide horizontal padding
  gap: 40,
} as const;

/** Standard full-slide background fill. */
export const slideBackground = `radial-gradient(120% 120% at 50% 0%, ${colors.bgGradientTop} 0%, ${colors.bgGradientBottom} 70%)`;
