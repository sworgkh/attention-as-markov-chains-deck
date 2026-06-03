import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { colors, fonts, type, slideBackground } from "../theme";
import { TOKENS } from "../data/toyMatrix";

/**
 * "The blind spot" — the problem, posed BEFORE attention is formally explained.
 * No matrix, no softmax, no eigen-anything yet (that's the build's job). Just the
 * intuition: a word looks at another word — and we only ever read that one look.
 *   1) the sentence + a single "glance" arrow
 *   2) what if that glance is only step one — of something meant to repeat?
 *   3) name the gap + punch line
 */

const clampI = (f: number, r: number[], o: number[]) =>
  interpolate(f, r, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

const WORDS = TOKENS.map((t) => t.text); // the cat chased the mouse
const WORD_Y = 470;
const WORD_X = WORDS.map((_, i) => 960 + (i - (WORDS.length - 1) / 2) * 200);

export const SlideGap = () => {
  const frame = useCurrentFrame();

  const headIn = clampI(frame, [4, 26], [0, 1]);
  const wordsIn = clampI(frame, [16, 44], [0, 1]);
  const glanceIn = clampI(frame, [50, 82], [0, 1]); // beat 1 — one arrow
  const iterIn = clampI(frame, [110, 142], [0, 1]); // beat 2 — and then?
  const gapIn = clampI(frame, [196, 230], [0, 1]); // beat 3 — name the gap
  const punchIn = clampI(frame, [238, 270], [0, 1]);

  const captions: Array<{ text: string; win: number[] }> = [
    { text: "A word looks at the words it cares about — and we read that one look.", win: [58, 80, 150, 160] },
    { text: "But what if that look is only step one — of something meant to repeat?", win: [118, 140, 188, 196] },
    { text: "What happens across many steps — where the looking actually leads — goes unread.", win: [202, 224, 304, 324] },
  ];

  // one glance: "chased" (idx 2) → "cat" (idx 1)
  const gx = WORD_X[2];
  const cx = WORD_X[1];

  return (
    <AbsoluteFill style={{ background: slideBackground, color: colors.text, fontFamily: fonts.sans }}>
      {/* eyebrow */}
      <div
        style={{
          position: "absolute",
          top: 80,
          width: "100%",
          textAlign: "center",
          fontSize: type.caption,
          fontWeight: 700,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          color: colors.accent,
          opacity: headIn,
        }}
      >
        The problem · what's missing
      </div>

      {/* headline */}
      <div
        style={{
          position: "absolute",
          top: 118,
          width: "100%",
          textAlign: "center",
          fontSize: type.h2,
          fontWeight: 700,
          opacity: headIn,
          transform: `translateY(${(1 - headIn) * -12}px)`,
        }}
      >
        We read attention in a single glance
      </div>

      {/* the glance arrow (drawn above the words) */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <marker id="glance" markerWidth="10" markerHeight="10" refX="7" refY="3" orient="auto" markerUnits="strokeWidth">
            <path d="M0,0 L7,3 L0,6 Z" fill={colors.highlight} />
          </marker>
        </defs>
        <path
          d={`M ${gx} ${WORD_Y - 34} Q ${(gx + cx) / 2} ${WORD_Y - 130} ${cx} ${WORD_Y - 34}`}
          fill="none"
          stroke={colors.highlight}
          strokeWidth={3}
          opacity={glanceIn}
          markerEnd="url(#glance)"
          strokeDasharray={620}
          strokeDashoffset={620 * (1 - glanceIn)}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          left: (gx + cx) / 2,
          top: WORD_Y - 150,
          transform: "translate(-50%, -50%)",
          fontSize: type.small,
          color: colors.highlight,
          fontWeight: 700,
          opacity: glanceIn,
        }}
      >
        one glance
      </div>

      {/* the sentence */}
      {WORDS.map((w, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: WORD_X[i],
            top: WORD_Y,
            transform: "translate(-50%, -50%)",
            fontSize: 40,
            fontWeight: 700,
            color: i === 1 || i === 2 ? colors.text : colors.textSecondary,
            opacity: wordsIn,
          }}
        >
          {w}
        </div>
      ))}

      {/* beat 2 — and then? a faded trail forward */}
      <div
        style={{
          position: "absolute",
          left: WORD_X[WORDS.length - 1] + 120,
          top: WORD_Y,
          transform: "translateY(-50%)",
          display: "flex",
          alignItems: "center",
          gap: 16,
          opacity: iterIn,
          color: colors.textMuted,
          fontSize: 38,
          fontWeight: 700,
        }}
      >
        <span style={{ opacity: 0.7 }}>→</span>
        <span style={{ opacity: 0.45 }}>→</span>
        <span style={{ opacity: 0.25 }}>→</span>
        <span style={{ color: colors.highlight, fontSize: 56, fontWeight: 900 }}>?</span>
      </div>

      {/* per-beat captions */}
      {captions.map((c, i) => {
        const [a, b, cc, d] = c.win;
        const op = Math.min(clampI(frame, [a, b], [0, 1]), clampI(frame, [cc, d], [1, 0]));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              top: 660,
              left: "50%",
              transform: "translateX(-50%)",
              width: 1380,
              textAlign: "center",
              fontSize: 30,
              lineHeight: 1.4,
              color: colors.textSecondary,
              opacity: op,
            }}
          >
            {c.text}
          </div>
        );
      })}

      {/* the gap card */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 760,
          transform: `translateX(-50%) translateY(${(1 - gapIn) * 14}px)`,
          width: 1100,
          opacity: gapIn,
          padding: "22px 30px",
          borderRadius: 14,
          background: colors.surface,
          border: `1px solid ${colors.accent}`,
          textAlign: "center",
          lineHeight: 1.4,
        }}
      >
        <span style={{ fontSize: type.small, fontWeight: 700, color: colors.accent }}>The gap: </span>
        <span style={{ fontSize: 27 }}>
          no simple, <b>training-free</b> way to follow where that looking leads.
        </span>
      </div>

      {/* punch line */}
      <div
        style={{
          position: "absolute",
          bottom: 70,
          width: "100%",
          textAlign: "center",
          fontSize: type.h3,
          fontWeight: 700,
          color: colors.highlight,
          opacity: punchIn,
        }}
      >
        Everyone stares at one step of a process built to be iterated.
      </div>
    </AbsoluteFill>
  );
};
