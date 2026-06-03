import { AbsoluteFill, useCurrentFrame, interpolate, Easing } from "remotion";
import { colors, fonts, type } from "../theme";
import { TOKENS, ATTENTION } from "../data/toyMatrix";
import { MiniHeatmap, HEAT } from "../components/MiniHeatmap";

/**
 * "From layers to chains" — the teaching spine, now a clean staircase that
 * builds to one loud reveal and stops there:
 *   1) the stack of layers (one input, many layers)
 *   2) inside one layer: Q/K/V → softmax
 *   3) the result is a matrix — and after softmax, every row sums to 1
 *   4) THE REVEAL — every row is a distribution ⇒ the matrix is a Markov chain
 * Multiple heads + λ₂ are a later refinement; they live on their own slide,
 * after the walk. PageRank then motivates *why* we walk it.
 */

const clampI = (f: number, r: number[], o: number[]) =>
  interpolate(f, r, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeBoth = (f: number, r: number[], o: number[]) =>
  interpolate(f, r, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });

const CX = 960;
const CY = 520;
const TOKS = TOKENS.map((t) => t.text);

export const SlideBuild = () => {
  const frame = useCurrentFrame();

  // --- shot progressions (full real-time; slow enough to watch each step) ---
  const flow = (frame % 60) / 60; // looping upward flow
  const glow = clampI(frame, [88, 112], [0, 1]); // focus attention sub-layer lights up
  const zoom = easeBoth(frame, [126, 192], [0, 1]); // focus block grows / stack recedes
  const qkvIn = clampI(frame, [166, 210], [0, 1]); // Q/K/V container
  // softmax fully reveals and HOLDS at stop2 (264) before the matrix forms
  const heatIn = clampI(frame, [280, 338], [0, 1]); // the matrix materializes (with words)
  const rowSumIn = clampI(frame, [350, 392], [0, 1]); // "every row sums to 1"
  const revealIn = clampI(frame, [414, 470], [0, 1]); // THE reframe: it's a Markov chain

  // camera: subtle life-drift only (the "zoom" is the block growing)
  const camScale = 1 + easeBoth(frame, [126, 520], [0, 0.06]);

  // captions (one idea per waypoint)
  const captions: Array<{ text: string; win: number[] }> = [
    { text: "One input · many layers.", win: [14, 36, 118, 130] },
    { text: "Inside one layer sits attention: Q·Kᵀ, then softmax.", win: [134, 156, 256, 268] },
    { text: "The result is a matrix — and after softmax, every row sums to 1.", win: [284, 306, 400, 414] },
    { text: "Every row is a distribution → the matrix is a Markov chain.", win: [418, 440, 540, 554] },
  ];

  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 120% at 50% 0%, ${colors.bgGradientTop} 0%, ${colors.bgGradientBottom} 70%)`, color: colors.text, fontFamily: fonts.sans, overflow: "hidden" }}>
      {captions.map((c, i) => {
        const [a, b, cc, d] = c.win;
        const op = Math.min(clampI(frame, [a, b], [0, 1]), clampI(frame, [cc, d], [1, 0]));
        return (
          <div key={i} style={{ position: "absolute", top: 96, width: "100%", textAlign: "center", padding: "0 160px", fontSize: type.h3, fontWeight: 700, opacity: op, zIndex: 20 }}>
            {c.text}
          </div>
        );
      })}

      {/* WORLD (single shared camera) */}
      <div style={{ position: "absolute", inset: 0, transform: `scale(${camScale})`, transformOrigin: "center" }}>
        {/* ---------- SHOT 1: layer stack ---------- */}
        <div style={{ position: "absolute", inset: 0, opacity: 1 - zoom }}>
          {/* upward token-flow: a pulse travels up through the layers (behind the blocks) */}
          <div style={{ position: "absolute", left: CX, top: 250, width: 3, height: 620, transform: "translateX(-50%)", background: "rgba(91,140,255,0.10)", borderRadius: 2 }} />
          <div style={{ position: "absolute", left: CX, top: lerp(872, 250, flow), width: 12, height: 12, transform: "translate(-50%, -50%)", borderRadius: "50%", background: colors.accent, boxShadow: `0 0 16px ${colors.accentGlow}`, opacity: 0.85 }} />
          {Array.from({ length: 8 }).map((_, k) => {
            const isFocus = k === 4;
            const y = 880 - k * 92; // bottom → top
            const pop = clampI(frame, [12 + k * 9, 12 + k * 9 + 20], [0, 1]); // slow bottom→top build
            return (
              <div
                key={k}
                style={{
                  position: "absolute",
                  left: CX,
                  top: y,
                  width: 230,
                  height: 70,
                  transform: `translate(-50%, -50%) scale(${pop})`,
                  borderRadius: 12,
                  background: isFocus ? `rgba(${HEAT}, 0.16)` : colors.surface,
                  border: `1px solid ${isFocus ? `rgb(${HEAT})` : colors.border}`,
                  boxShadow: isFocus ? `0 0 ${glow * 26}px rgba(${HEAT},0.5)` : "none",
                  display: "grid",
                  placeItems: "center",
                  fontSize: 17,
                  color: isFocus ? `rgb(${HEAT})` : colors.textMuted,
                  opacity: pop,
                }}
              >
                {isFocus ? "attention" : "layer"}
              </div>
            );
          })}
          <div style={{ position: "absolute", left: CX, top: 960, transform: "translate(-50%,-50%)", fontSize: type.small, color: colors.textMuted }}>tokens in</div>
        </div>

        {/* ---------- SHOT 2: into the attention sub-layer ---------- */}
        {/* the focus block grows to fill as we "enter" it */}
        <div
          style={{
            position: "absolute",
            left: CX,
            top: lerp(880 - 4 * 92, CY, zoom),
            width: 230,
            height: 70,
            transform: `translate(-50%, -50%) scale(${lerp(1, 7, zoom)})`,
            borderRadius: 12,
            background: `rgba(${HEAT}, ${0.16 * (1 - heatIn)})`,
            border: `1px solid rgba(${HEAT}, ${zoom * (1 - heatIn)})`,
            opacity: zoom * (1 - heatIn),
          }}
        />
        {/* Q/K/V → softmax — each letter reveals in turn with what it is (fades as the heatmap forms) */}
        <div style={{ position: "absolute", inset: 0, opacity: qkvIn * (1 - heatIn), display: "grid", placeItems: "center" }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 40, transform: "translateY(-6px)" }}>
            {[
              { l: "Q", w: "query", g: "what a token looks for" },
              { l: "K", w: "key", g: "what each token offers" },
              { l: "V", w: "value", g: "what it passes on" },
            ].map((it, i) => {
              const a = clampI(frame, [168 + i * 16, 168 + i * 16 + 26], [0, 1]);
              return (
                <div key={it.l} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, width: 150, opacity: a, transform: `translateY(${(1 - a) * 16}px)` }}>
                  <div style={{ width: 64, height: 140, borderRadius: 10, background: "rgba(91,140,255,0.12)", border: `1px solid rgb(${HEAT})`, display: "grid", placeItems: "center", fontFamily: fonts.mono, fontSize: 36, fontWeight: 800, color: `rgb(${HEAT})` }}>{it.l}</div>
                  <div style={{ fontSize: 24, fontWeight: 700, color: colors.text }}>{it.w}</div>
                  <div style={{ fontSize: 17, color: colors.textMuted, textAlign: "center", lineHeight: 1.3 }}>{it.g}</div>
                </div>
              );
            })}
            <div style={{ alignSelf: "center", marginTop: 50, fontFamily: fonts.mono, fontSize: 26, color: colors.textSecondary, opacity: clampI(frame, [232, 256], [0, 1]) }}>
              → Q·Kᵀ → <span style={{ color: `rgb(${HEAT})` }}>softmax</span>
            </div>
          </div>
        </div>

        {/* the attention matrix: words as labels + rows sum to 1; gains an outline on the reveal */}
        <div style={{ opacity: heatIn }}>
          <MiniHeatmap cells={ATTENTION} cx={CX} cy={CY} cell={84} rowLabels={TOKS} colLabels={TOKS} rowSums={rowSumIn > 0.02} highlightRow={2} outline={revealIn > 0.15} />
        </div>

        {/* ---------- SHOT 4: THE REVEAL ---------- */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 812, textAlign: "center", opacity: revealIn, transform: `translateY(${(1 - revealIn) * 14}px)`, zIndex: 15 }}>
          <div style={{ fontSize: type.small, color: colors.textSecondary, marginBottom: 14 }}>
            each row is a probability distribution over the next token — <span style={{ fontFamily: fonts.mono }}>Σ = 1</span>
          </div>
          <div style={{ fontSize: 44, fontWeight: 800 }}>
            so the matrix is a{" "}
            <span style={{ color: colors.accent, textShadow: `0 0 ${revealIn * 30}px ${colors.accentGlow}` }}>Markov chain</span>.
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
