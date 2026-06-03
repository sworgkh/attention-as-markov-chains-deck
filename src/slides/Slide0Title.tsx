import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { colors, fonts, type, slideBackground } from "../theme";

/**
 * Slide 0 — Title card.
 * "Attention Chains" arrives first; then the parenthetical
 * "(as Discrete-Time Markov)" drops into the gap between the two words,
 * with `Markov` highlighted — visually enacting the paper's reframe.
 */

const AUTHORS = [
  { name: "Yotam Erel", star: true },
  { name: "Olaf Dünkel", star: true },
  { name: "Rishabh Dabral", star: false },
  { name: "Vladislav Golyanik", star: false },
  { name: "Christian Theobalt", star: false },
  { name: "Amit H. Bermano", star: false },
];

const fadeUp = (frame: number, start: number, distance = 24) => ({
  opacity: interpolate(frame, [start, start + 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  }),
  transform: `translateY(${interpolate(frame, [start, start + 18], [distance, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  })}px)`,
});

export const Slide0Title = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Base title springs in.
  const titleIn = spring({ frame, fps, config: { damping: 200 }, durationInFrames: 28 });
  // Parenthetical drops into the gap.
  const parenStart = 45;
  const parenIn = spring({
    frame: frame - parenStart,
    fps,
    config: { damping: 180 },
    durationInFrames: 30,
  });
  // "Markov" highlight ramps in just after it lands.
  const markovGlow = interpolate(frame, [parenStart + 14, parenStart + 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background: slideBackground,
        color: colors.text,
        fontFamily: fonts.sans,
        justifyContent: "center",
        alignItems: "center",
        padding: 120,
        textAlign: "center",
      }}
    >
      {/* Title */}
      <h1
        style={{
          fontSize: 84,
          fontWeight: 800,
          lineHeight: 1.12,
          letterSpacing: "-0.02em",
          maxWidth: 1500,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center",
          gap: "0 18px",
          margin: 0,
        }}
      >
        <span style={{ opacity: titleIn, transform: `translateY(${(1 - titleIn) * 16}px)` }}>
          Attention
        </span>

        {/* Parenthetical that drops into the gap */}
        <span
          style={{
            opacity: parenIn,
            transform: `translateY(${interpolate(parenIn, [0, 1], [-26, 0])}px) scale(${interpolate(
              parenIn,
              [0, 1],
              [0.9, 1],
            )})`,
            color: colors.textSecondary,
            fontWeight: 700,
            whiteSpace: "nowrap",
          }}
        >
          (as Discrete-Time{" "}
          <span
            style={{
              color: colors.accent,
              textShadow: `0 0 ${markovGlow * 28}px ${colors.accentGlow}`,
            }}
          >
            Markov
          </span>
          )
        </span>

        <span style={{ opacity: titleIn, transform: `translateY(${(1 - titleIn) * 16}px)` }}>
          Chains
        </span>
      </h1>

      {/* Authors */}
      <p
        style={{
          ...fadeUp(frame, 78),
          fontSize: type.h3,
          fontWeight: 500,
          color: colors.text,
          maxWidth: 1400,
          marginTop: 56,
          lineHeight: 1.5,
        }}
      >
        {AUTHORS.map((a, i) => (
          <span key={a.name}>
            {a.name}
            {a.star && <sup style={{ color: colors.accent }}>*</sup>}
            {i < AUTHORS.length - 1 ? ", " : ""}
          </span>
        ))}
      </p>

      {/* Affiliations + equal-contribution note */}
      <p style={{ ...fadeUp(frame, 96), fontSize: type.small, color: colors.textSecondary, marginTop: 18 }}>
        Tel Aviv University · MPI for Informatics, SIC
      </p>
      <p style={{ ...fadeUp(frame, 104), fontSize: type.caption, color: colors.textMuted, marginTop: 8 }}>
        <sup>*</sup> equal contribution
      </p>

      {/* Presenter (this talk) */}
      <div style={{ ...fadeUp(frame, 116), marginTop: 40, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
        <div style={{ width: 80, height: 1, background: colors.border, marginBottom: 14 }} />
        <div style={{ fontSize: type.h3, fontWeight: 700 }}>
          Presented by <span style={{ color: colors.accent }}>Evgeny Alterman</span>
        </div>
        <div style={{ fontSize: type.small, color: colors.textSecondary }}>
          Graduate Seminar · Advanced AI Algorithms
        </div>
      </div>

      {/* Venue / date */}
      <p style={{ ...fadeUp(frame, 128), fontSize: type.small, color: colors.textSecondary, marginTop: 28 }}>
        Preprint (under review) · arXiv:2507.17657v2 · Oct 2025
      </p>

      {/* Links */}
      <div
        style={{
          ...fadeUp(frame, 140),
          display: "flex",
          gap: 36,
          marginTop: 18,
          fontFamily: fonts.mono,
          fontSize: type.caption,
        }}
      >
        <span style={{ color: colors.accent }}>
          project ↗ <span style={{ color: colors.textMuted }}>yoterel.github.io/attention_chains</span>
        </span>
        <span style={{ color: colors.accent }}>
          arXiv ↗ <span style={{ color: colors.textMuted }}>arxiv.org/abs/2507.17657</span>
        </span>
      </div>

      {/* Figure attribution */}
      <p style={{ ...fadeUp(frame, 150), fontSize: type.caption, color: colors.textMuted, marginTop: 28 }}>
        Figures © Erel et al. · reproduced for academic presentation
      </p>
    </AbsoluteFill>
  );
};
