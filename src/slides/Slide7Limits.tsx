import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { colors, fonts, type } from "../theme";

/**
 * Slide 7 — "Limitations: where it stops." Calm and factual. Three beats,
 * one limitation each:
 *  1) square matrices only (self-attention ✓ / cross-attention ✗)
 *  2) λ₂ is expensive (the bouncing itself is cheap)
 *  3) gains scale with structure (clean → big gain; messy → can amplify artifacts)
 */

const clampI = (f: number, r: number[], o: number[]) =>
  interpolate(f, r, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

const COL_X = [200, 760, 1320];
const COL_W = 400;
const TOP = 360;

const Grid = ({ cols, rows, ok }: { cols: number; rows: number; ok: boolean }) => (
  <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 26px)`, gridAutoRows: "26px", gap: 4 }}>
    {Array.from({ length: cols * rows }).map((_, i) => (
      <div
        key={i}
        style={{
          width: 26,
          height: 26,
          borderRadius: 5,
          background: colors.surfaceRaised,
          border: `1px solid ${ok ? colors.good : colors.bad}`,
          opacity: 0.6,
        }}
      />
    ))}
  </div>
);

const Column = ({ x, appear, children }: { x: number; appear: number; children: React.ReactNode }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: TOP,
      width: COL_W,
      opacity: appear,
      transform: `translateY(${(1 - appear) * 20}px)`,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 26,
      textAlign: "center",
    }}
  >
    {children}
  </div>
);

const Title = ({ children }: { children: React.ReactNode }) => (
  <div style={{ fontSize: type.h3, fontWeight: 700, fontFamily: fonts.mono }}>{children}</div>
);
const Sub = ({ children }: { children: React.ReactNode }) => (
  <div style={{ fontSize: type.small, color: colors.textSecondary, lineHeight: 1.5, maxWidth: 360 }}>{children}</div>
);

export const Slide7Limits = () => {
  const frame = useCurrentFrame();

  const headlineIn = clampI(frame, [2, 22], [0, 1]);
  const c1 = clampI(frame, [26, 56], [0, 1]);
  const c2 = clampI(frame, [110, 140], [0, 1]);
  const c3 = clampI(frame, [200, 230], [0, 1]);

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(120% 120% at 50% 0%, ${colors.bgGradientTop} 0%, ${colors.bgGradientBottom} 70%)`,
        color: colors.text,
        fontFamily: fonts.sans,
      }}
    >
      <div style={{ position: "absolute", top: 130, width: "100%", textAlign: "center", fontSize: type.h2, fontWeight: 700, opacity: headlineIn }}>
        Honest limits — where it stops
      </div>

      {/* 1 — square only */}
      <Column x={COL_X[0]} appear={c1}>
        <div style={{ display: "flex", gap: 36, alignItems: "center", height: 150 }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
            <Grid cols={3} rows={3} ok={true} />
            <span style={{ color: colors.good, fontSize: 26 }}>✓ self-attention</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
            <Grid cols={4} rows={2} ok={false} />
            <span style={{ color: colors.bad, fontSize: 26 }}>✗ cross-attention</span>
          </div>
        </div>
        <Title>square matrices only</Title>
        <Sub>The chain needs states→states. Rectangular cross-attention has unreachable states.</Sub>
      </Column>

      {/* 2 — λ₂ expensive */}
      <Column x={COL_X[1]} appear={c2}>
        <div style={{ height: 150, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontSize: 110 }}>⏱</span>
        </div>
        <Title>λ₂ is expensive</Title>
        <Sub>
          Measuring head “stickiness” via eigenvalues is heavy — though the bouncing itself is{" "}
          <span style={{ color: colors.good }}>cheap</span>.
        </Sub>
      </Column>

      {/* 3 — gains scale with structure */}
      <Column x={COL_X[2]} appear={c3}>
        <div style={{ height: 150, display: "flex", alignItems: "flex-end", gap: 28, justifyContent: "center" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
            <div style={{ width: 48, height: 120, background: colors.good, borderRadius: "6px 6px 0 0", opacity: 0.85 }} />
            <span style={{ color: colors.good, fontSize: 22 }}>clean</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
            <div style={{ width: 48, height: 44, background: colors.textMuted, borderRadius: "6px 6px 0 0" }} />
            <span style={{ color: colors.textMuted, fontSize: 22 }}>messy</span>
          </div>
        </div>
        <Title>gains scale with structure</Title>
        <Sub>The cleaner the attention already is, the more you gain. On messy attention it can amplify artifacts.</Sub>
      </Column>
    </AbsoluteFill>
  );
};
