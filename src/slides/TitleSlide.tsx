import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";

export const TitleSlide = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 200 } });
  const y = interpolate(enter, [0, 1], [40, 0]);
  const subtitleOpacity = interpolate(frame, [15, 35], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(135deg, #0b0d12 0%, #1a1f2e 100%)",
        justifyContent: "center",
        alignItems: "center",
        gap: 24,
        color: "white",
      }}
    >
      <h1
        style={{
          fontSize: 96,
          fontWeight: 800,
          opacity: enter,
          transform: `translateY(${y}px)`,
          textAlign: "center",
          maxWidth: 1400,
          lineHeight: 1.1,
        }}
      >
        Paper Title Goes Here
      </h1>
      <p style={{ fontSize: 40, color: "#9aa4b2", opacity: subtitleOpacity }}>
        Your Name · Advanced AI Algorithms · 2026
      </p>
    </AbsoluteFill>
  );
};
