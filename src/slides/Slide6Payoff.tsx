import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { colors, fonts, type } from "../theme";

/**
 * Slide 6 — "So what? Real wins, zero retraining."
 *
 * Beats:
 *  1) Zero-shot segmentation: noisy one-step mask → clean multi-bounce mask (SOTA)
 *  2) Image generation: IS ↑ / FID ↓ — better quality + diversity
 *  3) Better attention heads: pick the ones whose chain is "sticky"
 *  4) Punchline stamp: 0 parameters trained
 */

const clampI = (f: number, r: number[], o: number[]) =>
  interpolate(f, r, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

const CARD_W = 480;
const CARD_H = 440;
const CARD_Y = 320;
const CARD_X = [180, 720, 1260];

const Card = ({ x, appear, title, children }: { x: number; appear: number; title: string; children: React.ReactNode }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: CARD_Y,
      width: CARD_W,
      height: CARD_H,
      borderRadius: 22,
      background: colors.surface,
      border: `1px solid ${colors.border}`,
      opacity: appear,
      transform: `translateY(${(1 - appear) * 26}px)`,
      padding: 36,
      display: "flex",
      flexDirection: "column",
      gap: 22,
    }}
  >
    <div style={{ fontSize: type.h3, fontWeight: 700 }}>{title}</div>
    {children}
  </div>
);

// Abstract "mask": a 6×6 grid; pattern = scattered (noisy) or a coherent blob (clean).
const Mask = ({ clean, label, color }: { clean: boolean; label: string; color: string }) => {
  const N = 6;
  const blob = new Set(["2,2", "2,3", "3,1", "3,2", "3,3", "3,4", "4,2", "4,3", "4,4", "2,4"]);
  const noisy = new Set(["0,1", "1,4", "2,2", "2,5", "3,0", "3,3", "4,1", "4,4", "5,2", "1,1", "5,5"]);
  const on = clean ? blob : noisy;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${N}, 22px)`, gridAutoRows: "22px", gap: 3 }}>
        {Array.from({ length: N * N }).map((_, idx) => {
          const r = Math.floor(idx / N);
          const c = idx % N;
          return (
            <div
              key={idx}
              style={{
                width: 22,
                height: 22,
                borderRadius: 5,
                background: on.has(`${r},${c}`) ? color : colors.surfaceRaised,
              }}
            />
          );
        })}
      </div>
      <div style={{ fontSize: type.caption, color: colors.textMuted }}>{label}</div>
    </div>
  );
};

export const Slide6Payoff = () => {
  const frame = useCurrentFrame();

  const c1 = clampI(frame, [30, 60], [0, 1]);
  const c2 = clampI(frame, [120, 150], [0, 1]);
  const c3 = clampI(frame, [210, 240], [0, 1]);
  const stamp = clampI(frame, [300, 332], [0, 1]);

  const captions: Array<{ text: string; win: number[] }> = [
    { text: "Does this buy anything? Yes.", win: [6, 24, 300, 316] },
    { text: "Not one parameter was trained.", win: [304, 322, 600, 620] },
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
          <div key={i} style={{ position: "absolute", top: 130, width: "100%", textAlign: "center", fontSize: type.h2, fontWeight: 700, opacity: op }}>
            {c.text}
          </div>
        );
      })}

      {/* Card 1 — Segmentation */}
      <Card x={CARD_X[0]} appear={c1} title="Zero-shot segmentation">
        <div style={{ display: "flex", justifyContent: "space-around", marginTop: 8 }}>
          <Mask clean={false} label="1 step (noisy)" color={colors.textSecondary} />
          <Mask clean={true} label="multi-bounce" color={colors.accent} />
        </div>
        <div style={{ marginTop: "auto", display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ background: colors.highlight, color: "#0a0e16", fontWeight: 800, padding: "4px 14px", borderRadius: 20, fontSize: type.small }}>
            SOTA
          </span>
          <span style={{ color: colors.textSecondary, fontSize: type.small }}>objects, no labels</span>
        </div>
      </Card>

      {/* Card 2 — Generation */}
      <Card x={CARD_X[1]} appear={c2} title="Image generation">
        <div style={{ display: "flex", justifyContent: "space-around", marginTop: 30 }}>
          <Metric label="IS" dir="up" />
          <Metric label="FID" dir="down" />
        </div>
        <div style={{ marginTop: "auto", color: colors.textSecondary, fontSize: type.small }}>
          better quality <span style={{ color: colors.textMuted }}>+</span> diversity
        </div>
      </Card>

      {/* Card 3 — Heads */}
      <Card x={CARD_X[2]} appear={c3} title="Pick the heads that matter">
        <div style={{ display: "flex", gap: 10, alignItems: "flex-end", height: 150, marginTop: 20, justifyContent: "center" }}>
          {[0.4, 0.9, 0.5, 0.85, 0.3, 0.95, 0.45].map((h, i) => {
            const sticky = h > 0.8;
            return (
              <div
                key={i}
                style={{
                  width: 34,
                  height: h * 150,
                  borderRadius: "6px 6px 0 0",
                  background: sticky ? colors.highlight : colors.surfaceRaised,
                  border: `1px solid ${sticky ? colors.highlight : colors.border}`,
                }}
              />
            );
          })}
        </div>
        <div style={{ marginTop: "auto", color: colors.textSecondary, fontSize: type.small }}>
          weight heads by chain <span style={{ color: colors.highlight }}>stickiness</span>
        </div>
      </Card>

      {/* Punchline stamp */}
      <div
        style={{
          position: "absolute",
          bottom: 70,
          width: "100%",
          textAlign: "center",
          opacity: stamp,
          transform: `scale(${0.9 + 0.1 * stamp})`,
        }}
      >
        <span
          style={{
            display: "inline-block",
            border: `4px solid ${colors.good}`,
            color: colors.good,
            fontWeight: 800,
            fontSize: 46,
            padding: "10px 32px",
            borderRadius: 14,
            transform: "rotate(-3deg)",
            letterSpacing: "0.02em",
          }}
        >
          0 parameters trained
        </span>
      </div>
    </AbsoluteFill>
  );
};

const Metric = ({ label, dir }: { label: string; dir: "up" | "down" }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
    <div style={{ fontSize: 64, fontWeight: 800, color: colors.good, lineHeight: 1 }}>{dir === "up" ? "↑" : "↓"}</div>
    <div style={{ fontFamily: fonts.mono, fontSize: type.body, fontWeight: 700 }}>{label}</div>
  </div>
);
