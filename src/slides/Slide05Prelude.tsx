import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { colors, fonts, type } from "../theme";
import { TOKENS, ATTENTION } from "../data/toyMatrix";

/**
 * Slide 0.5 — Prelude: "Where attention lives".
 * Orients the audience: the whole transformer stack, then a camera push-in to
 * one attention sub-layer, resolving into the attention-matrix heatmap that
 * Slide 1 opens on.
 *
 * Beats:
 *  1) the stack builds (tokens → blocks → output)
 *  2) one attention sub-layer glows ("attention, then feed-forward")
 *  3) camera pushes in toward it
 *  4) Q·Kᵀ → softmax → the attention heatmap (hands off to Slide 1)
 */

const clampI = (f: number, r: number[], o: number[]) =>
  interpolate(f, r, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const cellAlpha = (v: number) => clampI(v, [0, 0.6], [0.06, 1]);

const XC = 760; // stack center x
const BLOCK_W = 380;
const N_BLOCKS = 4;
const FOCUS = 1; // which block's attention sub-layer we zoom into
const blockTop = (b: number) => 730 - b * 160;
const BLOCK_H = 120;
const attnCenterY = (b: number) => blockTop(b) + BLOCK_H * 0.72;
const ZOOM_ORIGIN = { x: XC, y: attnCenterY(FOCUS) };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const Slide05Prelude = () => {
  const frame = useCurrentFrame();

  const buildIn = clampI(frame, [4, 46], [0, 1]);
  const glow = clampI(frame, [66, 100], [0, 1]);
  const zoom = clampI(frame, [124, 188], [1, 2.6]);
  const diagramFade = 1 - clampI(frame, [196, 224], [0, 1]);
  const detailIn = clampI(frame, [202, 236], [0, 1]);
  const heatFill = clampI(frame, [216, 250], [0, 1]);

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
          <div key={i} style={{ position: "absolute", top: 90, width: "100%", textAlign: "center", padding: "0 160px", fontSize: type.h3, fontWeight: 700, opacity: op, zIndex: 10 }}>
            {c.text}
          </div>
        );
      })}

      {/* ---- The transformer stack (zoomed by the camera) ---- */}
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
            <marker id="up" markerWidth="10" markerHeight="10" refX="5" refY="2.5" orient="auto" markerUnits="strokeWidth">
              <path d="M0,5 L5,0 L10,5 Z" fill={colors.textMuted} />
            </marker>
          </defs>
          {/* spine arrow */}
          <line x1={XC} y1={930} x2={XC} y2={245} stroke={colors.border} strokeWidth={3} markerEnd="url(#up)" opacity={0.6} />
        </svg>

        {/* tokens at the bottom */}
        {TOKENS.map((t, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 500 + i * 130,
              top: 945,
              transform: "translate(-50%, -50%)",
              padding: "8px 14px",
              borderRadius: 10,
              background: colors.surfaceRaised,
              border: `1px solid ${colors.border}`,
              fontSize: 22,
              fontWeight: 600,
            }}
          >
            {t.text}
          </div>
        ))}
        <div style={{ position: "absolute", left: XC, top: 998, transform: "translate(-50%,-50%)", fontSize: type.caption, color: colors.textMuted }}>
          tokens in
        </div>

        {/* blocks */}
        {Array.from({ length: N_BLOCKS }).map((_, b) => {
          const top = blockTop(b);
          const isFocus = b === FOCUS;
          return (
            <div key={b} style={{ position: "absolute", left: XC - BLOCK_W / 2, top, width: BLOCK_W, height: BLOCK_H, borderRadius: 14, background: colors.surface, border: `1px solid ${colors.border}`, display: "flex", flexDirection: "column", overflow: "hidden" }}>
              {/* feed-forward (top) */}
              <div style={{ flex: 1, display: "grid", placeItems: "center", color: colors.textSecondary, fontSize: 20, borderBottom: `1px solid ${colors.border}` }}>
                feed-forward
              </div>
              {/* attention (bottom) — glows on the focus block */}
              <div
                style={{
                  flex: 1,
                  display: "grid",
                  placeItems: "center",
                  fontSize: 20,
                  fontWeight: isFocus ? 700 : 400,
                  color: isFocus
                    ? `rgb(${Math.round(lerp(154, 91, glow))}, ${Math.round(lerp(164, 140, glow))}, ${Math.round(lerp(178, 255, glow))})`
                    : colors.textSecondary,
                  background: isFocus ? `rgba(91,140,255,${0.14 * glow})` : "transparent",
                  boxShadow: isFocus && glow > 0.1 ? `inset 0 0 ${glow * 26}px ${colors.accentGlow}` : "none",
                }}
              >
                attention
              </div>
            </div>
          );
        })}

        {/* output at the top */}
        <div style={{ position: "absolute", left: XC, top: 200, transform: "translate(-50%,-50%)", padding: "10px 20px", borderRadius: 10, background: colors.surfaceRaised, border: `1px solid ${colors.border}`, fontSize: 22, fontWeight: 600 }}>
          prediction
        </div>
      </div>

      {/* ---- Detail: Q·Kᵀ → softmax → heatmap (dissolved in after the zoom) ---- */}
      <div style={{ position: "absolute", inset: 0, opacity: detailIn, display: "grid", placeItems: "center" }}>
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
    </AbsoluteFill>
  );
};
