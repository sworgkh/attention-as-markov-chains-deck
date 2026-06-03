import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { colors, fonts, type } from "../theme";
import { TOKENS, ATTENTION } from "../data/toyMatrix";

/**
 * Slide 0.5 — Prelude: "Where attention lives" (horizontal).
 *
 * Beats:
 *  1) wide machine — tokens (left) → blocks (attention/feed-forward) → prediction (right)
 *  2) TRAINING — examples stream through, loss ↓, the attention sub-layers update (learn)
 *  3) zoom into one attention sub-layer
 *  4) Q·Kᵀ → softmax → the attention matrix (computed)
 *  5) THROWN AWAY — used for one prediction, then the matrix dissolves/scatters
 *  6) RESCUE — the cells re-gather into the matrix ("what if we don't throw it away?"),
 *     ending on the canonical centered heatmap that Slide 1 opens on (magic-move).
 */

const clampI = (f: number, r: number[], o: number[]) =>
  interpolate(f, r, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const cellAlpha = (v: number) => clampI(v, [0, 0.6], [0.06, 1]);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const N_BLOCKS = 5;
const BLOCK_W = 150;
const BLOCK_GAP = 44;
const BLOCK_X = (i: number) => 360 + i * (BLOCK_W + BLOCK_GAP);
const BLOCK_TOP = 392;
const BLOCK_H = 320;
const ATTN_H = 150;
const FOCUS = 2;
const SPINE_Y = BLOCK_TOP + BLOCK_H / 2;
const ZOOM_ORIGIN = { x: BLOCK_X(FOCUS) + BLOCK_W / 2, y: BLOCK_TOP + ATTN_H / 2 };

export const Slide05Prelude = () => {
  const frame = useCurrentFrame();

  const diagramIn = clampI(frame, [4, 46], [0, 1]);
  // Beat 2 — training
  const trainIn = clampI(frame, [70, 96], [0, 1]);
  const lossVal = clampI(frame, [74, 150], [2.4, 0.22]);
  const forwardT = ((frame - 70) / 30) % 1; // a data pulse sweeping the stack
  const trainPulse = Math.sin((frame - 70) / 4) * 0.5 + 0.5; // attention sub-layers "updating"
  const training = frame >= 66 && frame < 168;
  // Beat 3 — zoom
  const glow = clampI(frame, [175, 205], [0, 1]);
  const zoom = clampI(frame, [185, 250], [0, 1]); // 0→1 progress
  const diagramOut = 1 - clampI(frame, [232, 262], [0, 1]);
  // Beat 4 — detail + heatmap resolves to canonical center
  const detailIn = clampI(frame, [266, 300], [0, 1]);
  const heatFill = clampI(frame, [280, 314], [0, 1]);
  const finalHeat = clampI(frame, [300, 326], [0, 1]);
  // Beat 5 — thrown away (scatter), Beat 6 — rescue (reform)
  const scatterUp = clampI(frame, [344, 394], [0, 1]);
  const reformUp = clampI(frame, [414, 458], [0, 1]);
  const disperse = scatterUp * (1 - reformUp); // 0 → 1 (scatter) → 0 (reform)
  const predictionFlash = Math.min(clampI(frame, [330, 346], [0, 1]), clampI(frame, [360, 380], [1, 0]));

  const matrixShown = Math.max(finalHeat, scatterUp, reformUp);
  const scale = lerp(1, 3.2, zoom);

  const captions: Array<{ text: string; win: number[] }> = [
    { text: "Inside the machine.", win: [4, 24, 64, 78] },
    { text: "Trained on millions of examples — attention learns who looks at whom.", win: [74, 92, 156, 170] },
    { text: "Everything here happens in one attention sub-layer. Zoom in.", win: [180, 198, 252, 266] },
    { text: "Q·Kᵀ → softmax → the attention matrix.", win: [270, 288, 336, 350] },
    { text: "Used for one prediction… then thrown away.", win: [348, 366, 406, 420] },
    { text: "But what if we don't throw it away?", win: [418, 436, 600, 620] },
  ];

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(120% 120% at 50% 0%, ${colors.bgGradientTop} 0%, ${colors.bgGradientBottom} 70%)`,
        color: colors.text,
        fontFamily: fonts.sans,
        overflow: "hidden",
      }}
    >
      {captions.map((c, i) => {
        const [a, b, cc, d] = c.win;
        const op = Math.min(clampI(frame, [a, b], [0, 1]), clampI(frame, [cc, d], [1, 0]));
        return (
          <div key={i} style={{ position: "absolute", top: 110, width: "100%", textAlign: "center", padding: "0 160px", fontSize: type.h3, fontWeight: 700, opacity: op, zIndex: 10 }}>
            {c.text}
          </div>
        );
      })}

      {/* ---- Transformer stack (left→right), zoomed by the camera ---- */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: diagramIn * diagramOut,
          transform: `scale(${scale})`,
          transformOrigin: `${ZOOM_ORIGIN.x}px ${ZOOM_ORIGIN.y}px`,
        }}
      >
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
          <defs>
            <marker id="right" markerWidth="10" markerHeight="10" refX="5" refY="2.5" orient="auto" markerUnits="strokeWidth">
              <path d="M0,0 L5,2.5 L0,5 Z" fill={colors.textMuted} />
            </marker>
          </defs>
          <line x1={250} y1={SPINE_Y} x2={1660} y2={SPINE_Y} stroke={colors.border} strokeWidth={3} markerEnd="url(#right)" opacity={0.6} />
          {/* forward data pulse during training */}
          {training && <circle cx={lerp(260, 1620, forwardT)} cy={SPINE_Y} r={12} fill={colors.accent} opacity={trainIn} />}
          {/* backprop sweep (right→left), dashed, during training */}
          {training && (
            <line
              x1={250}
              y1={SPINE_Y + 60}
              x2={1660}
              y2={SPINE_Y + 60}
              stroke={colors.highlight}
              strokeWidth={2}
              strokeDasharray="10 14"
              strokeDashoffset={frame * 2}
              opacity={trainIn * 0.7}
            />
          )}
        </svg>

        {/* tokens at the left */}
        {TOKENS.map((t, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 170,
              top: BLOCK_TOP + 8 + i * 60,
              transform: "translate(-50%, 0)",
              width: 120,
              height: 48,
              borderRadius: 10,
              background: colors.surfaceRaised,
              border: `1px solid ${colors.border}`,
              display: "grid",
              placeItems: "center",
              fontSize: 22,
              fontWeight: 600,
              color: colors.textSecondary,
            }}
          >
            {t.text}
          </div>
        ))}
        <div style={{ position: "absolute", left: 170, top: BLOCK_TOP + BLOCK_H + 24, transform: "translate(-50%,-50%)", fontSize: type.caption, color: colors.textMuted }}>
          {training ? "training examples" : "tokens in"}
        </div>

        {/* blocks */}
        {Array.from({ length: N_BLOCKS }).map((_, b) => {
          const isFocus = b === FOCUS;
          // during training every attention sub-layer pulses (updating); on zoom, only the focus glows
          const attnGlow = training ? trainIn * (0.12 + 0.26 * trainPulse) : isFocus ? 0.12 + 0.22 * glow : 0.1;
          const attnLit = (training && trainPulse > 0.5) || (isFocus && glow > 0.1);
          return (
            <div key={b} style={{ position: "absolute", left: BLOCK_X(b), top: BLOCK_TOP, width: BLOCK_W, height: BLOCK_H, borderRadius: 14, overflow: "hidden", border: `1px solid ${colors.border}` }}>
              <div
                style={{
                  height: ATTN_H,
                  display: "grid",
                  placeItems: "center",
                  fontSize: 19,
                  fontWeight: attnLit ? 700 : 500,
                  color: attnLit ? colors.accent : colors.textSecondary,
                  background: `rgba(91,140,255,${attnGlow})`,
                  boxShadow: attnLit ? `inset 0 0 ${28 * (training ? trainPulse : glow)}px ${colors.accentGlow}` : "none",
                  borderBottom: `1px solid ${colors.border}`,
                }}
              >
                attention
              </div>
              <div style={{ height: BLOCK_H - ATTN_H, display: "grid", placeItems: "center", color: colors.textMuted, fontSize: 16, background: colors.surface }}>
                feed-forward
              </div>
            </div>
          );
        })}

        {/* prediction at the right + loss readout during training */}
        <div style={{ position: "absolute", left: 1640, top: SPINE_Y, transform: "translate(-50%,-50%)", textAlign: "center" }}>
          <div style={{ padding: "10px 20px", borderRadius: 10, background: "rgba(255,180,84,0.16)", border: `1px solid ${colors.highlight}`, fontSize: 22, fontWeight: 600, color: colors.highlight }}>
            prediction
          </div>
          {training && (
            <div style={{ marginTop: 12, fontFamily: fonts.mono, fontSize: 22, color: colors.good, opacity: trainIn }}>
              loss ↓ {lossVal.toFixed(2)}
            </div>
          )}
        </div>
      </div>

      {/* ---- Detail: Q·Kᵀ → softmax → heatmap (dissolved in after the zoom) ---- */}
      <div style={{ position: "absolute", inset: 0, opacity: detailIn * (1 - finalHeat), display: "grid", placeItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
          <div style={{ display: "flex", gap: 16 }}>
            {["Q", "K", "V"].map((s) => (
              <div key={s} style={{ width: 70, height: 200, borderRadius: 10, background: colors.surfaceRaised, border: `1px solid ${colors.border}`, display: "grid", placeItems: "center", fontFamily: fonts.mono, fontSize: 32, fontWeight: 700, color: colors.textSecondary }}>
                {s}
              </div>
            ))}
          </div>
          <div style={{ fontFamily: fonts.mono, fontSize: 30, color: colors.textSecondary }}>
            QKᵀ→<span style={{ color: colors.accent }}>softmax</span>→
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 64px)", gridAutoRows: "64px", gap: 6 }}>
            {ATTENTION.map((row, i) =>
              row.map((v, j) => (
                <div key={`${i}-${j}`} style={{ width: 64, height: 64, borderRadius: 8, background: `rgba(91,140,255,${cellAlpha(v) * heatFill})`, border: `1px solid ${colors.border}` }} />
              )),
            )}
          </div>
        </div>
      </div>

      {/* "→ prediction" flash as the matrix is used, just before it's thrown away */}
      <div
        style={{
          position: "absolute",
          left: 960,
          top: 470,
          transform: "translate(-50%, -50%)",
          fontSize: type.h3,
          color: colors.highlight,
          fontWeight: 700,
          opacity: predictionFlash,
        }}
      >
        → one prediction
      </div>

      {/* ---- Canonical centered heatmap: computed → scatters (thrown away) → re-gathers (rescued) ---- */}
      <div style={{ position: "absolute", inset: 0, opacity: matrixShown }}>
        {ATTENTION.map((row, i) =>
          row.map((v, j) => {
            // deterministic scatter vector per cell
            const dx = (j - 2) * 200 + (((i * 13 + j * 7) % 5) - 2) * 70;
            const dy = (i - 2) * 200 + (((i * 7 + j * 11) % 5) - 2) * 70;
            const cx = 960 + (j - 2) * 98 + disperse * dx;
            const cy = 672 + (i - 2) * 98 + disperse * dy;
            return (
              <div
                key={`fh-${i}-${j}`}
                style={{
                  position: "absolute",
                  left: cx,
                  top: cy,
                  width: 92,
                  height: 92,
                  transform: `translate(-50%, -50%) scale(${lerp(1, 0.5, disperse)}) rotate(${disperse * ((i + j) % 2 ? 40 : -40)}deg)`,
                  borderRadius: 11,
                  background: `rgba(91,140,255,${cellAlpha(v)})`,
                  border: `1px solid ${colors.border}`,
                  opacity: 1 - disperse,
                }}
              />
            );
          }),
        )}
      </div>
    </AbsoluteFill>
  );
};
