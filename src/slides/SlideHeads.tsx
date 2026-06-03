import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { colors, fonts, type, slideBackground } from "../theme";
import { MiniHeatmap } from "../components/MiniHeatmap";

/**
 * "Not one chain — several" — the multi-head λ₂ refinement, moved out of the
 * build so the spine stays clean (attention → matrix → distribution → chain).
 * Now that we've walked one chain, generalize:
 *   1) a layer has several heads — parallel chains, different shapes
 *   2) λ₂ = stickiness: how slowly a head forgets where it started
 *   3) weight each head by λ₂ — keep the chains that carry structure
 */

const clampI = (f: number, r: number[], o: number[]) =>
  interpolate(f, r, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

const mk = (f: (i: number, j: number) => number) =>
  Array.from({ length: 5 }, (_, i) => Array.from({ length: 5 }, (_, j) => f(i, j)));
const HEADS = [
  { name: "local", cells: mk((i, j) => (i === j ? 0.9 : 0.06)), lambda: 0.78 },
  { name: "column", cells: mk((_i, j) => (j === 1 ? 0.85 : 0.06)), lambda: 0.6 },
  { name: "cluster", cells: mk((i, j) => (i < 2 && j < 2 ? 0.8 : 0.06)), lambda: 0.9 },
  { name: "noisy", cells: mk((i, j) => 0.34 + ((i * 3 + j * 7) % 4) * 0.03), lambda: 0.16 },
];
const HEAD_X = [340, 760, 1180, 1600];
const MAX_L = Math.max(...HEADS.map((h) => h.lambda));
const MIN_L = Math.min(...HEADS.map((h) => h.lambda));
const CY = 470;

export const SlideHeads = () => {
  const frame = useCurrentFrame();

  const headIn = clampI(frame, [2, 24], [0, 1]);
  const lamIn = clampI(frame, [96, 140], [0, 1]); // λ₂ values + meaning + emphasis
  const wIn = clampI(frame, [210, 250], [0, 1]); // weight bars + conclusion

  const captions: Array<{ text: string; win: number[] }> = [
    { text: "And there isn't one chain per layer — there are several heads, parallel lenses.", win: [26, 48, 100, 112] },
    { text: "λ₂ — the second eigenvalue — is how slowly a head forgets where it started.", win: [100, 122, 206, 218] },
    { text: "Weight each head by λ₂ — keep the chains that carry structure.", win: [214, 236, 300, 320] },
  ];

  return (
    <AbsoluteFill style={{ background: slideBackground, color: colors.text, fontFamily: fonts.sans }}>
      <div
        style={{
          position: "absolute",
          top: 116,
          width: "100%",
          textAlign: "center",
          fontSize: type.h3,
          fontWeight: 700,
          opacity: headIn,
          zIndex: 20,
        }}
      >
        {captions.map((c, i) => {
          const [a, b, cc, d] = c.win;
          const op = Math.min(clampI(frame, [a, b], [0, 1]), clampI(frame, [cc, d], [1, 0]));
          return (
            <div key={i} style={{ position: "absolute", left: 0, right: 0, padding: "0 160px", opacity: op }}>
              {c.text}
            </div>
          );
        })}
      </div>

      {HEADS.map((h, k) => {
        const a = clampI(frame, [20 + k * 10, 60 + k * 10], [0, 1]); // staggered fan-in
        const x = HEAD_X[k];
        const isMax = h.lambda === MAX_L;
        const isMin = h.lambda === MIN_L;
        return (
          <div key={h.name}>
            <MiniHeatmap cells={h.cells} cx={x} cy={CY} cell={50} gap={4} opacity={a} />
            {/* head name */}
            <div
              style={{
                position: "absolute",
                left: x,
                top: CY - 178,
                transform: "translate(-50%,-50%)",
                fontSize: 24,
                fontWeight: 700,
                color: h.name === "noisy" ? colors.textMuted : colors.textSecondary,
                opacity: a,
              }}
            >
              {h.name}
            </div>
            {/* λ₂ value — the stickiest swells & bolds, the leakiest dims */}
            <div
              style={{
                position: "absolute",
                left: x,
                top: CY + 168,
                transform: `translate(-50%,-50%) scale(${1 + (isMax ? lamIn * 0.4 : 0)})`,
                fontFamily: fonts.mono,
                fontSize: 24,
                fontWeight: isMax ? 800 : 400,
                color: colors.highlight,
                opacity: lamIn * (isMin ? 1 - lamIn * 0.5 : 1),
              }}
            >
              λ₂ {h.lambda.toFixed(2)}
            </div>
            {/* weight bar */}
            <div
              style={{
                position: "absolute",
                left: x - 70,
                top: CY + 206,
                width: 140 * wIn * (h.lambda / 0.9),
                height: 10,
                background: colors.highlight,
                borderRadius: 5,
                opacity: wIn,
              }}
            />
          </div>
        );
      })}

      {/* λ₂ meaning chips */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 770, display: "flex", justifyContent: "center", gap: 28, opacity: lamIn }}>
        <div style={{ fontSize: 22, fontWeight: 600, padding: "13px 22px", borderRadius: 12, border: `1px solid ${colors.highlight}`, color: colors.highlight, background: colors.surface, maxWidth: 540, lineHeight: 1.35 }}>
          high λ₂ → <b>sticky</b>: structure survives many steps · <i>cluster, local</i>
        </div>
        <div style={{ fontSize: 22, fontWeight: 600, padding: "13px 22px", borderRadius: 12, border: `1px solid ${colors.border}`, color: colors.textMuted, background: colors.surface, maxWidth: 540, lineHeight: 1.35 }}>
          low λ₂ → <b>leaky</b>: washes out to uniform in one step · <i>noisy</i>
        </div>
      </div>

      {/* conclusion */}
      <div
        style={{
          position: "absolute",
          bottom: 80,
          width: "100%",
          textAlign: "center",
          fontSize: type.small,
          color: colors.textSecondary,
          opacity: wIn,
        }}
      >
        <span style={{ fontFamily: fonts.mono }}>λ₁ = 1</span> always (rows sum to 1) — so <span style={{ color: colors.highlight }}>λ₂</span> is the head's weight: how much lasting structure it carries.
      </div>
    </AbsoluteFill>
  );
};
