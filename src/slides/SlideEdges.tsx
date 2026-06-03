import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { colors, fonts, type, slideBackground } from "../theme";

/**
 * "Boundaries & horizon" — limitations and future work, merged into one calm
 * two-column beat: where it stops (left) and where it goes next (right).
 */

const clampI = (f: number, r: number[], o: number[]) =>
  interpolate(f, r, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

const Side = ({
  x,
  appear,
  icon,
  title,
  accent,
  items,
}: {
  x: number;
  appear: number;
  icon: string;
  title: string;
  accent: string;
  items: React.ReactNode[];
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: 320,
      width: 700,
      opacity: appear,
      transform: `translateY(${(1 - appear) * 20}px)`,
      display: "flex",
      flexDirection: "column",
      gap: 26,
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <span style={{ fontSize: 38 }}>{icon}</span>
      <div style={{ fontSize: type.h3, fontWeight: 700 }}>{title}</div>
    </div>
    <div style={{ height: 2, background: accent, opacity: 0.5 }} />
    <div style={{ display: "flex", flexDirection: "column", gap: 24, fontSize: 30, color: colors.textSecondary, lineHeight: 1.4 }}>
      {items.map((it, i) => (
        <div key={i} style={{ display: "flex", gap: 14 }}>
          <span style={{ color: accent, flexShrink: 0 }}>▸</span>
          <span>{it}</span>
        </div>
      ))}
    </div>
  </div>
);

export const SlideEdges = () => {
  const frame = useCurrentFrame();

  const headIn = clampI(frame, [2, 22], [0, 1]);
  const left = clampI(frame, [26, 58], [0, 1]);
  const right = clampI(frame, [100, 132], [0, 1]);

  return (
    <AbsoluteFill style={{ background: slideBackground, color: colors.text, fontFamily: fonts.sans }}>
      <div
        style={{
          position: "absolute",
          top: 140,
          width: "100%",
          textAlign: "center",
          fontSize: type.h2,
          fontWeight: 700,
          opacity: headIn,
          transform: `translateY(${(1 - headIn) * -12}px)`,
        }}
      >
        Boundaries &amp; horizon
      </div>

      <Side
        x={150}
        appear={left}
        icon="⛔"
        title="Where it stops"
        accent={colors.bad}
        items={[
          <><b style={{ color: colors.text }}>Square matrices only</b> — self-attention ✓, cross-attention ✗.</>,
          <><span style={{ fontFamily: fonts.mono, color: colors.highlight }}>λ₂</span> is expensive — though the bouncing itself is cheap.</>,
          <>Gains <b style={{ color: colors.text }}>scale with structure</b> — messy attention can amplify artifacts.</>,
        ]}
      />

      <Side
        x={1070}
        appear={right}
        icon="🚀"
        title="Where it goes"
        accent={colors.accent}
        items={[
          <>Extend to <b style={{ color: colors.text }}>cross-attention</b> (absorbing chains).</>,
          <>Cheaper <span style={{ fontFamily: fonts.mono, color: colors.highlight }}>λ₂</span>; TokenRank <i>into training</i>.</>,
          <>Apps: <b style={{ color: colors.text }}>token pruning</b> / KV-cache compression, interpretability.</>,
        ]}
      />
    </AbsoluteFill>
  );
};
