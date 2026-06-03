import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { colors, fonts, type } from "../theme";
import { TOKENS, ONE_STEP, STEADY_STATE, rankingOf } from "../data/toyMatrix";
import { ParkedMatrix, SHELF } from "../components/ParkedMatrix";

/**
 * Slide 5 — "TokenRank: importance, globally."
 *
 * Beats:
 *  1) name the plateau: TokenRank — bars in the n=1 ("one step") order, mouse on top
 *  2) let the flow propagate → bars re-sort AND re-size into the settled order:
 *     cat overtakes mouse for #1 (recursive importance, callback to Slide 2)
 *  3) why: the tokens pointing at cat are themselves heavily attended
 *  4) PageRank → TokenRank word-swap
 */

const clampI = (f: number, r: number[], o: number[]) =>
  interpolate(f, r, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const rankOneStep = rankingOf(ONE_STEP); // indices high→low at n=1
const rankSteady = rankingOf(STEADY_STATE); // indices high→low at steady state

const TOP_Y = 330;
const ROW_H = 96;
const BAR_X = 760;
const BAR_MAX = 760; // px at value = 0.5
const slotY = (rank: number) => TOP_Y + rank * ROW_H;

export const Slide5TokenRank = () => {
  const frame = useCurrentFrame();

  const barsIn = clampI(frame, [16, 48], [0, 1]);
  const reorder = clampI(frame, [120, 180], [0, 1]); // n=1 order → settled order (the overtaking)
  const swapIn = clampI(frame, [320, 360], [0, 1]); // PageRank → TokenRank
  const putDown = clampI(frame, [334, 368], [0, 1]); // the carried matrix is set down (sinks + fades)

  const captions: Array<{ text: string; win: number[] }> = [
    { text: "The plateau has a name: TokenRank.", win: [6, 24, 110, 124] },
    { text: "Let the flow propagate — and cat overtakes mouse.", win: [128, 146, 232, 246] },
    { text: "Because the tokens pointing at cat are themselves attended.", win: [248, 266, 318, 332] },
    { text: "PageRank — but for tokens.", win: [330, 348, 600, 620] },
  ];

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(120% 120% at 50% 0%, ${colors.bgGradientTop} 0%, ${colors.bgGradientBottom} 70%)`,
        color: colors.text,
        fontFamily: fonts.sans,
      }}
    >
      {captions.map((c, i) => {
        const [a, b, cc, d] = c.win;
        const op = Math.min(clampI(frame, [a, b], [0, 1]), clampI(frame, [cc, d], [1, 0]));
        return (
          <div key={i} style={{ position: "absolute", top: 120, width: "100%", textAlign: "center", fontSize: type.h2, fontWeight: 700, opacity: op }}>
            {c.text}
          </div>
        );
      })}

      {/* Ranked bars */}
      {TOKENS.map((t, i) => {
        const rStart = rankOneStep.indexOf(i);
        const rEnd = rankSteady.indexOf(i);
        const y = lerp(slotY(rStart), slotY(rEnd), reorder);
        const val = lerp(ONE_STEP[i], STEADY_STATE[i], reorder);
        const w = (val / 0.5) * BAR_MAX;
        const isWinner = i === rankSteady[0]; // cat at steady
        const isFaller = i === rankOneStep[0] && i !== rankSteady[0]; // mouse (was #1)
        const barColor = isWinner ? colors.highlight : i === rankOneStep[0] ? colors.accent : colors.accentSoft;
        return (
          <div key={i} style={{ position: "absolute", left: 0, top: y, width: "100%", height: ROW_H, opacity: barsIn }}>
            {/* token label */}
            <div
              style={{
                position: "absolute",
                left: BAR_X - 30,
                top: ROW_H / 2,
                transform: "translate(-100%, -50%)",
                fontSize: 34,
                fontWeight: 700,
                color: isWinner && reorder > 0.5 ? colors.highlight : colors.text,
                whiteSpace: "nowrap",
              }}
            >
              {t.text}
            </div>
            {/* bar */}
            <div
              style={{
                position: "absolute",
                left: BAR_X,
                top: ROW_H / 2,
                transform: "translateY(-50%)",
                width: w,
                height: 56,
                borderRadius: 10,
                background: barColor,
                boxShadow: isWinner && reorder > 0.5 ? `0 0 26px ${colors.highlightGlow}` : "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-end",
                paddingRight: 16,
                fontFamily: fonts.mono,
                fontSize: 26,
                fontWeight: 700,
                color: "#0a0e16",
              }}
            >
              {val.toFixed(2)}
            </div>
            {/* #1 tag on the settled winner */}
            {isWinner && (
              <div
                style={{
                  position: "absolute",
                  left: BAR_X + w + 22,
                  top: ROW_H / 2,
                  transform: "translateY(-50%)",
                  fontSize: 26,
                  fontWeight: 800,
                  color: colors.highlight,
                  opacity: reorder,
                  whiteSpace: "nowrap",
                }}
              >
                ★ TokenRank #1
              </div>
            )}
            {/* rise/fall arrow during reorder */}
            {(isWinner || isFaller) && reorder > 0.05 && reorder < 0.98 && (
              <div
                style={{
                  position: "absolute",
                  left: BAR_X - 90,
                  top: ROW_H / 2,
                  transform: "translateY(-50%)",
                  fontSize: 30,
                  color: isWinner ? colors.good : colors.bad,
                }}
              >
                {isWinner ? "▲" : "▼"}
              </div>
            )}
          </div>
        );
      })}

      {/* n=1 vs settled markers on the sides */}
      <div style={{ position: "absolute", left: 120, top: TOP_Y - 70, fontSize: type.small, color: colors.textMuted, opacity: barsIn * (1 - reorder) }}>
        after 1 step
      </div>
      <div style={{ position: "absolute", left: 120, top: TOP_Y - 70, fontSize: type.small, color: colors.highlight, opacity: reorder }}>
        settled (TokenRank)
      </div>

      {/* PageRank → TokenRank word-swap */}
      <div style={{ position: "absolute", bottom: 90, width: "100%", textAlign: "center", fontSize: type.h3, opacity: swapIn }}>
        <span style={{ color: colors.textMuted, textDecoration: "line-through" }}>PageRank</span>{" "}
        <span style={{ color: colors.textSecondary }}>→</span>{" "}
        <span style={{ color: colors.highlight, fontWeight: 700 }}>TokenRank</span>
      </div>

      {/* Continuity anchor carried from Slides 3–4; here it is set down (sinks + fades). */}
      <ParkedMatrix cx={SHELF.cx} cy={SHELF.cy + putDown * 70} scale={SHELF.scale} opacity={1 - putDown} label={putDown < 0.4} />
    </AbsoluteFill>
  );
};
