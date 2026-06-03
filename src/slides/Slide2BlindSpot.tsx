import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { colors, fonts, type } from "../theme";
import { TOKENS } from "../data/toyMatrix";

/**
 * Slide 2 — "The blind spot" (PageRank detour).
 *
 * Beats:
 *  1) a small web-of-pages graph appears
 *  2) naïve in-degree count crowns the junk page (3 links) → crossed out
 *  3) recursive flow: importance from important pages lands on the truly central page
 *  4) morph pages → tokens (bridge into Slide 3)
 */

const clampInterp = (frame: number, range: [number, number], out: [number, number]) =>
  interpolate(frame, range, out, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

type Kind = "spam" | "junk" | "important" | "central";
interface GNode {
  id: string;
  x: number;
  y: number;
  r: number;
  kind: Kind;
  label: string;
}

const NODES: GNode[] = [
  { id: "s1", x: 320, y: 300, r: 26, kind: "spam", label: "" },
  { id: "s2", x: 300, y: 470, r: 26, kind: "spam", label: "" },
  { id: "s3", x: 320, y: 640, r: 26, kind: "spam", label: "" },
  { id: "J", x: 690, y: 470, r: 50, kind: "junk", label: "J" },
  { id: "A", x: 1180, y: 300, r: 48, kind: "important", label: "A" },
  { id: "B", x: 1180, y: 640, r: 48, kind: "important", label: "B" },
  { id: "C", x: 1560, y: 470, r: 52, kind: "central", label: "C" },
];
const NODE = Object.fromEntries(NODES.map((n) => [n.id, n])) as Record<string, GNode>;

// Directed edges: many junk links, few important links.
const EDGES: Array<[string, string, boolean]> = [
  ["s1", "J", false],
  ["s2", "J", false],
  ["s3", "J", false],
  ["A", "C", true], // important → central
  ["B", "C", true],
];

const edgeGeom = (from: GNode, to: GNode) => {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  return {
    x1: from.x + ux * (from.r + 4),
    y1: from.y + uy * (from.r + 4),
    x2: to.x - ux * (to.r + 12),
    y2: to.y - uy * (to.r + 12),
  };
};

export const Slide2BlindSpot = () => {
  const frame = useCurrentFrame();

  // Five well-separated beats (stops [60,130,210,300,375]) so each idea lands on
  // its own click and nothing overlaps:
  const headlineIn = clampInterp(frame, [2, 22], [0, 1]);
  const countIn = clampInterp(frame, [72, 112], [0, 1]); // beat 2 — in-degree counters tick, J wins
  const crossIn = clampInterp(frame, [184, 202], [0, 1]); // beat 3 — naïve verdict struck through
  const flowIn = clampInterp(frame, [224, 284], [0, 1]); // beat 4 — recursive flow, C wins
  const p4 = clampInterp(frame, [314, 362], [0, 1]); // beat 5 — morph to tokens

  const webOpacity = 1 - p4;

  // In-degree per node (for the naïve count).
  const inDegree: Record<string, number> = {};
  for (const [, to] of EDGES) inDegree[to] = (inDegree[to] ?? 0) + 1;

  const nodeColor = (n: GNode, glow: number) => {
    switch (n.kind) {
      case "spam":
        return { fill: colors.surface, border: colors.border, text: colors.textMuted };
      case "junk":
        return { fill: colors.surface, border: colors.textSecondary, text: colors.text };
      case "important":
        return { fill: "rgba(91,140,255,0.16)", border: colors.accent, text: colors.accent };
      case "central":
        return {
          fill: `rgba(255,180,84,${0.1 + 0.22 * glow})`,
          border: glow > 0.1 ? colors.highlight : colors.textSecondary,
          text: glow > 0.1 ? colors.highlight : colors.text,
        };
    }
  };

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(120% 120% at 50% 0%, ${colors.bgGradientTop} 0%, ${colors.bgGradientBottom} 70%)`,
        color: colors.text,
        fontFamily: fonts.sans,
      }}
    >
      {/* Eyebrow: name the analogy explicitly — this is Google's PageRank on web pages */}
      <div
        style={{
          position: "absolute",
          top: 78,
          width: "100%",
          textAlign: "center",
          fontSize: type.caption,
          fontWeight: 700,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          color: colors.accent,
          opacity: headlineIn * (1 - p4),
        }}
      >
        Borrowed from the web · Google's PageRank
      </div>

      {/* Headline */}
      <div
        style={{
          position: "absolute",
          top: 116,
          width: "100%",
          textAlign: "center",
          fontSize: type.h2,
          fontWeight: 700,
          opacity: headlineIn * (1 - p4),
          transform: `translateY(${(1 - headlineIn) * -12}px)`,
        }}
      >
        One glance isn't enough
      </div>

      {/* Sub-label clarifying the graph is web pages */}
      <div
        style={{
          position: "absolute",
          top: 250,
          left: 300,
          fontSize: type.small,
          color: colors.textMuted,
          opacity: headlineIn * (1 - p4),
        }}
      >
        every node is a <span style={{ color: colors.textSecondary }}>web page</span>; every arrow, a link
      </div>

      {/* Per-beat narration of what the graph is showing (one idea per beat) */}
      {[
        { text: "Junk pages pile links onto J. One page — C — gets only a few, but from pages that matter.", win: [26, 46, 64, 76] },
        { text: "Count the arrows and J wins with 3 links.", win: [84, 104, 140, 152] },
        { text: "But J's backers are nobodies — raw counting is fooled.", win: [158, 178, 216, 228] },
        { text: "PageRank's fix: importance flows along the links — so the page important pages point to, C, wins.", win: [232, 252, 306, 318] },
      ].map((c, i) => {
        const [a, b, cc, d] = c.win;
        const op = Math.min(clampInterp(frame, [a, b], [0, 1]), clampInterp(frame, [cc, d], [1, 0]));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              bottom: 150,
              left: "50%",
              transform: "translateX(-50%)",
              width: 1500,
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

      {/* Web graph (fades out during morph) */}
      <div style={{ position: "absolute", inset: 0, opacity: webOpacity }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
          <defs>
            <marker id="arrow" markerWidth="10" markerHeight="10" refX="7" refY="3" orient="auto" markerUnits="strokeWidth">
              <path d="M0,0 L7,3 L0,6 Z" fill={colors.textMuted} />
            </marker>
            <marker id="arrowImp" markerWidth="10" markerHeight="10" refX="7" refY="3" orient="auto" markerUnits="strokeWidth">
              <path d="M0,0 L7,3 L0,6 Z" fill={colors.accent} />
            </marker>
          </defs>

          {EDGES.map(([fromId, toId, important], i) => {
            const g = edgeGeom(NODE[fromId], NODE[toId]);
            const draw = clampInterp(frame, [16 + i * 4, 46], [0, 1]);
            const x2 = g.x1 + (g.x2 - g.x1) * draw;
            const y2 = g.y1 + (g.y2 - g.y1) * draw;
            return (
              <line
                key={`${fromId}-${toId}`}
                x1={g.x1}
                y1={g.y1}
                x2={x2}
                y2={y2}
                stroke={important ? colors.accent : colors.textMuted}
                strokeWidth={important ? 3.5 : 2}
                opacity={important ? 0.4 + 0.6 * flowIn : 0.6}
                markerEnd={draw > 0.98 ? `url(#${important ? "arrowImp" : "arrow"})` : undefined}
              />
            );
          })}

          {/* Flow pulses along the important edges during beat 3 */}
          {flowIn > 0 &&
            EDGES.filter(([, , imp]) => imp).map(([fromId, toId], i) => {
              const g = edgeGeom(NODE[fromId], NODE[toId]);
              const phase = (frame / 26 + i * 0.5) % 1;
              const t = phase;
              return (
                <circle
                  key={`pulse-${i}`}
                  cx={g.x1 + (g.x2 - g.x1) * t}
                  cy={g.y1 + (g.y2 - g.y1) * t}
                  r={7}
                  fill={colors.highlight}
                  opacity={flowIn * (1 - p4)}
                />
              );
            })}
        </svg>

        {/* Nodes */}
        {NODES.map((n, i) => {
          const pop = clampInterp(frame, [12 + i * 4, 12 + i * 4 + 18], [0, 1]);
          const glow = n.kind === "central" ? flowIn : 0;
          const c = nodeColor(n, glow);
          const isJunk = n.kind === "junk";
          // central page grows as it wins; junk dims as flow reveals the truth
          const scale = n.kind === "central" ? 1 + 0.18 * flowIn : isJunk ? 1 - 0.1 * flowIn : 1;
          const dim = isJunk ? 1 - 0.45 * flowIn : 1;
          return (
            <div
              key={n.id}
              style={{
                position: "absolute",
                left: n.x,
                top: n.y,
                width: n.r * 2,
                height: n.r * 2,
                transform: `translate(-50%, -50%) scale(${pop * scale})`,
                borderRadius: "50%",
                background: c.fill,
                border: `2px solid ${c.border}`,
                boxShadow: glow > 0.1 ? `0 0 ${glow * 34}px ${colors.highlightGlow}` : "none",
                opacity: pop * dim,
                display: "grid",
                placeItems: "center",
                fontWeight: 700,
                fontSize: 28,
                color: c.text,
              }}
            >
              {n.label}
            </div>
          );
        })}

        {/* In-degree count badges (beat 2) */}
        {NODES.filter((n) => inDegree[n.id]).map((n) => {
          const count = Math.floor(clampInterp(frame, [58, 90], [0, inDegree[n.id]]) + 0.0001);
          const naiveWinner = n.kind === "junk";
          return (
            <div
              key={`badge-${n.id}`}
              style={{
                position: "absolute",
                left: n.x + n.r - 6,
                top: n.y - n.r - 18,
                transform: "translate(-50%, -50%)",
                minWidth: 40,
                padding: "4px 10px",
                borderRadius: 20,
                background: naiveWinner ? colors.bad : colors.surfaceRaised,
                border: `1px solid ${naiveWinner ? colors.bad : colors.border}`,
                color: naiveWinner ? "#fff" : colors.textSecondary,
                fontFamily: fonts.mono,
                fontSize: 22,
                fontWeight: 700,
                opacity: countIn * (1 - 0.5 * flowIn),
                textAlign: "center",
              }}
            >
              {count} ←
            </div>
          );
        })}

        {/* Naïve verdict, then struck through */}
        <div
          style={{
            position: "absolute",
            left: NODE.J.x,
            top: NODE.J.y + NODE.J.r + 46,
            transform: "translate(-50%, -50%)",
            fontSize: type.small,
            color: crossIn > 0.5 ? colors.textMuted : colors.bad,
            fontWeight: 600,
            opacity: countIn,
            textDecoration: crossIn > 0.5 ? "line-through" : "none",
            whiteSpace: "nowrap",
          }}
        >
          most links → most important?
        </div>

        {/* Recursive verdict near the central page */}
        <div
          style={{
            position: "absolute",
            left: NODE.C.x,
            top: NODE.C.y + NODE.C.r + 52,
            transform: "translate(-50%, -50%)",
            fontSize: type.small,
            color: colors.highlight,
            fontWeight: 700,
            opacity: flowIn,
            whiteSpace: "nowrap",
          }}
        >
          important pages link here
        </div>
      </div>

      {/* Token bridge (fades in during morph) */}
      <TokenBridge p={p4} />
    </AbsoluteFill>
  );
};

/** Beat 4: a compact token graph that fades in as the web graph fades out. */
const TokenBridge = ({ p }: { p: number }) => {
  if (p <= 0) return null;
  const cx = 960;
  const cy = 520;
  const R = 240;
  const pos = TOKENS.map((_, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / TOKENS.length;
    return { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) };
  });
  // a few attention edges to hint the chain
  const links: Array<[number, number]> = [
    [2, 1],
    [2, 4],
    [4, 1],
    [1, 2],
  ];
  return (
    <div style={{ position: "absolute", inset: 0, opacity: p }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        {links.map(([a, b], i) => (
          <line
            key={i}
            x1={pos[a].x}
            y1={pos[a].y}
            x2={pos[b].x}
            y2={pos[b].y}
            stroke={colors.accent}
            strokeWidth={2.5}
            opacity={0.5}
          />
        ))}
      </svg>
      {TOKENS.map((t, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: pos[i].x,
            top: pos[i].y,
            transform: "translate(-50%, -50%)",
            padding: "10px 20px",
            borderRadius: 14,
            background: "rgba(91,140,255,0.14)",
            border: `2px solid ${colors.accent}`,
            color: colors.text,
            fontWeight: 700,
            fontSize: 28,
          }}
        >
          {t.text}
        </div>
      ))}
      <div
        style={{
          position: "absolute",
          bottom: 120,
          width: "100%",
          textAlign: "center",
          fontSize: type.h3,
          color: colors.textSecondary,
        }}
      >
        Pages or tokens — importance is <span style={{ color: colors.highlight, fontWeight: 700 }}>recursive</span>.
      </div>
    </div>
  );
};
