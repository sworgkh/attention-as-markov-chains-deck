import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { colors, fonts, type, slideBackground } from "../theme";
import { TOKENS, ATTENTION } from "../data/toyMatrix";
import { MiniHeatmap } from "../components/MiniHeatmap";

/**
 * "The blind spot" — the problem/gap, placed right after the title.
 * Names the void in the literature before the build shows the fix:
 *   1) we read the attention matrix once — a single glance
 *   2) but rows sum to 1 → it's a transition matrix, built to be applied again
 *   3) the gap: no training-free way to read the multi-step structure
 */

const clampI = (f: number, r: number[], o: number[]) =>
  interpolate(f, r, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

const TOKS = TOKENS.map((t) => t.text);

const POWERS = ["A", "A²", "A³", "⋯", "A^∞"];

export const SlideGap = () => {
  const frame = useCurrentFrame();

  const headIn = clampI(frame, [4, 26], [0, 1]);
  const matrixIn = clampI(frame, [20, 60], [0, 1]); // beat 1 — the matrix, one glance
  const iterateIn = clampI(frame, [120, 168], [0, 1]); // beat 2 — it's a transition op
  const gapIn = clampI(frame, [232, 268], [0, 1]); // beat 3 — name the gap
  const punchIn = clampI(frame, [276, 308], [0, 1]);

  const captions: Array<{ text: string; win: number[] }> = [
    { text: "We read the attention matrix once — where each token looks, right now.", win: [30, 52, 112, 124] },
    { text: "But every row sums to 1: it's a transition matrix, built to be applied again… and again.", win: [126, 148, 224, 236] },
    { text: "The multi-step structure — where importance actually concentrates — goes unread.", win: [240, 262, 360, 380] },
  ];

  return (
    <AbsoluteFill style={{ background: slideBackground, color: colors.text, fontFamily: fonts.sans }}>
      {/* eyebrow */}
      <div
        style={{
          position: "absolute",
          top: 80,
          width: "100%",
          textAlign: "center",
          fontSize: type.caption,
          fontWeight: 700,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          color: colors.accent,
          opacity: headIn,
        }}
      >
        The problem · what's missing
      </div>

      {/* headline */}
      <div
        style={{
          position: "absolute",
          top: 118,
          width: "100%",
          textAlign: "center",
          fontSize: type.h2,
          fontWeight: 700,
          opacity: headIn,
          transform: `translateY(${(1 - headIn) * -12}px)`,
        }}
      >
        Attention is read in a single step
      </div>

      {/* per-beat captions */}
      {captions.map((c, i) => {
        const [a, b, cc, d] = c.win;
        const op = Math.min(clampI(frame, [a, b], [0, 1]), clampI(frame, [cc, d], [1, 0]));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              bottom: 150,
              left: "50%",
              transform: "translateX(-50%)",
              width: 1480,
              textAlign: "center",
              fontSize: 30,
              lineHeight: 1.4,
              color: colors.textSecondary,
              opacity: op,
            }}
          >
            {c.text}
          </div>
        );
      })}

      {/* the matrix A (one glance) */}
      <MiniHeatmap cells={ATTENTION} cx={620} cy={520} cell={74} outline rowLabels={TOKS} colLabels={TOKS} highlightRow={2} opacity={matrixIn} rowSums />

      {/* right panel: the iterate strip + gap card */}
      <div style={{ position: "absolute", left: 1130, top: 360, width: 620, display: "flex", flexDirection: "column", gap: 26 }}>
        {/* one-glance tag */}
        <div style={{ opacity: matrixIn, fontSize: type.small, color: colors.textMuted, letterSpacing: "0.04em" }}>
          ONE READ — <span style={{ color: colors.textSecondary }}>a static glance</span>
        </div>

        {/* powers of A — the unused iteration */}
        <div style={{ opacity: iterateIn, display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
          {POWERS.map((p, i) => {
            const solid = i === 0;
            const stepOp = clampI(frame, [120 + i * 12, 150 + i * 12], [0, 1]);
            return (
              <span key={p} style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <span
                  style={{
                    fontFamily: fonts.mono,
                    fontSize: solid ? 44 : 38,
                    fontWeight: 800,
                    color: solid ? colors.accent : colors.textMuted,
                    opacity: solid ? 1 : 0.5 + 0.5 * stepOp,
                  }}
                >
                  {p}
                </span>
                {i < POWERS.length - 1 && (
                  <span style={{ color: colors.textMuted, fontSize: 26, opacity: stepOp }}>·A→</span>
                )}
              </span>
            );
          })}
          <span style={{ marginLeft: 6, fontSize: 56, fontWeight: 900, color: colors.highlight, opacity: iterateIn }}>?</span>
        </div>
        <div style={{ opacity: iterateIn, fontSize: type.small, color: colors.textSecondary }}>
          the same operator, applied again — left on the table.
        </div>

        {/* the gap card */}
        <div
          style={{
            opacity: gapIn,
            transform: `translateY(${(1 - gapIn) * 14}px)`,
            marginTop: 8,
            padding: "22px 26px",
            borderRadius: 14,
            background: colors.surface,
            border: `1px solid ${colors.accent}`,
            lineHeight: 1.4,
          }}
        >
          <div style={{ fontSize: type.small, fontWeight: 700, color: colors.accent, marginBottom: 10 }}>The gap</div>
          <div style={{ fontSize: 26, color: colors.text }}>
            No principled, <b>training-free</b> way to read attention's multi-step behaviour — where probability, and so importance, truly settles.
          </div>
        </div>
      </div>

      {/* punch line */}
      <div
        style={{
          position: "absolute",
          bottom: 70,
          width: "100%",
          textAlign: "center",
          fontSize: type.h3,
          fontWeight: 700,
          color: colors.highlight,
          opacity: punchIn,
        }}
      >
        Everyone stares at one step of a process built to be iterated.
      </div>
    </AbsoluteFill>
  );
};
