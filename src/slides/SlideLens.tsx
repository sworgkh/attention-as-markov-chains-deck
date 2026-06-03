import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { colors, fonts, type, slideBackground } from "../theme";

/**
 * "Through our lens" — course connection + reader's journey, merged. Both are
 * *our* perspective on the paper: the one tool our course gave us (Markov
 * chains), and how the read actually went. Left = the tool, right = my journey.
 */

const clampI = (f: number, r: number[], o: number[]) =>
  interpolate(f, r, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

const JOURNEY = [
  { n: "1", body: "Curious — but only a vague sense of where it was heading." },
  { n: "2", body: "Then the click: the exact place where one step becomes a walk." },
  { n: "3", body: "Now it's obvious in hindsight — the mark of a good reframe." },
];

export const SlideLens = () => {
  const frame = useCurrentFrame();

  const headIn = clampI(frame, [2, 22], [0, 1]);
  const left = clampI(frame, [26, 60], [0, 1]);
  const steps = [
    clampI(frame, [96, 124], [0, 1]),
    clampI(frame, [128, 156], [0, 1]),
    clampI(frame, [160, 188], [0, 1]),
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
        Through our lens
      </div>

      {/* left — the tool our course gave us */}
      <div style={{ position: "absolute", left: 150, top: 300, width: 720, opacity: left }}>
        <div style={{ fontSize: type.caption, fontWeight: 700, letterSpacing: "0.12em", color: colors.accent, marginBottom: 14 }}>
          THE TOOL WE BROUGHT
        </div>
        <div style={{ fontFamily: fonts.mono, fontSize: type.h3, fontWeight: 800, color: colors.accent, marginBottom: 24 }}>
          Markov chains
        </div>
        <div style={{ fontSize: 28, color: colors.textSecondary, lineHeight: 1.5 }}>
          A softmax attention row already sums to 1 — it <b style={{ color: colors.text }}>is</b> a transition
          distribution. The chain we studied was hiding inside the transformer.
          <br />
          <br />
          Everything else — matrix powers, the stationary distribution (
          <span style={{ color: colors.highlight }}>TokenRank</span>), the second eigenvalue (
          <span style={{ fontFamily: fonts.mono }}>λ₂</span>) — falls out of that one tool.
        </div>
      </div>

      {/* divider */}
      <div style={{ position: "absolute", left: 960, top: 300, width: 1, height: 460, background: colors.border, opacity: left }} />

      {/* right — my read */}
      <div style={{ position: "absolute", left: 1040, top: 300, width: 720 }}>
        <div style={{ fontSize: type.caption, fontWeight: 700, letterSpacing: "0.12em", color: colors.highlight, marginBottom: 24, opacity: steps[0] }}>
          MY READ — A READER'S JOURNEY
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          {JOURNEY.map((s, i) => (
            <div key={s.n} style={{ display: "flex", gap: 22, alignItems: "center", opacity: steps[i], transform: `translateX(${(1 - steps[i]) * 16}px)` }}>
              <div
                style={{
                  flexShrink: 0,
                  width: 48,
                  height: 48,
                  borderRadius: 10,
                  background: colors.surfaceRaised,
                  border: `2px solid ${colors.accent}`,
                  display: "grid",
                  placeItems: "center",
                  fontSize: 24,
                  fontWeight: 800,
                  color: colors.accent,
                }}
              >
                {s.n}
              </div>
              <div style={{ fontSize: 28, color: colors.textSecondary, lineHeight: 1.4 }}>{s.body}</div>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
