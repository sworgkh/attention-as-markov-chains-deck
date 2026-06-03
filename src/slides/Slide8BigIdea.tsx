import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { colors, fonts, type } from "../theme";
import { TOKENS, ATTENTION, STEADY_STATE, rankingOf } from "../data/toyMatrix";

/**
 * Slide 8 — "The big idea" (closer). Three beats; the takeaway assembles one
 * clause per beat while a small visual callback morphs:
 *   row (Slide 1) → chain walk (Slides 3–4) → TokenRank ranking (Slide 5).
 */

const clampI = (f: number, r: number[], o: number[]) =>
  interpolate(f, r, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const cellAlpha = (v: number) => clampI(v, [0, 0.6], [0.06, 1]);

const ROW = ATTENTION[2]; // chased's row
const rankSteady = rankingOf(STEADY_STATE);

const CX = 960;
const CY = 640;

export const Slide8BigIdea = () => {
  const frame = useCurrentFrame();

  // Three clauses of the takeaway
  const l1 = clampI(frame, [8, 30], [0, 1]);
  const l2 = clampI(frame, [78, 100], [0, 1]);
  const l3 = clampI(frame, [158, 182], [0, 1]);

  // Visual callbacks (cross-faded)
  const rowV = Math.min(clampI(frame, [16, 40], [0, 1]), clampI(frame, [78, 104], [1, 0]));
  const chainV = Math.min(clampI(frame, [84, 110], [0, 1]), clampI(frame, [156, 182], [1, 0]));
  const rankV = clampI(frame, [162, 196], [0, 1]);
  const rankOut = clampI(frame, [238, 268], [1, 0]); // clear the stage for the takeaway
  const takeawayIn = clampI(frame, [238, 272], [0, 1]); // the single climax
  const titleIn = clampI(frame, [278, 300], [0, 1]);

  const nodeX = (i: number) => CX + 200 * Math.cos(-Math.PI / 2 + (i * 2 * Math.PI) / 5);
  const nodeY = (i: number) => CY + 150 * Math.sin(-Math.PI / 2 + (i * 2 * Math.PI) / 5);

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(120% 120% at 50% 10%, ${colors.bgGradientTop} 0%, ${colors.bgGradientBottom} 70%)`,
        color: colors.text,
        fontFamily: fonts.sans,
      }}
    >
      {/* The one-line takeaway, assembled in three clauses */}
      <div style={{ position: "absolute", top: 150, width: "100%", textAlign: "center", padding: "0 200px" }}>
        <div style={{ fontSize: 60, fontWeight: 800, lineHeight: 1.25 }}>
          <span style={{ opacity: l1 }}>Attention isn't a glance.</span>{" "}
          <span style={{ opacity: l2, color: colors.accent }}>It's the first step of a walk —</span>{" "}
          <span style={{ opacity: l3, color: colors.highlight }}>and the walk is where the meaning lives.</span>
        </div>
      </div>

      {/* Visual callback 1: the row (Slide 1) */}
      <div style={{ position: "absolute", inset: 0, opacity: rowV }}>
        {ROW.map((v, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: CX - 5 * 86 + i * 172 + 86,
              top: CY,
              width: 150,
              height: 96,
              transform: "translate(-50%, -50%)",
              borderRadius: 12,
              background: `rgba(91,140,255,${cellAlpha(v)})`,
              border: `2px solid ${i === 2 ? colors.accent : colors.border}`,
              display: "grid",
              placeItems: "center",
              fontFamily: fonts.mono,
              fontSize: 30,
              fontWeight: 700,
            }}
          >
            {v.toFixed(2)}
          </div>
        ))}
      </div>

      {/* Visual callback 2: the chain walk (Slides 3–4) */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, opacity: chainV }}>
        {ATTENTION.map((row, i) =>
          row.map((v, j) =>
            i === j || v < 0.2 ? null : (
              <line
                key={`${i}-${j}`}
                x1={nodeX(i)}
                y1={nodeY(i)}
                x2={nodeX(j)}
                y2={nodeY(j)}
                stroke={colors.accent}
                strokeWidth={1 + v * 10}
                opacity={0.5}
              />
            ),
          ),
        )}
        {TOKENS.map((t, i) => (
          <g key={i}>
            <circle cx={nodeX(i)} cy={nodeY(i)} r={34} fill={colors.surfaceRaised} stroke={colors.accent} strokeWidth={2} />
            <text x={nodeX(i)} y={nodeY(i) + 7} fill={colors.text} fontSize={20} fontFamily={fonts.sans} textAnchor="middle">
              {t.text}
            </text>
          </g>
        ))}
      </svg>

      {/* Visual callback 3: the TokenRank ranking (Slide 5) */}
      <div style={{ position: "absolute", inset: 0, opacity: rankV * rankOut }}>
        {rankSteady.slice(0, 3).map((tok, rank) => {
          const v = STEADY_STATE[tok];
          const w = (v / 0.35) * 520;
          const top = rank === 0;
          return (
            <div key={tok} style={{ position: "absolute", left: CX - 260, top: CY - 90 + rank * 80, display: "flex", alignItems: "center", gap: 18 }}>
              <span style={{ width: 120, textAlign: "right", fontSize: 28, fontWeight: 700, color: top ? colors.highlight : colors.text }}>
                {TOKENS[tok].text}
              </span>
              <div
                style={{
                  width: w,
                  height: 50,
                  borderRadius: 9,
                  background: top ? colors.highlight : colors.accentSoft,
                  display: "flex",
                  alignItems: "center",
                  paddingLeft: 14,
                  color: "#0a0e16",
                  fontWeight: 800,
                  fontFamily: fonts.mono,
                  fontSize: 22,
                }}
              >
                {top ? "★ #1" : ""}
              </div>
            </div>
          );
        })}
      </div>

      {/* The single climax: the takeaway, merged in from the reflection */}
      <div
        style={{
          position: "absolute",
          top: 560,
          width: "100%",
          textAlign: "center",
          padding: "0 240px",
          opacity: takeawayIn,
          transform: `translateY(${(1 - takeawayIn) * 16}px)`,
        }}
      >
        <div style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.3 }}>
          Same object, <span style={{ color: colors.highlight }}>new eyes</span> — seeing the familiar differently is
          where the next idea begins.
        </div>
      </div>

      {/* Closing title / credit */}
      <div style={{ position: "absolute", bottom: 70, width: "100%", textAlign: "center", fontSize: type.small, color: colors.textMuted, opacity: titleIn }}>
        Attention as Discrete-Time Markov Chains · Erel, Dünkel et al., 2025
      </div>
    </AbsoluteFill>
  );
};
