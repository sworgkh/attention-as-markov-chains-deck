import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { colors, fonts, type } from "../theme";

/**
 * Closing slide — links / further reading.
 *   1) the paper (arXiv + project page)
 *   2) background: 3Blue1Brown's "Attention, visually explained"
 */

const clampI = (f: number, r: number[], o: number[]) =>
  interpolate(f, r, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

const LinkRow = ({
  icon,
  title,
  meta,
  href,
  appear,
}: {
  icon: string;
  title: string;
  meta: string;
  href: string;
  appear: number;
}) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    // Don't let the click bubble to the deck's navigation handlers.
    onClick={(e) => e.stopPropagation()}
    onMouseDown={(e) => e.stopPropagation()}
    style={{
      display: "flex",
      alignItems: "center",
      gap: 28,
      width: 1180,
      padding: "26px 34px",
      borderRadius: 16,
      background: colors.surface,
      border: `1px solid ${colors.border}`,
      opacity: appear,
      transform: `translateY(${(1 - appear) * 18}px)`,
      textDecoration: "none",
      color: colors.text,
      cursor: "pointer",
      pointerEvents: "auto",
    }}
  >
    <div
      style={{
        width: 64,
        height: 64,
        borderRadius: "50%",
        background: "rgba(91,140,255,0.14)",
        border: `2px solid ${colors.accent}`,
        color: colors.accent,
        display: "grid",
        placeItems: "center",
        fontSize: 30,
        flexShrink: 0,
      }}
    >
      {icon}
    </div>
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{ fontSize: type.h3, fontWeight: 700 }}>{title}</div>
      <div style={{ fontSize: type.small, color: colors.textSecondary, fontFamily: fonts.mono }}>{meta}</div>
    </div>
  </a>
);

export const SlideLinks = () => {
  const frame = useCurrentFrame();
  const headIn = clampI(frame, [4, 26], [0, 1]);
  const r1 = clampI(frame, [30, 58], [0, 1]);
  const r2 = clampI(frame, [66, 94], [0, 1]);
  const r3 = clampI(frame, [102, 130], [0, 1]);
  const r4 = clampI(frame, [138, 166], [0, 1]);
  const thanksIn = clampI(frame, [180, 210], [0, 1]);

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(120% 120% at 50% 0%, ${colors.bgGradientTop} 0%, ${colors.bgGradientBottom} 70%)`,
        color: colors.text,
        fontFamily: fonts.sans,
        justifyContent: "center",
        alignItems: "center",
        gap: 24,
      }}
    >
      <div style={{ fontSize: type.h1, fontWeight: 800, opacity: headIn, transform: `translateY(${(1 - headIn) * -12}px)`, marginBottom: 8 }}>
        Dive deeper
      </div>

      <LinkRow
        icon="↗"
        title="Attention as Discrete-Time Markov Chains"
        meta="Erel, Dünkel et al., 2025 · arxiv.org/abs/2507.17657 · yoterel.github.io/attention_chains"
        href="https://arxiv.org/abs/2507.17657"
        appear={r1}
      />
      <LinkRow
        icon="▶"
        title="Attention in transformers, visually explained"
        meta="3Blue1Brown · youtu.be/eMlx5fFNoYc"
        href="https://youtu.be/eMlx5fFNoYc"
        appear={r2}
      />
      <LinkRow
        icon="↗"
        title="Built with Remotion"
        meta="this deck is React code · remotion.dev"
        href="https://www.remotion.dev"
        appear={r3}
      />
      <LinkRow
        icon="↗"
        title="Source on GitHub"
        meta="this deck's code · github.com/sworgkh/attention-as-markov-chains-deck"
        href="https://github.com/sworgkh/attention-as-markov-chains-deck"
        appear={r4}
      />

      <div style={{ marginTop: 18, fontSize: type.h3, color: colors.textSecondary, opacity: thanksIn }}>
        Thank you.
      </div>
    </AbsoluteFill>
  );
};
