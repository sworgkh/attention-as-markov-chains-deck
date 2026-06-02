import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";

export const DiagramSlide = () => {
  const frame = useCurrentFrame();
  // Draw-on effect: animate stroke-dashoffset from full length to 0.
  const pathLength = 600;
  const drawn = interpolate(frame, [0, 60], [pathLength, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const nodeOpacity = interpolate(frame, [50, 70], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{ background: "#0b0d12", justifyContent: "center", alignItems: "center" }}
    >
      <svg width={1200} height={600} viewBox="0 0 1200 600">
        <line
          x1={200}
          y1={300}
          x2={1000}
          y2={300}
          stroke="#5b8cff"
          strokeWidth={6}
          strokeDasharray={pathLength}
          strokeDashoffset={drawn}
        />
        {[200, 600, 1000].map((cx, i) => (
          <g key={i} opacity={nodeOpacity}>
            <circle cx={cx} cy={300} r={50} fill="#1a1f2e" stroke="#5b8cff" strokeWidth={4} />
            <text x={cx} y={310} fill="white" fontSize={32} textAnchor="middle">
              {i + 1}
            </text>
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};
