import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { colors, fonts, type, slideBackground } from "../theme";

/**
 * "Where it goes next" — future work. Three columns, one beat each:
 *   1) Logical next steps   2) New questions raised   3) Potential applications
 * Mirrors the calm 3-column rhythm of the limitations slide.
 */

const clampI = (f: number, r: number[], o: number[]) =>
  interpolate(f, r, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

const COL_X = [170, 730, 1290];
const COL_W = 440;
const TOP = 320;

const Column = ({
  x,
  appear,
  icon,
  title,
  items,
}: {
  x: number;
  appear: number;
  icon: string;
  title: string;
  items: React.ReactNode[];
}) => (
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
      gap: 22,
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <span style={{ fontSize: 38 }}>{icon}</span>
      <div style={{ fontSize: type.h3, fontWeight: 700 }}>{title}</div>
    </div>
    <div style={{ height: 2, background: colors.border }} />
    <div style={{ display: "flex", flexDirection: "column", gap: 18, fontSize: type.body, color: colors.textSecondary, lineHeight: 1.4 }}>
      {items.map((it, i) => (
        <div key={i} style={{ display: "flex", gap: 12 }}>
          <span style={{ color: colors.accent, flexShrink: 0 }}>▸</span>
          <span>{it}</span>
        </div>
      ))}
    </div>
  </div>
);

export const SlideFuture = () => {
  const frame = useCurrentFrame();

  const headIn = clampI(frame, [2, 22], [0, 1]);
  const c1 = clampI(frame, [26, 56], [0, 1]);
  const c2 = clampI(frame, [108, 138], [0, 1]);
  const c3 = clampI(frame, [190, 220], [0, 1]);

  return (
    <AbsoluteFill style={{ background: slideBackground, color: colors.text, fontFamily: fonts.sans }}>
      <div
        style={{
          position: "absolute",
          top: 130,
          width: "100%",
          textAlign: "center",
          fontSize: type.h2,
          fontWeight: 700,
          opacity: headIn,
          transform: `translateY(${(1 - headIn) * -12}px)`,
        }}
      >
        Where it goes next
      </div>

      <Column
        x={COL_X[0]}
        appear={c1}
        icon="➜"
        title="Logical next steps"
        items={[
          <>Extend to <b style={{ color: colors.text }}>cross-attention</b> via absorbing / bipartite chains.</>,
          <>Cheaper <span style={{ fontFamily: fonts.mono, color: colors.highlight }}>λ₂</span> so head-selection scales.</>,
          <>Bring TokenRank <i>into training</i>, not just inference.</>,
        ]}
      />

      <Column
        x={COL_X[1]}
        appear={c2}
        icon="❓"
        title="New questions"
        items={[
          <>Do per-layer chains <b style={{ color: colors.text }}>compose</b> across depth?</>,
          <>What does the stationary distribution <i>mean</i> per task?</>,
          <>When does multi-bounce <span style={{ color: colors.bad }}>over-smooth</span>?</>,
        ]}
      />

      <Column
        x={COL_X[2]}
        appear={c3}
        icon="🚀"
        title="Applications"
        items={[
          <>Interpretability &amp; attribution.</>,
          <>Long-context <b style={{ color: colors.text }}>token pruning</b> / KV-cache compression by importance.</>,
          <>Controllable generation &amp; model diagnostics.</>,
        ]}
      />
    </AbsoluteFill>
  );
};
