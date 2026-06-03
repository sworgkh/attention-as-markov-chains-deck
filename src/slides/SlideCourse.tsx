import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { colors, fonts, type, slideBackground } from "../theme";

/**
 * "Connecting to our course" — honest version. Our course taught exactly one
 * tool: discrete-time Markov chains. This paper points it at attention, and
 * everything else (PageRank, power iteration, the spectral gap) falls out of
 * that single foundation. Three beats: reinforces / extends / challenges.
 */

const clampI = (f: number, r: number[], o: number[]) =>
  interpolate(f, r, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

const Tag = ({
  appear,
  tag,
  color,
  children,
}: {
  appear: number;
  tag: string;
  color: string;
  children: React.ReactNode;
}) => (
  <div
    style={{
      opacity: appear,
      transform: `translateY(${(1 - appear) * 18}px)`,
      display: "flex",
      gap: 30,
      alignItems: "flex-start",
      padding: "24px 30px",
      borderRadius: 16,
      background: colors.surface,
      border: `1px solid ${colors.border}`,
      borderLeft: `4px solid ${color}`,
    }}
  >
    <div
      style={{
        flexShrink: 0,
        fontSize: type.small,
        fontWeight: 800,
        letterSpacing: "0.08em",
        color,
        width: 160,
        paddingTop: 4,
      }}
    >
      {tag}
    </div>
    <div style={{ fontSize: 27, color: colors.textSecondary, lineHeight: 1.4 }}>{children}</div>
  </div>
);

export const SlideCourse = () => {
  const frame = useCurrentFrame();

  const headIn = clampI(frame, [2, 24], [0, 1]);
  const introIn = clampI(frame, [20, 56], [0, 1]);
  const t1 = clampI(frame, [60, 92], [0, 1]);
  const t2 = clampI(frame, [120, 152], [0, 1]);
  const t3 = clampI(frame, [196, 228], [0, 1]);

  return (
    <AbsoluteFill style={{ background: slideBackground, color: colors.text, fontFamily: fonts.sans }}>
      <div
        style={{
          position: "absolute",
          top: 110,
          width: "100%",
          textAlign: "center",
          fontSize: type.h2,
          fontWeight: 700,
          opacity: headIn,
          transform: `translateY(${(1 - headIn) * -12}px)`,
        }}
      >
        Straight out of our course
      </div>

      {/* left: the one tool */}
      <div style={{ position: "absolute", left: 150, top: 300, width: 520 }}>
        <div
          style={{
            opacity: introIn,
            fontFamily: fonts.mono,
            fontSize: type.h3,
            fontWeight: 800,
            color: colors.accent,
            marginBottom: 22,
          }}
        >
          Markov chains
        </div>
        <div style={{ opacity: introIn, fontSize: type.body, color: colors.textSecondary, lineHeight: 1.5 }}>
          We studied <span style={{ color: colors.text }}>one tool</span> — discrete-time Markov chains. This paper
          simply points it at attention.
          <br />
          <br />
          Everything else falls out of that single foundation.
        </div>
      </div>

      {/* right: reinforces / extends / challenges */}
      <div style={{ position: "absolute", left: 760, top: 286, width: 1000, display: "flex", flexDirection: "column", gap: 22 }}>
        <Tag appear={t1} tag="REINFORCES" color={colors.good}>
          A softmax attention row already sums to 1 — it <b style={{ color: colors.text }}>is</b> a transition
          distribution. The chain we learned was hiding inside the transformer.
        </Tag>
        <Tag appear={t2} tag="EXTENDS" color={colors.accent}>
          Matrix powers → multi-hop, the stationary distribution →{" "}
          <span style={{ color: colors.highlight }}>TokenRank</span>, the second eigenvalue → mixing speed. PageRank and{" "}
          <span style={{ fontFamily: fonts.mono }}>λ₂</span> are just the chain, pushed further.
        </Tag>
        <Tag appear={t3} tag="CHALLENGES" color={colors.highlight}>
          The habit of reading attention as a one-glance explanation. A Markov chain is never about a single step.
        </Tag>
      </div>
    </AbsoluteFill>
  );
};
