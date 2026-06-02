import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";

const BULLETS = [
  "First key point of the paper",
  "The core contribution / novelty",
  "How the method works at a high level",
  "Results and why they matter",
];

export const BulletsSlide = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{
        background: "#0b0d12",
        padding: 120,
        flexDirection: "column",
        justifyContent: "center",
        gap: 40,
        color: "white",
      }}
    >
      <h2 style={{ fontSize: 64, fontWeight: 700, marginBottom: 24 }}>Key Points</h2>
      {BULLETS.map((text, i) => {
        const start = 10 + i * 12;
        const opacity = interpolate(frame, [start, start + 12], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const x = interpolate(frame, [start, start + 12], [-40, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <div
            key={i}
            style={{
              fontSize: 44,
              opacity,
              transform: `translateX(${x}px)`,
              display: "flex",
              gap: 20,
              alignItems: "center",
            }}
          >
            <span style={{ color: "#5b8cff" }}>▸</span>
            <span>{text}</span>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
