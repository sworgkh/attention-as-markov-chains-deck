import { AbsoluteFill, useCurrentFrame, interpolate, Easing } from "remotion";
import { colors, fonts, type } from "../theme";
import { TOKENS, ATTENTION, POWER_ITERATION, STEADY_STATE, ONE_STEP, rankingOf, l1Delta } from "../data/toyMatrix";
import { MiniHeatmap, HEAT } from "../components/MiniHeatmap";

/**
 * "The Walk" — Shot 5. The fused grid becomes a Markov chain and we walk it:
 *   1) grid → chain (nodes + weighted edges)
 *   2) a walker + the state-vector bars appear (start uniform)
 *   3) power iteration v←vᵀA: walker hops, bars update, Δ shrinks — decelerating
 *   4) plateau → "settled = TokenRank"; bars re-sort to a podium (cat overtakes mouse)
 */

const clampI = (f: number, r: number[], o: number[]) =>
  interpolate(f, r, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const easeOut = (f: number, r: number[], o: number[]) =>
  interpolate(f, r, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const GX = 620;
const GY = 560;
const GR = 235;
const NODE_X = (i: number) => GX + GR * Math.cos(-Math.PI / 2 + (i * 2 * Math.PI) / 5);
const NODE_Y = (i: number) => GY + GR * Math.sin(-Math.PI / 2 + (i * 2 * Math.PI) / 5);
const TOKS = TOKENS.map((t) => t.text);

const STEPS = 13;
const HOPS = [4, 1, 2, 4, 1, 4, 2, 1, 4, 1, 2, 1, 1]; // illustrative high-prob walk
const rankSteady = rankingOf(STEADY_STATE);

// Bar panel (right)
const BAR_X = 1150;
const BAR_MAX = 430; // px at v = 0.32
const ROW0 = 320;
const ROW_H = 92;

export const SlideWalk = () => {
  const frame = useCurrentFrame();

  const morph = clampI(frame, [10, 92], [0, 1]); // master: chain built (word-flight ~15% slower)
  // The matrix becomes the chain: each token word flies from its row to its
  // node circle, the rest of the matrix fades, and the edges build — in parallel.
  const wordMove = easeOut(frame, [16, 84], [0, 1]);
  const cellFade = clampI(frame, [24, 82], [0, 1]);
  const circlesIn = clampI(frame, [36, 92], [0, 1]);
  const edgeDraw = clampI(frame, [48, 100], [0, 1]);
  const walkerIn = clampI(frame, [112, 140], [0, 1]);
  const barsIn = clampI(frame, [120, 150], [0, 1]);
  const stepF = STEPS * easeOut(frame, [180, 316], [0, 1]); // decelerating power iteration
  const settled = clampI(frame, [322, 354], [0, 1]);
  const reorder = clampI(frame, [346, 400], [0, 1]); // bars re-sort to podium

  // current state vector (interpolated between integer steps)
  const whole = Math.min(STEPS, Math.floor(stepF));
  const frac = Math.min(1, stepF - whole);
  const v = ATTENTION.map((_, i) => lerp(POWER_ITERATION[whole][i], POWER_ITERATION[Math.min(STEPS, whole + 1)][i], frac));
  const delta = l1Delta(POWER_ITERATION[Math.max(1, whole)], POWER_ITERATION[Math.max(0, whole - 1)]);

  // walker position
  const hopIdx = Math.min(HOPS.length - 1, whole);
  const fromNode = whole === 0 ? 4 : HOPS[Math.max(0, hopIdx - 1)];
  const toNode = HOPS[hopIdx];
  const wx = lerp(NODE_X(fromNode), NODE_X(toNode), frac);
  const wy = lerp(NODE_Y(fromNode), NODE_Y(toNode), frac);

  const captions: Array<{ text: string; win: number[] }> = [
    { text: "The matrix is a Markov chain. Let's walk it.", win: [12, 32, 108, 120] },
    { text: "Start anywhere — the bars are the odds of where you are.", win: [120, 140, 174, 186] },
    { text: "Step, step, step… the odds move less and less, then stop.", win: [188, 208, 320, 332] },
    { text: "Settled = TokenRank. cat overtakes mouse — recursive importance.", win: [336, 356, 600, 620] },
  ];

  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 120% at 50% 0%, ${colors.bgGradientTop} 0%, ${colors.bgGradientBottom} 70%)`, color: colors.text, fontFamily: fonts.sans }}>
      {captions.map((c, i) => {
        const [a, b, cc, d] = c.win;
        const op = Math.min(clampI(frame, [a, b], [0, 1]), clampI(frame, [cc, d], [1, 0]));
        return (
          <div key={i} style={{ position: "absolute", top: 96, width: "100%", textAlign: "center", padding: "0 140px", fontSize: type.h3, fontWeight: 700, opacity: op, zIndex: 20 }}>
            {c.text}
          </div>
        );
      })}

      {/* matrix cells (+ column labels) fade out as the words leave */}
      <div style={{ opacity: 1 - cellFade }}>
        <MiniHeatmap cells={ATTENTION} cx={GX} cy={GY} cell={78} outline colLabels={TOKS} highlightRow={2} />
      </div>

      {/* chain: edges grow out + node circles fade in (built in parallel with the word flight) */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <marker id="wk" markerWidth="9" markerHeight="9" refX="6.5" refY="3" orient="auto" markerUnits="strokeWidth">
            <path d="M0,0 L7,3 L0,6 Z" fill={`rgb(${HEAT})`} />
          </marker>
        </defs>
        {ATTENTION.map((row, i) =>
          row.map((w, j) => {
            if (i === j || w < 0.15) return null;
            const fx = NODE_X(i), fy = NODE_Y(i), tx = NODE_X(j), ty = NODE_Y(j);
            const dx = tx - fx, dy = ty - fy, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
            const x1 = fx + ux * 46, y1 = fy + uy * 46, x2 = tx - ux * 50, y2 = ty - uy * 50;
            return (
              <line key={`${i}-${j}`} x1={x1} y1={y1} x2={lerp(x1, x2, edgeDraw)} y2={lerp(y1, y2, edgeDraw)}
                stroke={`rgb(${HEAT})`} strokeWidth={1 + w * 12} opacity={clampI(w, [0.15, 0.5], [0.25, 0.85]) * edgeDraw}
                markerEnd={edgeDraw > 0.96 ? "url(#wk)" : undefined} />
            );
          }),
        )}
        {TOKENS.map((_t, i) => {
          const r = 40 + (rankSteady.indexOf(i) === 0 ? 10 * reorder : 0);
          return (
            <circle key={i} cx={NODE_X(i)} cy={NODE_Y(i)} r={r} fill={colors.surfaceRaised}
              stroke={rankSteady[0] === i && reorder > 0.4 ? colors.highlight : `rgb(${HEAT})`} strokeWidth={2} opacity={circlesIn} />
          );
        })}
        {/* walker (amber = the "importance" traversing the chain → the winner) */}
        {walkerIn > 0 && morph > 0.5 && (
          <circle cx={wx} cy={wy} r={16} fill={colors.highlight} opacity={walkerIn} style={{ filter: `drop-shadow(0 0 12px ${colors.highlightGlow})` }} />
        )}
      </svg>

      {/* token WORDS fly from their matrix row → the node circle (and become the node labels) */}
      {TOKENS.map((t, i) => {
        const sx = 358, sy = 392 + 84 * i; // matrix row-label position
        const x = lerp(sx, NODE_X(i), wordMove);
        const y = lerp(sy, NODE_Y(i), wordMove);
        const isWinner = rankSteady[0] === i && reorder > 0.4;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -50%)", fontSize: lerp(24, 20, wordMove), fontWeight: 700, color: isWinner ? colors.highlight : colors.text, zIndex: 6 }}>
            {t.text}
          </div>
        );
      })}

      {/* state-vector bars (right) → re-sort to podium */}
      <div style={{ position: "absolute", inset: 0, opacity: barsIn }}>
        {/* Δ readout */}
        <div style={{ position: "absolute", left: BAR_X, top: ROW0 - 70, fontFamily: fonts.mono, fontSize: 26, color: settled > 0.5 ? colors.highlight : colors.textSecondary, fontWeight: 700 }}>
          {settled > 0.5 ? "✓ settled = TokenRank" : `Δ = ${delta.toFixed(4)}`}
        </div>
        {TOKENS.map((t, i) => {
          const rankPos = rankSteady.indexOf(i);
          const y = lerp(ROW0 + i * ROW_H, ROW0 + rankPos * ROW_H, reorder);
          const val = v[i];
          const top = rankSteady[0] === i;
          return (
            <div key={i} style={{ position: "absolute", left: BAR_X, top: y, height: 56 }}>
              <span style={{ position: "absolute", left: -20, top: 28, transform: "translate(-100%,-50%)", fontSize: 28, fontWeight: 700, color: top && reorder > 0.4 ? colors.highlight : colors.text }}>{t.text}</span>
              <div style={{ width: (val / 0.32) * BAR_MAX, height: 56, borderRadius: 9, background: top && reorder > 0.4 ? colors.highlight : colors.accent, display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 14, fontFamily: fonts.mono, fontSize: 24, fontWeight: 700, color: "#0a0e16" }}>
                {val.toFixed(3)}
              </div>
              {top && reorder > 0.4 && (
                <span style={{ position: "absolute", left: (val / 0.32) * BAR_MAX + 18, top: 28, transform: "translateY(-50%)", fontSize: 24, fontWeight: 800, color: colors.highlight, whiteSpace: "nowrap" }}>★ #1</span>
              )}
            </div>
          );
        })}
        {/* overtaking note */}
        <div style={{ position: "absolute", left: BAR_X, top: ROW0 + 5 * ROW_H + 6, fontSize: type.small, color: colors.textMuted, opacity: reorder }}>
          after 1 step mouse led ({ONE_STEP[4].toFixed(2)}) — now cat wins ({STEADY_STATE[1].toFixed(2)})
        </div>
      </div>
    </AbsoluteFill>
  );
};
