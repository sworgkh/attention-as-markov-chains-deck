import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { colors, fonts, type, slideBackground } from "../theme";

/**
 * "So — here's the whole idea." The pivot between the teaching spine and the
 * payoff: now that we've built the matrix and walked the chain, name what we
 * just discovered — the thesis and the method — then go show what it buys.
 * (The findings are demonstrated next, on the payoff slide.)
 */

const clampI = (f: number, r: number[], o: number[]) =>
  interpolate(f, r, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

const CARD_W = 620;
const CARD_H = 460;
const CARD_Y = 360;
const CARD_X = [300, 1000];

const Card = ({
  x,
  appear,
  icon,
  title,
  children,
}: {
  x: number;
  appear: number;
  icon: string;
  title: string;
  children: React.ReactNode;
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: CARD_Y,
      width: CARD_W,
      height: CARD_H,
      borderRadius: 22,
      background: colors.surface,
      border: `1px solid ${colors.border}`,
      opacity: appear,
      transform: `translateY(${(1 - appear) * 26}px)`,
      padding: 44,
      display: "flex",
      flexDirection: "column",
      gap: 24,
    }}
  >
    <div
      style={{
        width: 68,
        height: 68,
        borderRadius: 16,
        background: "rgba(91,140,255,0.14)",
        border: `1px solid ${colors.accent}`,
        display: "grid",
        placeItems: "center",
        fontSize: 34,
      }}
    >
      {icon}
    </div>
    <div style={{ fontSize: type.h3, fontWeight: 700 }}>{title}</div>
    <div style={{ fontSize: 30, color: colors.textSecondary, lineHeight: 1.5 }}>{children}</div>
  </div>
);

export const SlideCoreIdeas = () => {
  const frame = useCurrentFrame();

  const headIn = clampI(frame, [2, 24], [0, 1]);
  const c1 = clampI(frame, [30, 62], [0, 1]);
  const c2 = clampI(frame, [96, 128], [0, 1]);

  return (
    <AbsoluteFill style={{ background: slideBackground, color: colors.text, fontFamily: fonts.sans }}>
      <div
        style={{
          position: "absolute",
          top: 150,
          width: "100%",
          textAlign: "center",
          fontSize: type.h2,
          fontWeight: 700,
          opacity: headIn,
          transform: `translateY(${(1 - headIn) * -12}px)`,
        }}
      >
        So — here's the whole idea
      </div>

      <Card x={CARD_X[0]} appear={c1} icon="💡" title="Central thesis">
        A softmax attention matrix <b style={{ color: colors.text }}>is</b> the transition matrix of a discrete-time
        Markov chain over tokens. Attention should be <span style={{ color: colors.accent }}>walked</span>, not glanced
        at.
      </Card>

      <Card x={CARD_X[1]} appear={c2} icon="⚙️" title="Methodology">
        Treat rows as transition probabilities, then apply Markov-chain theory: matrix powers (power iteration), the
        stationary distribution (<span style={{ color: colors.highlight }}>TokenRank</span>), and eigenvalues (
        <span style={{ fontFamily: fonts.mono, color: colors.highlight }}>λ₂</span>). Validated on pretrained ViTs &amp;
        diffusion models.
      </Card>
    </AbsoluteFill>
  );
};
