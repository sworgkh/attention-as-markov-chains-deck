/**
 * Canonical toy example used across the deck: "the cat chased the mouse".
 *
 * The attention matrix below is row-stochastic (each row sums to 1) and was
 * tuned so the talk's key narrative beats fall out of the *real* math:
 *
 *   - After ONE step (uniform start), `mouse` looks most important
 *     (it receives the most direct attention).
 *   - At the STEADY STATE, `cat` overtakes `mouse` — because the tokens that
 *     attend `cat` (chased, mouse) are themselves heavily attended. That is the
 *     recursive / PageRank-style importance the paper is about.
 *   - The two `the` tokens stay lowest throughout.
 *   - Convergence ratio gives a second eigenvalue λ₂ ≈ 0.37.
 *
 * All numbers shown in the slides are computed from POWER_ITERATION below, so
 * the visuals never contradict the math.
 */

export interface Token {
  /** Stable index in the sentence (0..4). */
  index: number;
  /** Display text. */
  text: string;
  /** Grammatical role, used only for optional annotation. */
  role: "det" | "subject" | "verb" | "object";
}

export const TOKENS: Token[] = [
  { index: 0, text: "the", role: "det" },
  { index: 1, text: "cat", role: "subject" },
  { index: 2, text: "chased", role: "verb" },
  { index: 3, text: "the", role: "det" },
  { index: 4, text: "mouse", role: "object" },
];

export const SENTENCE = "the cat chased the mouse";

/**
 * Attention matrix A[i][j] = probability that token i attends to token j.
 * Row i is token i's softmax-normalized attention distribution.
 */
export const ATTENTION: number[][] = [
  [0.05, 0.2, 0.0, 0.05, 0.7], // the(0)  -> mostly mouse
  [0.05, 0.05, 0.5, 0.05, 0.35], // cat    -> chased, mouse
  [0.05, 0.5, 0.05, 0.05, 0.35], // chased -> cat, mouse
  [0.05, 0.05, 0.05, 0.05, 0.8], // the(3)  -> mostly mouse
  [0.05, 0.55, 0.35, 0.0, 0.05], // mouse  -> cat, chased (funnels to subject)
];

const N = TOKENS.length;

/** One step of the chain: v' = v · A, renormalized to sum to 1. */
export function stepChain(v: number[], A: number[][] = ATTENTION): number[] {
  const out = new Array(N).fill(0);
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) out[j] += v[i] * A[i][j];
  }
  const sum = out.reduce((a, b) => a + b, 0);
  return out.map((x) => x / sum);
}

/**
 * Power iteration from a uniform start.
 * Returns the full history: history[0] = uniform, history[k] = after k steps.
 */
export function powerIteration(steps: number, A: number[][] = ATTENTION): number[][] {
  let v = new Array(N).fill(1 / N);
  const history = [v.slice()];
  for (let k = 0; k < steps; k++) {
    v = stepChain(v, A);
    history.push(v.slice());
  }
  return history;
}

/** L1 distance between two distributions (the "Δ" readout in slide 4). */
export function l1Delta(a: number[], b: number[]): number {
  return a.reduce((acc, x, i) => acc + Math.abs(x - b[i]), 0);
}

export const POWER_ITERATION = powerIteration(40);
/** Distribution after exactly one step (slide 5's "n=1" snapshot). */
export const ONE_STEP = POWER_ITERATION[1];
/** Settled distribution = TokenRank (slide 5's steady state). */
export const STEADY_STATE = POWER_ITERATION[POWER_ITERATION.length - 1];

/** Token indices sorted high→low by a distribution (ties broken by index). */
export function rankingOf(dist: number[]): number[] {
  return TOKENS.map((t) => t.index).sort((a, b) =>
    dist[b] - dist[a] || a - b,
  );
}
