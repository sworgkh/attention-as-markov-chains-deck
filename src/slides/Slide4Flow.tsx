import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { colors, fonts, type } from "../theme";
import { TOKENS, POWER_ITERATION, powerIteration, l1Delta } from "../data/toyMatrix";
import { ParkedMatrix, SHELF } from "../components/ParkedMatrix";

/**
 * Slide 4 — "Follow the flow: take more than one step" (centerpiece).
 *
 * Beats:
 *  1) start from the n=1 distribution — "why stop at one step?"
 *  2) step the chain repeatedly — lines plot and wobble, Δ shrinking
 *  3) the lines flatten into a plateau — Δ < 0.001 → "settled" badge
 *  4) split-screen: a structureless random matrix flatlines to uniform instantly,
 *     beside the real one that forms meaningful clusters — bouncing filters noise.
 *
 * All curves are the real power iteration of the toy matrix (and a noise matrix).
 */

const clampI = (f: number, r: number[], o: number[]) =>
  interpolate(f, r, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const STEPS_MAX = 14;
const MAX_Y = 0.5;
const SETTLED = 0.001;

// Distinct color per token for the line chart.
const TCOLOR = ["#6b7280", colors.accent, colors.good, "#8b93a3", colors.highlight];

// A structureless ("random") attention matrix: every row ≈ uniform, so its walk
// is already at the uniform stationary and the lines stay flat/bunched.
const NOISE = [
  [0.22, 0.19, 0.21, 0.2, 0.18],
  [0.19, 0.21, 0.2, 0.2, 0.2],
  [0.21, 0.2, 0.19, 0.2, 0.2],
  [0.2, 0.2, 0.21, 0.19, 0.2],
  [0.18, 0.2, 0.19, 0.21, 0.22],
];
const NOISE_ITER = powerIteration(STEPS_MAX, NOISE);

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

const ConvergenceChart = ({
  box,
  history,
  steps,
  title,
  titleColor,
}: {
  box: Box;
  history: number[][];
  steps: number; // fractional number of iterations revealed
  title: string;
  titleColor: string;
}) => {
  const plotX = (k: number) => box.x + (k / STEPS_MAX) * box.w;
  const plotY = (p: number) => box.y + box.h - (p / MAX_Y) * box.h;

  const whole = Math.floor(steps);
  const frac = steps - whole;

  // Build a polyline for each token up to the revealed step (+ fractional tip).
  const linePoints = (i: number) => {
    const pts: Array<[number, number]> = [];
    for (let k = 0; k <= Math.min(whole, history.length - 1); k++) {
      pts.push([plotX(k), plotY(history[k][i])]);
    }
    if (frac > 0 && whole + 1 < history.length) {
      const p = lerp(history[whole][i], history[whole + 1][i], frac);
      pts.push([plotX(whole + frac), plotY(p)]);
    }
    return pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  };

  const sIdx = Math.max(1, Math.min(whole, history.length - 1));
  const delta = l1Delta(history[sIdx], history[sIdx - 1]);
  const settled = steps >= 2 && delta < SETTLED;

  return (
    <g>
      {/* panel */}
      <rect x={box.x - 24} y={box.y - 46} width={box.w + 70} height={box.h + 120} rx={16} fill={colors.surface} opacity={0.5} />
      {/* axes */}
      <line x1={box.x} y1={box.y + box.h} x2={box.x + box.w + 30} y2={box.y + box.h} stroke={colors.border} strokeWidth={2} />
      <line x1={box.x} y1={box.y - 10} x2={box.x} y2={box.y + box.h} stroke={colors.border} strokeWidth={2} />

      {/* lines */}
      {TOKENS.map((_t, i) => (
        <polyline key={i} points={linePoints(i)} fill="none" stroke={TCOLOR[i]} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />
      ))}
      {/* current-value dots at the leading edge (labels live in the shared legend) */}
      {TOKENS.map((_t, i) => {
        const p = whole + 1 < history.length ? lerp(history[whole][i], history[whole + 1][i], frac) : history[Math.min(whole, history.length - 1)][i];
        return <circle key={`d-${i}`} cx={plotX(steps)} cy={plotY(p)} r={5} fill={TCOLOR[i]} />;
      })}

      {/* title */}
      <text x={box.x} y={box.y - 18} fill={titleColor} fontSize={26} fontFamily={fonts.sans} fontWeight={700}>
        {title}
      </text>
      {/* Δ readout */}
      <text x={box.x + box.w - 60} y={box.y - 18} fill={settled ? colors.good : colors.textSecondary} fontSize={24} fontFamily={fonts.mono} textAnchor="end">
        {settled ? "settled ✓" : `Δ = ${delta.toFixed(4)}`}
      </text>
      {/* x-axis label */}
      <text x={box.x + box.w / 2} y={box.y + box.h + 40} fill={colors.textMuted} fontSize={20} fontFamily={fonts.sans} textAnchor="middle">
        iteration →
      </text>
    </g>
  );
};

export const Slide4Flow = () => {
  const frame = useCurrentFrame();

  const headlineIn = clampI(frame, [2, 22], [0, 1]);
  // One continuous convergence: hold at n=1 (beat 1), then animate straight to
  // the plateau in a single sweep (beat 2). No intermediate hold.
  const steps = interpolate(
    frame,
    [10, 45, 60, 240],
    [0, 1, 1, STEPS_MAX],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const splitP = clampI(frame, [266, 300], [0, 1]); // single → split
  const splitSteps = clampI(frame, [285, 360], [0, STEPS_MAX]);

  const captions: Array<{ text: string; win: number[] }> = [
    { text: "Why stop at one step?", win: [6, 24, 55, 70] },
    { text: "Step the chain — the values move, then settle into a plateau.", win: [64, 82, 250, 264] },
    { text: "No structure? The walk just flatlines.", win: [300, 318, 600, 620] },
  ];

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(120% 120% at 50% 0%, ${colors.bgGradientTop} 0%, ${colors.bgGradientBottom} 70%)`,
        color: colors.text,
        fontFamily: fonts.sans,
      }}
    >
      {captions.map((c, i) => {
        const [a, b, cc, d] = c.win;
        const op = Math.min(clampI(frame, [a, b], [0, 1]), clampI(frame, [cc, d], [1, 0]));
        return (
          <div key={i} style={{ position: "absolute", top: 110, width: "100%", textAlign: "center", fontSize: type.h2, fontWeight: 700, opacity: op }}>
            {c.text}
          </div>
        );
      })}

      {/* Shared color legend */}
      <div
        style={{
          position: "absolute",
          top: 210,
          width: "100%",
          display: "flex",
          justifyContent: "center",
          gap: 28,
          opacity: headlineIn,
        }}
      >
        {TOKENS.map((t, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 9, fontSize: type.small, color: colors.textSecondary }}>
            <span style={{ width: 22, height: 5, borderRadius: 3, background: TCOLOR[i] }} />
            {t.text}
            {i === 0 ? <span style={{ color: colors.textMuted }}>(1)</span> : i === 3 ? <span style={{ color: colors.textMuted }}>(2)</span> : null}
          </div>
        ))}
      </div>

      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, opacity: headlineIn }}>
        {/* Single (real) chart for beats 1–3 */}
        <g opacity={1 - splitP}>
          <ConvergenceChart
            box={{ x: 520, y: 320, w: 1000, h: 420 }}
            history={POWER_ITERATION}
            steps={steps}
            title="the cat chased the mouse"
            titleColor={colors.text}
          />
        </g>

        {/* Split-screen for beat 4 */}
        {splitP > 0 && (
          <g opacity={splitP}>
            <ConvergenceChart
              box={{ x: 230, y: 360, w: 620, h: 380 }}
              history={POWER_ITERATION}
              steps={splitSteps}
              title="structured (real attention)"
              titleColor={colors.good}
            />
            <ConvergenceChart
              box={{ x: 1090, y: 360, w: 620, h: 380 }}
              history={NOISE_ITER}
              steps={splitSteps}
              title="random (no structure)"
              titleColor={colors.bad}
            />
          </g>
        )}
      </svg>

      {/* Closing line for the noise comparison */}
      <div
        style={{
          position: "absolute",
          bottom: 70,
          width: "100%",
          textAlign: "center",
          fontSize: type.h3,
          color: colors.textSecondary,
          opacity: clampI(frame, [330, 360], [0, 1]),
        }}
      >
        Bouncing the chain is a <span style={{ color: colors.highlight, fontWeight: 700 }}>noise filter you got for free</span>.
      </div>

      {/* What the Δ readout means (single-chart phase) */}
      <div
        style={{
          position: "absolute",
          top: 772,
          width: "100%",
          textAlign: "center",
          fontSize: type.small,
          color: colors.textMuted,
          opacity: (1 - splitP) * clampI(frame, [70, 110], [0, 1]),
        }}
      >
        each line is one token's probability · <span style={{ color: colors.textSecondary }}>Δ</span> = how much they moved this step — Δ → 0 means settled
      </div>

      {/* Continuity anchor: the attention matrix carried from Slide 3, parked on the shelf */}
      <ParkedMatrix cx={SHELF.cx} cy={SHELF.cy} scale={SHELF.scale} label />
    </AbsoluteFill>
  );
};
