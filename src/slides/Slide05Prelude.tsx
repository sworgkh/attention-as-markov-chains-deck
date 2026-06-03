import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { colors, fonts, type } from "../theme";
import { TOKENS, ATTENTION } from "../data/toyMatrix";

/**
 * Slide 0.5 — Prelude: "Where attention lives" (horizontal).
 * Orients the audience: the whole transformer stack laid out left→right, then a
 * camera push-in to one attention sub-layer, resolving into the attention-matrix
 * heatmap that Slide 1 opens on.
 *
 * Beats:
 *  1) the stack builds (tokens left → blocks → prediction right)
 *  2) one attention sub-layer glows ("attention, then feed-forward")
 *  3) camera pushes in toward it
 *  4) Q·Kᵀ → softmax → the attention heatmap (hands off to Slide 1)
 */

const clampI = (f: number, r: number[], o: number[]) =>
  interpolate(f, r, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const cellAlpha = (v: number) => clampI(v, [0, 0.6], [0.06, 1]);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const N_BLOCKS = 5;
const BLOCK_W = 150;
const BLOCK_GAP = 44;
const BLOCK_X = (i: number) => 360 + i * (BLOCK_W + BLOCK_GAP); // left→right
const BLOCK_TOP = 392;
const BLOCK_H = 320;
const ATTN_H = 150; // attention sub-layer height (top of each block)
const FOCUS = 2; // which block's attention sub-layer we zoom into
const SPINE_Y = BLOCK_TOP + BLOCK_H / 2;
const ZOOM_ORIGIN = { x: BLOCK_X(FOCUS) + BLOCK_W / 2, y: BLOCK_TOP + ATTN_H / 2 };

export const Slide05Prelude = () => {
  const frame = useCurrentFrame();

  const buildIn = clampI(frame, [4, 46], [0, 1]);
  const glow = clampI(frame, [66, 100], [0, 1]);
  const zoom = clampI(frame, [124, 188], [1, 2.6]);
  const diagramFade = 1 - clampI(frame, [196, 224], [0, 1]);
  const detailIn = clampI(frame, [202, 236], [0, 1]);
  const heatFill = clampI(frame, [216, 250], [0, 1]);
  // Final beat: the heatmap migrates to the canonical centered position/size so
  // Slide 1 can open on exactly this frame (the 0.5→1 magic-move).
  const finalHeat = clampI(frame, [238, 262], [0, 1]);

  const captions: Array<{ text: string; win: number[] }> = [
    { text: "Inside the machine.", win: [6, 24, 56, 70] },
    { text: "Each block: tokens look at each other (attention), then think (feed-forward).", win: [72, 90, 116, 128] },
    { text: "Everything here happens in one attention sub-layer. Zoom in.", win: [130, 148, 192, 204] },
    { text: "Q·Kᵀ → softmax → the attention matrix.", win: [206, 224, 600, 620] },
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

      {/* ---- The transformer stack, laid out left→right (zoomed by the camera) ---- */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: buildIn * diagramFade,
          transform: `scale(${zoom})`,
          transformOrigin: `${ZOOM_ORIGIN.x}px ${ZOOM_ORIGIN.y}px`,
        }}
      >
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
          <defs>
            <marker id="right" markerWidth="10" markerHeight="10" refX="5" refY="2.5" orient="auto" markerUnits="strokeWidth">
              <path d="M0,0 L5,2.5 L0,5 Z" fill={colors.textMuted} />
            </marker>
          </defs>
          {/* flow arrow, left → right */}
          <line x1={250} y1={SPINE_Y} x2={1660} y2={SPINE_Y} stroke={colors.border} strokeWidth={3} markerEnd="url(#right)" opacity={0.6} />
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
          tokens in
        </div>

        {/* blocks, left → right */}
        {Array.from({ length: N_BLOCKS }).map((_, b) => {
          const isFocus = b === FOCUS;
          return (
            <div key={b} style={{ position: "absolute", left: BLOCK_X(b), top: BLOCK_TOP, width: BLOCK_W, height: BLOCK_H, borderRadius: 14, overflow: "hidden", border: `1px solid ${colors.border}` }}>
              {/* attention sub-layer (top) — glows on the focus block */}
              <div
                style={{
                  height: ATTN_H,
                  display: "grid",
                  placeItems: "center",
                  fontSize: 19,
                  fontWeight: isFocus ? 700 : 500,
                  color: isFocus
                    ? `rgb(${Math.round(lerp(154, 91, glow))}, ${Math.round(lerp(164, 140, glow))}, ${Math.round(lerp(178, 255, glow))})`
                    : colors.textSecondary,
                  background: isFocus ? `rgba(91,140,255,${0.12 + 0.22 * glow})` : "rgba(91,140,255,0.10)",
                  boxShadow: isFocus && glow > 0.1 ? `inset 0 0 ${glow * 28}px ${colors.accentGlow}` : "none",
                  borderBottom: `1px solid ${colors.border}`,
                }}
              >
                attention
              </div>
              {/* feed-forward sub-layer (bottom) */}
              <div style={{ height: BLOCK_H - ATTN_H, display: "grid", placeItems: "center", color: colors.textMuted, fontSize: 16, background: colors.surface }}>
                feed-forward
              </div>
            </div>
          );
        })}

        {/* prediction at the right */}
        <div style={{ position: "absolute", left: 1640, top: SPINE_Y, transform: "translate(-50%,-50%)", textAlign: "center" }}>
          <div style={{ padding: "10px 20px", borderRadius: 10, background: "rgba(255,180,84,0.16)", border: `1px solid ${colors.highlight}`, fontSize: 22, fontWeight: 600, color: colors.highlight }}>
            prediction
          </div>
        </div>
      </div>

      {/* ---- Detail: Q·Kᵀ → softmax → heatmap (dissolved in after the zoom) ---- */}
      <div style={{ position: "absolute", inset: 0, opacity: detailIn * (1 - finalHeat), display: "grid", placeItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
          {/* Q K V */}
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
          {/* attention heatmap (the frame Slide 1 opens on) */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 64px)", gridAutoRows: "64px", gap: 6 }}>
            {ATTENTION.map((row, i) =>
              row.map((v, j) => (
                <div
                  key={`${i}-${j}`}
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 8,
                    background: `rgba(91,140,255,${cellAlpha(v) * heatFill})`,
                    border: `1px solid ${colors.border}`,
                  }}
                />
              )),
            )}
          </div>
        </div>
      </div>

      {/* Final canonical heatmap (center 960,672 · cell 92) — the exact frame
          Slide 1 opens on, enabling the 0.5→1 magic-move. */}
      <div
        style={{
          position: "absolute",
          left: 960,
          top: 672,
          transform: "translate(-50%, -50%)",
          opacity: finalHeat,
          display: "grid",
          gridTemplateColumns: "repeat(5, 92px)",
          gridAutoRows: "92px",
          gap: 6,
        }}
      >
        {ATTENTION.map((row, i) =>
          row.map((v, j) => (
            <div
              key={`fh-${i}-${j}`}
              style={{ width: 92, height: 92, borderRadius: 11, background: `rgba(91,140,255,${cellAlpha(v)})`, border: `1px solid ${colors.border}` }}
            />
          )),
        )}
      </div>
    </AbsoluteFill>
  );
};
