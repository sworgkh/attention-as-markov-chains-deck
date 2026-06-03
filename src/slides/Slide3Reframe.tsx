import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { colors, fonts, type } from "../theme";
import { TOKENS, ATTENTION } from "../data/toyMatrix";

/**
 * Slide 3 — "softmax is secretly a Markov chain" (the aha). Six beats:
 *  1) lift chased's row out as a strip of 5 labeled values
 *  2) add them up → running Σ lands on 1.00 (and all ≥ 0)
 *  3) the values rise into probability bars → "a probability distribution"
 *  4) a walker stands on chased and HOPS, weighted by the row → odds of a jump
 *  5) draw it: chased's row entries become weighted out-arrows (one node's exits)
 *  6) stack every row → the full Markov chain, shown matrix ⇄ graph
 */

const FEATURED = 2; // chased
const ROW = ATTENTION[FEATURED]; // [0.05, 0.50, 0.05, 0.05, 0.35]

const clampI = (f: number, r: [number, number], o: [number, number]) =>
  interpolate(f, r, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const cellAlpha = (v: number) => clampI(v, [0, 0.6], [0.06, 1]);

// Row-strip layout (beats 1–3)
const CELL_W = 156;
const STRIP_X = (i: number) => 608 + 176 * i;
const STRIP_Y = 330;

// Pentagon node layout (beats 4–6), left half of the stage
const GCX = 660;
const GCY = 600;
const GR = 250;
const NODE_X = (i: number) => GCX + GR * Math.cos(-Math.PI / 2 + (i * 2 * Math.PI) / 5);
const NODE_Y = (i: number) => GCY + GR * Math.sin(-Math.PI / 2 + (i * 2 * Math.PI) / 5);

// Walker hop schedule (beat 4): destinations sampled from chased's row,
// weighted toward cat(1)/mouse(4), the 'the's almost never.
const HOPS = [1, 4, 1, 2, 1, 4, 1]; // leans cat (50%) over mouse (35%), one rare self-hop
const HOP_START = 202;
const HOP_LEN = 7;

// Mini transition matrix (beat 6), right half
const MAT_CELL = 58;
const MAT_X0 = 1230;
const MAT_Y0 = 430;

// Non-overlapping fade windows [fadeInStart, fadeInEnd, fadeOutStart, fadeOutEnd],
// aligned to the beat stops [50,110,160,250,310,388] so each caption is fully
// shown at its stop and gone before the next appears.
const CAPTIONS: Array<{ text: string; win: [number, number, number, number] }> = [
  { text: "Look at just one row.", win: [6, 24, 55, 70] },
  { text: "Every value ≥ 0, and they add up to 1.", win: [76, 92, 118, 132] },
  { text: "So it's a probability distribution.", win: [136, 152, 172, 186] },
  { text: "Probabilities of where to jump.", win: [190, 208, 256, 270] },
  { text: "One row = one token's exits.", win: [264, 282, 316, 330] },
  { text: "Stack every row ⇒ a Markov chain.", win: [322, 340, 600, 620] },
];

export const Slide3Reframe = () => {
  const frame = useCurrentFrame();

  // The attention matrix is recalled at center, then parks (small) in the
  // bottom-left corner as a persistent reference; chased's row "zooms" out to
  // become the center strip. Fits inside beat 1 so downstream timing is unchanged.
  const matrixPark = clampI(frame, [10, 40], [0, 1]);
  const stripIn = clampI(frame, [22, 48], [0, 1]);
  const addedCount = frame < 58 ? 0 : Math.min(5, Math.floor((frame - 58) / 9) + 1);
  const runningSum = ROW.slice(0, addedCount).reduce((a, b) => a + b, 0);
  const sumIn = clampI(frame, [56, 70], [0, 1]);
  const barsIn = clampI(frame, [118, 150], [0, 1]);
  const moveP = clampI(frame, [168, 196], [0, 1]); // strip → pentagon nodes
  const arrowsIn = clampI(frame, [258, 300], [0, 1]); // chased's out-arrows
  const chainIn = clampI(frame, [318, 372], [0, 1]); // full chain + matrix

  // Walker position + landing tally
  const walker = (() => {
    if (frame < HOP_START) return { x: NODE_X(FEATURED), y: NODE_Y(FEATURED), counts: [0, 0, 0, 0, 0] };
    const k = Math.floor((frame - HOP_START) / HOP_LEN);
    const localT = ((frame - HOP_START) % HOP_LEN) / HOP_LEN;
    const idx = Math.min(k, HOPS.length - 1);
    const target = HOPS[idx];
    const e = ease(Math.min(1, localT * 1.5));
    const counts = [0, 0, 0, 0, 0];
    for (let j = 0; j < Math.min(k, HOPS.length); j++) counts[HOPS[j]]++;
    return {
      x: lerp(NODE_X(FEATURED), NODE_X(target), e),
      y: lerp(NODE_Y(FEATURED), NODE_Y(target), e),
      counts,
    };
  })();

  const stripFade = 1 - moveP; // strip/bars fade as nodes take over
  const nodeIn = moveP;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(120% 120% at 50% 0%, ${colors.bgGradientTop} 0%, ${colors.bgGradientBottom} 70%)`,
        color: colors.text,
        fontFamily: fonts.sans,
      }}
    >
      {/* Evolving caption */}
      {CAPTIONS.map((c, i) => {
        const [a, b, cc, d] = c.win;
        const op = Math.min(clampI(frame, [a, b], [0, 1]), clampI(frame, [cc, d], [1, 0]));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              top: 120,
              width: "100%",
              textAlign: "center",
              fontSize: type.h2,
              fontWeight: 700,
              opacity: op,
            }}
          >
            {c.text}
          </div>
        );
      })}

      {/* Recalled attention matrix: opens centered & sized to MATCH Slide 1's
          ending heatmap (center 960,672 · cell 92 · spacing 98) so the fade from
          Slide 1 reads as the same matrix persisting; then parks bottom-left. */}
      <div
        style={{
          position: "absolute",
          left: lerp(960, 172, matrixPark),
          top: lerp(672, 850, matrixPark),
          transform: `translate(-50%, -50%) scale(${lerp(1, 0.42, matrixPark)})`,
          opacity: 1, // the Deck's fade transition handles the cross-dissolve from Slide 1
          display: "grid",
          gridTemplateColumns: "repeat(5, 92px)",
          gridAutoRows: "92px",
          gap: 6,
        }}
      >
        {ATTENTION.map((row, i) =>
          row.map((v, j) => (
            <div
              key={`mx-${i}-${j}`}
              style={{
                width: 92,
                height: 92,
                borderRadius: 11,
                background: `rgba(91,140,255,${cellAlpha(v)})`,
                border: `2px solid ${i === FEATURED ? colors.accent : colors.border}`,
                boxShadow: i === FEATURED ? `0 0 ${(1 - matrixPark) * 16}px ${colors.accentGlow}` : "none",
              }}
            />
          )),
        )}
      </div>
      <div
        style={{
          position: "absolute",
          left: 172,
          top: 956,
          transform: "translate(-50%, 0)",
          fontSize: type.caption,
          color: colors.textMuted,
          opacity: matrixPark,
        }}
      >
        attention matrix
      </div>

      {/* ---- Beats 1–3: the row strip + sum + bars ---- */}
      <div style={{ position: "absolute", inset: 0, opacity: stripFade }}>
        {ROW.map((v, i) => {
          const added = i < addedCount;
          return (
            <div key={`cell-${i}`}>
              {/* value cell */}
              <div
                style={{
                  position: "absolute",
                  left: STRIP_X(i),
                  top: STRIP_Y,
                  width: CELL_W,
                  height: 110,
                  transform: "translate(-50%, -50%)",
                  borderRadius: 14,
                  background: `rgba(91,140,255,${cellAlpha(v)})`,
                  border: `2px solid ${added ? colors.accent : colors.border}`,
                  boxShadow: added ? `0 0 16px ${colors.accentGlow}` : "none",
                  opacity: stripIn,
                  display: "grid",
                  placeItems: "center",
                  fontFamily: fonts.mono,
                  fontSize: 34,
                  fontWeight: 700,
                }}
              >
                {v.toFixed(2)}
              </div>
              {/* token label */}
              <div
                style={{
                  position: "absolute",
                  left: STRIP_X(i),
                  top: STRIP_Y + 86,
                  transform: "translate(-50%, -50%)",
                  fontSize: 24,
                  color: colors.textSecondary,
                  opacity: stripIn,
                }}
              >
                {TOKENS[i].text}
              </div>
              {/* probability bar (beat 3), grows up from a baseline */}
              <div
                style={{
                  position: "absolute",
                  left: STRIP_X(i),
                  top: 760 - v * 360 * barsIn,
                  width: 92,
                  height: v * 360 * barsIn,
                  transform: "translate(-50%, 0)",
                  borderRadius: "8px 8px 0 0",
                  background: colors.accent,
                  opacity: barsIn,
                }}
              />
              {/* bar value caption */}
              <div
                style={{
                  position: "absolute",
                  left: STRIP_X(i),
                  top: 778,
                  transform: "translate(-50%, 0)",
                  fontFamily: fonts.mono,
                  fontSize: 20,
                  color: colors.textSecondary,
                  opacity: barsIn,
                }}
              >
                {Math.round(v * 100)}%
              </div>
            </div>
          );
        })}

        {/* Running sum readout (beat 2) */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 470,
            transform: "translate(-50%, -50%)",
            fontFamily: fonts.mono,
            fontSize: 56,
            fontWeight: 800,
            opacity: sumIn * (1 - barsIn * 0.0),
            color: addedCount >= 5 ? colors.highlight : colors.text,
          }}
        >
          Σ = {runningSum.toFixed(2)}
        </div>
      </div>

      {/* ---- Beats 4–6: the Markov chain graph ---- */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <marker id="ar3" markerWidth="9" markerHeight="9" refX="6.5" refY="3" orient="auto" markerUnits="strokeWidth">
            <path d="M0,0 L7,3 L0,6 Z" fill={colors.accent} />
          </marker>
        </defs>

        {/* chased's out-arrows (beat 5) */}
        {arrowsIn > 0 &&
          ROW.map((v, j) => {
            if (j === FEATURED) return null;
            const fx = NODE_X(FEATURED);
            const fy = NODE_Y(FEATURED);
            const tx = NODE_X(j);
            const ty = NODE_Y(j);
            const dx = tx - fx;
            const dy = ty - fy;
            const len = Math.hypot(dx, dy);
            const ux = dx / len;
            const uy = dy / len;
            const draw = arrowsIn * (1 - chainIn * 0); // stays
            const x1 = fx + ux * 56;
            const y1 = fy + uy * 56;
            const x2 = fx + ux * (len - 60) * draw + ux * 0;
            const y2 = fy + uy * (len - 60) * draw + uy * 0;
            return (
              <line
                key={`a-${j}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={colors.accent}
                strokeWidth={2 + v * 22}
                opacity={clampI(v, [0, 0.5], [0.3, 0.95]) * arrowsIn}
                markerEnd={draw > 0.96 ? "url(#ar3)" : undefined}
              />
            );
          })}

        {/* full chain: every row's strong edges (beat 6) */}
        {chainIn > 0 &&
          ATTENTION.map((row, i) =>
            row.map((v, j) => {
              if (i === j || v < 0.12 || i === FEATURED) return null; // chased already drawn
              const fx = NODE_X(i);
              const fy = NODE_Y(i);
              const tx = NODE_X(j);
              const ty = NODE_Y(j);
              const dx = tx - fx;
              const dy = ty - fy;
              const len = Math.hypot(dx, dy);
              const ux = dx / len;
              const uy = dy / len;
              return (
                <line
                  key={`c-${i}-${j}`}
                  x1={fx + ux * 56}
                  y1={fy + uy * 56}
                  x2={tx - ux * 60}
                  y2={ty - uy * 60}
                  stroke={colors.textSecondary}
                  strokeWidth={1 + v * 14}
                  opacity={clampI(v, [0.12, 0.5], [0.18, 0.6]) * chainIn}
                  markerEnd="url(#ar3)"
                />
              );
            }),
          )}
      </svg>

      {/* Nodes (tokens migrate from strip into the pentagon) */}
      {TOKENS.map((t, i) => {
        const x = lerp(STRIP_X(i), NODE_X(i), moveP);
        const y = lerp(STRIP_Y + 86, NODE_Y(i), moveP);
        const isChased = i === FEATURED;
        return (
          <div
            key={`node-${i}`}
            style={{
              position: "absolute",
              left: x,
              top: y,
              transform: "translate(-50%, -50%)",
              padding: "12px 22px",
              borderRadius: 14,
              background: nodeIn > 0.05 ? (isChased ? "rgba(91,140,255,0.18)" : colors.surfaceRaised) : "transparent",
              border: nodeIn > 0.05 ? `2px solid ${isChased ? colors.accent : colors.border}` : "2px solid transparent",
              color: isChased ? colors.accent : colors.text,
              fontWeight: 700,
              fontSize: 26,
              opacity: Math.max(nodeIn, moveP < 0.05 ? 0 : 1),
              whiteSpace: "nowrap",
            }}
          >
            {t.text}
            {/* landing tally (beat 4) */}
            {walker.counts[i] > 0 && (
              <span
                style={{
                  marginLeft: 10,
                  fontFamily: fonts.mono,
                  fontSize: 20,
                  color: colors.highlight,
                  opacity: 1 - chainIn, // fade tallies once the full chain forms
                }}
              >
                ×{walker.counts[i]}
              </span>
            )}
          </div>
        );
      })}

      {/* Walker (beat 4) */}
      {frame >= HOP_START - 2 && chainIn < 0.05 && (
        <div
          style={{
            position: "absolute",
            left: walker.x,
            top: walker.y,
            width: 26,
            height: 26,
            transform: "translate(-50%, -50%)",
            borderRadius: "50%",
            background: colors.highlight,
            boxShadow: `0 0 22px ${colors.highlightGlow}`,
          }}
        />
      )}

      {/* ---- Beat 6: mini transition matrix on the right ---- */}
      {chainIn > 0 && (
        <div style={{ position: "absolute", inset: 0, opacity: chainIn }}>
          {ATTENTION.map((row, i) =>
            row.map((v, j) => (
              <div
                key={`m-${i}-${j}`}
                style={{
                  position: "absolute",
                  left: MAT_X0 + j * MAT_CELL,
                  top: MAT_Y0 + i * MAT_CELL,
                  width: MAT_CELL - 5,
                  height: MAT_CELL - 5,
                  borderRadius: 7,
                  background: `rgba(91,140,255,${cellAlpha(v)})`,
                  border: `1px solid ${colors.border}`,
                }}
              />
            )),
          )}
          {/* labels */}
          <div
            style={{
              position: "absolute",
              left: MAT_X0 + 2.5 * MAT_CELL,
              top: MAT_Y0 - 36,
              transform: "translate(-50%, 0)",
              fontSize: type.small,
              color: colors.textSecondary,
              whiteSpace: "nowrap",
            }}
          >
            transition matrix
          </div>
          {/* "Markov chain" label under the graph, mirroring the matrix label */}
          <div
            style={{
              position: "absolute",
              left: GCX,
              top: GCY + GR + 56,
              transform: "translate(-50%, 0)",
              fontSize: type.small,
              color: colors.textSecondary,
              whiteSpace: "nowrap",
            }}
          >
            Markov chain
          </div>
          {/* ⇄ between graph and matrix */}
          <div
            style={{
              position: "absolute",
              left: 1110,
              top: MAT_Y0 + 2.5 * MAT_CELL - 20,
              fontSize: 64,
              color: colors.highlight,
              fontWeight: 800,
            }}
          >
            ⇄
          </div>
        </div>
      )}

      {/* Closing line (beat 6) */}
      <div
        style={{
          position: "absolute",
          bottom: 90,
          width: "100%",
          textAlign: "center",
          fontSize: type.h3,
          color: colors.textSecondary,
          opacity: clampI(frame, [342, 372], [0, 1]),
        }}
      >
        Nobody added anything — we just <span style={{ color: colors.highlight, fontWeight: 700 }}>read it differently</span>.
      </div>
    </AbsoluteFill>
  );
};
