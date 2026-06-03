import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { colors, fonts, type, slideBackground } from "../theme";

/**
 * "A reader's journey" — the personal reflection. A 1-2-3 timeline (first
 * impressions → surprises & challenges → evolving understanding) that ends
 * quietly on "now it clicks." The takeaway itself is held back and lands as the
 * single climax on the big-idea slide that follows.
 */

const clampI = (f: number, r: number[], o: number[]) =>
  interpolate(f, r, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

const LINE_Y = 540;
const NODE_X = [480, 960, 1440];

const STEPS = [
  {
    n: "1",
    title: "First impressions",
    body: "Curious — but with only a vague sense of where it was heading.",
    above: true,
  },
  {
    n: "2",
    title: "Surprises & challenges",
    body: "Tracing the flow — and pinning down the exact place where one step becomes a walk, and the whole picture changes.",
    above: false,
  },
  {
    n: "3",
    title: "Evolving understanding",
    body: "Now it clicks. Obvious in hindsight — which is the mark of a good reframe.",
    above: true,
  },
];

export const SlideReflection = () => {
  const frame = useCurrentFrame();

  const headIn = clampI(frame, [2, 24], [0, 1]);
  const lineIn = clampI(frame, [26, 70], [0, 1]);
  const stepAppear = [
    clampI(frame, [40, 72], [0, 1]),
    clampI(frame, [110, 142], [0, 1]),
    clampI(frame, [180, 212], [0, 1]),
  ];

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
        My reflection — a reader's journey
      </div>

      {/* the timeline rail */}
      <div
        style={{
          position: "absolute",
          left: NODE_X[0],
          top: LINE_Y,
          height: 3,
          width: (NODE_X[2] - NODE_X[0]) * lineIn,
          background: colors.border,
        }}
      />

      {STEPS.map((s, i) => {
        const a = stepAppear[i];
        const x = NODE_X[i];
        return (
          <div key={s.n}>
            {/* node */}
            <div
              style={{
                position: "absolute",
                left: x,
                top: LINE_Y,
                transform: `translate(-50%, -50%) scale(${a})`,
                width: 56,
                height: 56,
                borderRadius: 12,
                background: colors.surfaceRaised,
                border: `2px solid ${colors.accent}`,
                display: "grid",
                placeItems: "center",
                fontSize: 28,
                fontWeight: 800,
                color: colors.accent,
              }}
            >
              {s.n}
            </div>
            {/* connector tick */}
            <div
              style={{
                position: "absolute",
                left: x,
                top: s.above ? LINE_Y - 90 : LINE_Y + 34,
                width: 2,
                height: 56,
                transform: "translateX(-50%)",
                background: colors.border,
                opacity: a,
              }}
            />
            {/* label block */}
            <div
              style={{
                position: "absolute",
                left: x,
                top: s.above ? LINE_Y - 250 : LINE_Y + 100,
                width: 380,
                transform: "translateX(-50%)",
                textAlign: "center",
                opacity: a,
              }}
            >
              <div style={{ fontSize: type.h3, fontWeight: 700, marginBottom: 12 }}>{s.title}</div>
              <div style={{ fontSize: 26, color: colors.textSecondary, lineHeight: 1.4 }}>{s.body}</div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
