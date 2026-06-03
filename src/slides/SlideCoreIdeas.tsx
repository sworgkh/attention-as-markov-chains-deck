import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { colors, fonts, type, slideBackground } from "../theme";

/**
 * "Core ideas, in one frame" — the explicit thesis/findings/methodology recap
 * the course template asks for. Placed after the payoff so it consolidates
 * everything the build + walk + payoff already showed:
 *   1) Central Thesis   2) Key Findings   3) Methodology
 */

const clampI = (f: number, r: number[], o: number[]) =>
  interpolate(f, r, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

const CARD_W = 480;
const CARD_H = 540;
const CARD_Y = 300;
const CARD_X = [180, 720, 1260];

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
      padding: 38,
      display: "flex",
      flexDirection: "column",
      gap: 20,
    }}
  >
    <div
      style={{
        width: 64,
        height: 64,
        borderRadius: 16,
        background: "rgba(91,140,255,0.14)",
        border: `1px solid ${colors.accent}`,
        display: "grid",
        placeItems: "center",
        fontSize: 32,
      }}
    >
      {icon}
    </div>
    <div style={{ fontSize: type.h3, fontWeight: 700 }}>{title}</div>
    <div style={{ fontSize: type.body, color: colors.textSecondary, lineHeight: 1.45 }}>{children}</div>
  </div>
);

const Item = ({ children }: { children: React.ReactNode }) => (
  <div style={{ display: "flex", gap: 12, marginBottom: 12 }}>
    <span style={{ color: colors.accent, flexShrink: 0 }}>▸</span>
    <span>{children}</span>
  </div>
);

export const SlideCoreIdeas = () => {
  const frame = useCurrentFrame();

  const headIn = clampI(frame, [2, 24], [0, 1]);
  const c1 = clampI(frame, [28, 58], [0, 1]);
  const c2 = clampI(frame, [110, 140], [0, 1]);
  const c3 = clampI(frame, [192, 222], [0, 1]);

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
        Core ideas, in one frame
      </div>

      <Card x={CARD_X[0]} appear={c1} icon="💡" title="Central thesis">
        A softmax attention matrix <b style={{ color: colors.text }}>is</b> the transition matrix of a discrete-time
        Markov chain over tokens. Attention should be <span style={{ color: colors.accent }}>walked</span>, not glanced
        at.
      </Card>

      <Card x={CARD_X[1]} appear={c2} icon="📄" title="Key findings">
        <Item>
          Walk the chain → <span style={{ color: colors.highlight }}>TokenRank</span>: recursive importance.
        </Item>
        <Item>
          <span style={{ fontFamily: fonts.mono, color: colors.highlight }}>λ₂</span> (spectral gap) = head{" "}
          <i>stickiness</i> → pick the heads that matter.
        </Item>
        <Item>
          Training-free: SOTA segmentation, IS↑ / FID↓ — <b style={{ color: colors.good }}>0 params</b>.
        </Item>
      </Card>

      <Card x={CARD_X[2]} appear={c3} icon="⚙️" title="Methodology">
        Treat rows as transition probabilities, then apply Markov-chain theory: matrix powers (power iteration), the
        stationary distribution, and eigenvalues. Validated on pretrained ViTs &amp; diffusion models.
      </Card>
    </AbsoluteFill>
  );
};
