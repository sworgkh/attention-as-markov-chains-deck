import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";

const LINES = [
  "def attention(q, k, v):",
  "    scores = q @ k.T / sqrt(d_k)",
  "    weights = softmax(scores)",
  "    return weights @ v",
];

export const CodeSlide = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{ background: "#0b0d12", justifyContent: "center", alignItems: "center" }}
    >
      <pre
        style={{
          background: "#11151f",
          border: "1px solid #232a3a",
          borderRadius: 16,
          padding: 48,
          fontSize: 40,
          lineHeight: 1.6,
          fontFamily: "'SF Mono', Menlo, Consolas, monospace",
          color: "#d6deeb",
        }}
      >
        {LINES.map((line, i) => {
          const start = i * 12;
          const opacity = interpolate(frame, [start, start + 10], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <div key={i} style={{ opacity }}>
              {line || " "}
            </div>
          );
        })}
      </pre>
    </AbsoluteFill>
  );
};
