import { interpolate } from "remotion";
import { colors, fonts, type } from "../theme";
import { ATTENTION } from "../data/toyMatrix";

/**
 * The toy attention matrix as a small persistent "continuity anchor". It is
 * parked in Slide 3, then carried (same screen position/scale) through Slide 4
 * and set down in Slide 5. Rendered at base cell 92 and scaled, so an animated
 * instance (Slide 3's recall) and the static instances (Slides 4–5) match
 * exactly at the shelf.
 */

export const SHELF = { cx: 150, cy: 915, scale: 0.39 } as const; // bottom-left resting place
export const FEATURED_ROW = 2; // chased

const cellAlpha = (v: number) =>
  interpolate(v, [0, 0.6], [0.06, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

export const ParkedMatrix = ({
  cx,
  cy,
  scale,
  opacity = 1,
  highlightRow = FEATURED_ROW,
  label = false,
}: {
  cx: number;
  cy: number;
  scale: number;
  opacity?: number;
  highlightRow?: number;
  label?: boolean;
}) => (
  <>
    <div
      style={{
        position: "absolute",
        left: cx,
        top: cy,
        transform: `translate(-50%, -50%) scale(${scale})`,
        opacity,
        display: "grid",
        gridTemplateColumns: "repeat(5, 92px)",
        gridAutoRows: "92px",
        gap: 6,
      }}
    >
      {ATTENTION.map((row, i) =>
        row.map((v, j) => (
          <div
            key={`pm-${i}-${j}`}
            style={{
              width: 92,
              height: 92,
              borderRadius: 11,
              background: `rgba(91,140,255,${cellAlpha(v)})`,
              border: `2px solid ${i === highlightRow ? colors.accent : colors.border}`,
            }}
          />
        )),
      )}
    </div>
    {label && (
      <div
        style={{
          position: "absolute",
          left: cx,
          top: cy + 484 * scale * 0.5 + 20,
          transform: "translate(-50%, 0)",
          fontSize: type.caption,
          color: colors.textMuted,
          fontFamily: fonts.sans,
          opacity,
        }}
      >
        attention matrix
      </div>
    )}
  </>
);
