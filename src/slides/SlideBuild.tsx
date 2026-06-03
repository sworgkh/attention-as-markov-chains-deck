import { AbsoluteFill, useCurrentFrame, interpolate, Easing } from "remotion";
import { colors, fonts, type } from "../theme";
import { TOKENS, ATTENTION } from "../data/toyMatrix";
import { MiniHeatmap, HEAT } from "../components/MiniHeatmap";

/**
 * "From Layers to Chains" — Shots 1–4 of the continuous build (the deck spine).
 * One world, one camera (subtle drift); the dramatic "zoom" is the focus block
 * growing to fill, then content cross-fades. Click-driven waypoints (stops):
 *   1) the stack of layers (one input, many layers)
 *   2) zoom into one attention sub-layer → Q·Kᵀ → softmax → the matrix, with the
 *      token words as labels AND "every row sums to 1" shown (the reframe, fused)
 *   3) split: one layer → 4 head-matrices (parallel lenses)
 *   4) fuse: weight heads by λ₂ → one grid (the chain-to-be)
 * The walk (Shot 5) is the next composition, after the PageRank interlude.
 */

const clampI = (f: number, r: number[], o: number[]) =>
  interpolate(f, r, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeBoth = (f: number, r: number[], o: number[]) =>
  interpolate(f, r, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });

const CX = 960;
const CY = 545;
const TOKS = TOKENS.map((t) => t.text);

// 4 head "lenses" (5×5). The noisy head is deliberately low-contrast.
const mk = (f: (i: number, j: number) => number) =>
  Array.from({ length: 5 }, (_, i) => Array.from({ length: 5 }, (_, j) => f(i, j)));
const HEADS = [
  { name: "local", cells: mk((i, j) => (i === j ? 0.9 : 0.06)), lambda: 0.78 },
  { name: "column", cells: mk((_i, j) => (j === 1 ? 0.85 : 0.06)), lambda: 0.6 },
  { name: "cluster", cells: mk((i, j) => (i < 2 && j < 2 ? 0.8 : 0.06)), lambda: 0.9 },
  { name: "noisy", cells: mk((i, j) => 0.34 + ((i * 3 + j * 7) % 4) * 0.03), lambda: 0.16 },
];
const HEAD_X = [372, 744, 1116, 1488];
const MAX_L = Math.max(...HEADS.map((h) => h.lambda)); // stickiest (cluster)
const MIN_L = Math.min(...HEADS.map((h) => h.lambda)); // leakiest (noisy)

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
  const fan = easeBoth(frame, [414, 482], [0, 1]); // heatmap → 4 heads
  const lambdaIn = clampI(frame, [486, 510], [0, 1]);
  const weightsIn = clampI(frame, [512, 542], [0, 1]); // λ₂ bars grow (settle before the pause)
  // NEW beat — reveal what λ₂ actually means (staggered lines), held at stop 5
  const explainIn = clampI(frame, [566, 596], [0, 1]); // master (also drives head emphasis)
  const lnA = clampI(frame, [566, 596], [0, 1]);
  const lnB = clampI(frame, [598, 632], [0, 1]);
  const lnC = clampI(frame, [634, 666], [0, 1]);
  const fuse = easeBoth(frame, [724, 784], [0, 1]); // heads flow inward → one grid

  // camera: subtle life-drift only (the "zoom" is the block growing)
  const camScale = 1 + easeBoth(frame, [126, 808], [0, 0.06]);

  const chipBase = { fontSize: 21, fontWeight: 600, padding: "13px 22px", borderRadius: 12, border: "1px solid", background: colors.surface, maxWidth: 520, lineHeight: 1.35 };

  // captions (one idea per waypoint)
  const captions: Array<{ text: string; win: number[] }> = [
    { text: "One input · many layers.", win: [14, 36, 118, 130] },
    { text: "Inside one layer sits attention: Q·Kᵀ, then softmax.", win: [134, 156, 256, 268] },
    { text: "The result is a matrix — and after softmax, every row sums to 1.", win: [284, 306, 400, 414] },
    { text: "And a layer isn't one matrix — it's several heads, parallel lenses.", win: [420, 442, 542, 554] },
    { text: "Before we fuse: what does λ₂ actually mean?", win: [560, 582, 706, 720] },
    { text: "Weight each head by λ₂ → one grid.", win: [724, 746, 802, 820] },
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

        {/* the attention matrix: words as labels + rows sum to 1 (fades out as it fans) */}
        <div style={{ opacity: heatIn * (1 - fan) }}>
          <MiniHeatmap cells={ATTENTION} cx={CX} cy={CY} cell={84} rowLabels={TOKS} colLabels={TOKS} rowSums={rowSumIn > 0.02} highlightRow={2} />
        </div>

        {/* ---------- SHOT 3: split into heads ---------- */}
        {/* ---------- SHOT 4: fuse ---------- */}
        {HEADS.map((h, k) => {
          // fan: from center → spread; fuse: from spread → center (scaled by weight)
          const spreadX = HEAD_X[k];
          const x = lerp(lerp(CX, spreadX, fan), CX, fuse);
          const y = lerp(CY, CY, 1);
          const sc = lerp(lerp(0.0, 1, fan), 0.18 + h.lambda * 0.12, fuse); // shrink into fuse, weighted
          // fade fully into the fused grid; the noisy head fades earliest (its λ₂ is tiny)
          const op = fan * (1 - fuse) * (h.name === "noisy" ? 1 - fuse * 0.6 : 1);
          return (
            <div key={h.name} style={{ position: "absolute", inset: 0, opacity: op }}>
              <MiniHeatmap cells={h.cells} cx={x} cy={y - 30} cell={44 * sc + 0.001} gap={3} />
              {/* head label (kept well clear of the matrix top) */}
              <div style={{ position: "absolute", left: x, top: y - 190, transform: "translate(-50%,-50%)", fontSize: 22, color: h.name === "noisy" ? colors.textMuted : colors.textSecondary, opacity: (1 - fuse) }}>{h.name}</div>
              {/* λ₂ tick + weight bar (amber = "stickiness"/importance) — the extremes
                  swell / dim during the explanation beat to anchor the words */}
              <div style={{ position: "absolute", left: x, top: y + 130, transform: `translate(-50%,-50%) scale(${1 + (h.lambda === MAX_L ? explainIn * 0.4 : 0)})`, fontFamily: fonts.mono, fontSize: 20, fontWeight: h.lambda === MAX_L ? 800 : 400, color: colors.highlight, opacity: lambdaIn * (1 - fuse) * (h.lambda === MIN_L ? 1 - explainIn * 0.55 : 1) }}>λ₂ {h.lambda.toFixed(2)}</div>
              <div style={{ position: "absolute", left: x - 60, top: y + 150, width: 120 * weightsIn * (h.lambda / 0.9), height: 8, transform: "translateY(-50%)", background: colors.highlight, borderRadius: 4, opacity: weightsIn * (1 - fuse) }} />
            </div>
          );
        })}

        {/* ---------- NEW BEAT: what λ₂ means (revealed & held before the fuse) ---------- */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 768, padding: "0 200px", display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: explainIn * (1 - fuse), zIndex: 15 }}>
          <div style={{ opacity: lnA, transform: `translateY(${(1 - lnA) * 12}px)`, fontSize: 30, fontWeight: 700, textAlign: "center", lineHeight: 1.3, maxWidth: 1180 }}>
            <span style={{ fontFamily: fonts.mono, color: colors.highlight }}>λ₂</span> — the second eigenvalue — is how slowly a head forgets where it started.
          </div>
          <div style={{ display: "flex", gap: 28, opacity: lnB, transform: `translateY(${(1 - lnB) * 12}px)` }}>
            <div style={{ ...chipBase, borderColor: colors.highlight, color: colors.highlight }}>
              high λ₂ → <b>sticky</b>: structure survives many steps · <i>cluster, local</i>
            </div>
            <div style={{ ...chipBase, borderColor: colors.border, color: colors.textMuted }}>
              low λ₂ → <b>leaky</b>: washes out to uniform in one step · <i>noisy</i>
            </div>
          </div>
          <div style={{ opacity: lnC, fontSize: type.small, color: colors.textSecondary, textAlign: "center", maxWidth: 1100, lineHeight: 1.4 }}>
            <span style={{ fontFamily: fonts.mono }}>λ₁ = 1</span> always (rows sum to 1). So <span style={{ color: colors.highlight }}>λ₂</span> is the head's weight — how much lasting structure it carries.
          </div>
        </div>

        {/* fused grid (the chain-to-be) */}
        <div style={{ opacity: fuse }}>
          <MiniHeatmap cells={ATTENTION} cx={CX} cy={CY} cell={84} outline rowLabels={fuse > 0.6 ? TOKS : undefined} colLabels={fuse > 0.6 ? TOKS : undefined} highlightRow={2} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
