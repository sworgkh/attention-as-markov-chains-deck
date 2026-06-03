import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { colors, fonts, type } from "../theme";
import { TOKENS, ATTENTION } from "../data/toyMatrix";

/**
 * Slide 1 — "Attention: who looks at whom?"
 *
 * Beats (stops in registry):
 *  1) the sentence types in, token by token
 *  2) `chased` lights up; attention lines (thickness = its real weights) shoot out
 *  3) the lines collapse: the sentence becomes the top axis of the 5×5 heatmap
 *  4) the camera frames `chased`'s row — the row that lifts off in Slide 3
 *
 * The featured row is index 2 (`chased`), whose weights sum to 1.00 — the hook
 * for Slide 3's "a row is a probability distribution".
 */

const FEATURED_ROW = 2; // chased

// Sentence layout (spread out, beat 1–2)
const xSent = (i: number) => 360 + 300 * i;
const Y_SENT = 430;

// Heatmap layout (compact grid, beat 3+)
const COL_X = (j: number) => 764 + 98 * j; // column centers
const ROW_Y = (i: number) => 476 + 98 * i; // row centers
const TOP_LABEL_Y = 372;
const LEFT_LABEL_X = 690; // right edge of left-axis labels
const CELL = 92;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const TEXT_RGB = [238, 242, 248] as const;
const ACCENT_RGB = [91, 140, 255] as const;
const lerpColor = (t: number) =>
  `rgb(${TEXT_RGB.map((c, i) => Math.round(lerp(c, ACCENT_RGB[i], t))).join(", ")})`;
const clampInterp = (frame: number, range: [number, number], out: [number, number]) =>
  interpolate(frame, range, out, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

const cellAlpha = (v: number) => clampInterp(v, [0, 0.6], [0.05, 1]);

export const Slide1Attention = () => {
  const frame = useCurrentFrame();

  // Beat progress values
  // Opening heatmap (matches the prelude's final frame) — held, then recedes
  // as the sentence types in. This is the 0.5→1 magic-move handoff.
  const introHeat = clampInterp(frame, [14, 40], [1, 0]);
  const headlineIn = clampInterp(frame, [2, 22], [0, 1]);
  const chasedGlow = clampInterp(frame, [55, 72], [0, 1]);
  const linesIn = clampInterp(frame, [60, 95], [0, 1]);
  const p3 = clampInterp(frame, [105, 150], [0, 1]); // sentence -> heatmap header
  const cellsIn = clampInterp(frame, [122, 158], [0, 1]);
  const p4 = clampInterp(frame, [168, 202], [0, 1]); // focus chased's row
  const captionIn = clampInterp(frame, [188, 212], [0, 1]);

  // After the grid forms, the spread-out attention lines fade.
  const lineOpacity = linesIn * (1 - p3);

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(120% 120% at 50% 0%, ${colors.bgGradientTop} 0%, ${colors.bgGradientBottom} 70%)`,
        color: colors.text,
        fontFamily: fonts.sans,
      }}
    >
      {/* Headline */}
      <div
        style={{
          position: "absolute",
          top: 120,
          width: "100%",
          textAlign: "center",
          fontSize: type.h2,
          fontWeight: 700,
          opacity: headlineIn,
          transform: `translateY(${(1 - headlineIn) * -12}px)`,
        }}
      >
        What is attention, really?
      </div>

      {/* Opening heatmap (canonical geometry) — the frame the prelude zoomed to.
          Held briefly, then recedes as the sentence types in. */}
      <div style={{ position: "absolute", inset: 0, opacity: introHeat }}>
        {ATTENTION.map((row, i) =>
          row.map((v, j) => (
            <div
              key={`ih-${i}-${j}`}
              style={{
                position: "absolute",
                left: COL_X(j),
                top: ROW_Y(i),
                width: CELL,
                height: CELL,
                transform: "translate(-50%, -50%)",
                borderRadius: 12,
                background: `rgba(91,140,255,${cellAlpha(v)})`,
                border: `2px solid ${i === FEATURED_ROW ? colors.accent : colors.border}`,
              }}
            />
          )),
        )}
      </div>

      {/* Attention lines from `chased` (beat 2), arcs above the sentence */}
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0, opacity: lineOpacity }}
      >
        {TOKENS.map((_t, j) => {
          if (j === FEATURED_ROW) return null;
          const w = ATTENTION[FEATURED_ROW][j];
          const x1 = xSent(FEATURED_ROW);
          const x2 = xSent(j);
          const arcTop = Y_SENT - 70 - Math.abs(x2 - x1) * 0.18;
          const grow = clampInterp(frame, [60 + j * 4, 92], [0, 1]);
          return (
            <path
              key={j}
              d={`M ${x1} ${Y_SENT - 30} Q ${(x1 + x2) / 2} ${arcTop} ${x2} ${Y_SENT - 30}`}
              fill="none"
              stroke={colors.accent}
              strokeWidth={(1.5 + w * 24) * grow}
              strokeLinecap="round"
              opacity={clampInterp(w, [0, 0.5], [0.25, 0.95])}
            />
          );
        })}
      </svg>

      {/* Tokens: sentence (beat 1–2) that migrate into the top axis (beat 3) */}
      {TOKENS.map((t, i) => {
        const appear = clampInterp(frame, [8 + i * 8, 8 + i * 8 + 16], [0, 1]); // typing
        const x = lerp(xSent(i), COL_X(i), p3);
        const y = lerp(Y_SENT, TOP_LABEL_Y, p3);
        const size = lerp(56, 26, p3);
        const isFeatured = i === FEATURED_ROW;
        // Lit while it's the sentence attender (beat 2); fades back to neutral as
        // it migrates into a plain column header (beat 3).
        const feat = isFeatured ? chasedGlow * (1 - p3) : 0;
        return (
          <div
            key={`top-${i}`}
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              transform: `translate(${x}px, ${y}px) translate(-50%, -50%)`,
              fontSize: size,
              fontWeight: Math.round(600 + feat * 200),
              color: lerpColor(feat),
              opacity: appear,
              textShadow: feat ? `0 0 ${feat * 26}px ${colors.accentGlow}` : "none",
              whiteSpace: "nowrap",
            }}
          >
            {t.text}
          </div>
        );
      })}

      {/* Left axis labels (rows) fade in as the grid forms */}
      {TOKENS.map((t, i) => {
        const isFeatured = i === FEATURED_ROW;
        const dim = isFeatured ? 1 : 1 - 0.8 * p4;
        return (
          <div
            key={`left-${i}`}
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              transform: `translate(${LEFT_LABEL_X}px, ${ROW_Y(i)}px) translate(-100%, -50%)`,
              fontSize: 26,
              fontWeight: isFeatured ? 800 : 600,
              color: isFeatured ? colors.accent : colors.textSecondary,
              opacity: cellsIn * dim,
              paddingRight: 18,
              whiteSpace: "nowrap",
            }}
          >
            {t.text}
          </div>
        );
      })}

      {/* Heatmap cells */}
      {ATTENTION.map((row, i) =>
        row.map((v, j) => {
          const isFeaturedRow = i === FEATURED_ROW;
          const focusDim = isFeaturedRow ? 1 : 1 - 0.82 * p4;
          const pop = isFeaturedRow ? 1 + 0.06 * p4 : 1;
          return (
            <div
              key={`cell-${i}-${j}`}
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: CELL,
                height: CELL,
                transform: `translate(${COL_X(j)}px, ${ROW_Y(i)}px) translate(-50%, -50%) scale(${pop})`,
                borderRadius: 12,
                background: `rgba(91, 140, 255, ${cellAlpha(v)})`,
                border: `1px solid ${colors.border}`,
                opacity: cellsIn * focusDim,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: fonts.mono,
                fontSize: 24,
                color: colors.text,
              }}
            >
              {/* Reveal the featured row's numbers when it's framed (beat 4) */}
              <span style={{ opacity: isFeaturedRow ? p4 : 0 }}>{v.toFixed(2)}</span>
            </div>
          );
        }),
      )}

      {/* Frame around the featured row (beat 4) */}
      <div
        style={{
          position: "absolute",
          left: COL_X(0) - CELL / 2 - 10,
          top: ROW_Y(FEATURED_ROW) - CELL / 2 - 10,
          width: COL_X(4) - COL_X(0) + CELL + 20,
          height: CELL + 20,
          borderRadius: 16,
          border: `2px solid ${colors.accent}`,
          boxShadow: `0 0 ${p4 * 30}px ${colors.accentGlow}`,
          opacity: p4,
        }}
      />

      {/* Closing caption */}
      <div
        style={{
          position: "absolute",
          bottom: 110,
          width: "100%",
          textAlign: "center",
          fontSize: type.h3,
          color: colors.textSecondary,
          opacity: captionIn,
          transform: `translateY(${(1 - captionIn) * 10}px)`,
        }}
      >
        …the first step of a{" "}
        <span style={{ color: colors.accent, fontWeight: 700 }}>journey?</span>
      </div>
    </AbsoluteFill>
  );
};
