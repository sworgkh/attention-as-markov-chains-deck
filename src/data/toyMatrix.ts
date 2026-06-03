/**
 * Canonical toy example used across the deck: "the cat chased the mouse".
 *
 * The attention matrix below is row-stochastic (each row sums to 1). It is the
 * canonical toy matrix from the build doc (Data §3) and the paper's numbers:
 *
 *   - After ONE step (uniform start): [.15, .26, .19, .10, .30] → `mouse` leads
 *     (it receives the most direct attention).
 *   - At the STEADY STATE (TokenRank): [.131, .294, .229, .067, .280] → `cat`
 *     overtakes `mouse`, because the tokens that attend `cat` are themselves
 *     heavily attended (recursive / PageRank-style importance).
 *   - The two `the` tokens stay lowest throughout. λ₂ ≈ 0.37; settles by ~iter 7.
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
  [0.45, 0.3, 0.1, 0.05, 0.1], // the(0)
  [0.1, 0.4, 0.3, 0.05, 0.15], // cat
  [0.05, 0.4, 0.1, 0.05, 0.4], // chased -> cat, mouse
  [0.05, 0.05, 0.1, 0.3, 0.5], // the(3) -> mouse
  [0.1, 0.15, 0.35, 0.05, 0.35], // mouse -> chased, cat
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
