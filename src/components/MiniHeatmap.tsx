import { interpolate } from "remotion";
import { colors, fonts } from "../theme";

/**
 * A reusable attention-matrix heatmap. Cells are colored by value (teal scale).
 * Used across the "From Layers to Chains" build and the walk.
 */

const alpha = (v: number) =>
  interpolate(v, [0, 0.6], [0.05, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

// Matrix / chain / attention color — the deck's accent blue (#5b8cff), as rgb.
// Unifies the build + walk with the rest of the deck's palette.
export const HEAT = "91, 140, 255";

export const MiniHeatmap = ({
  cells,
  cx,
  cy,
  cell = 72,
  gap = 6,
  opacity = 1,
  outline = false,
  highlightRow,
  rowLabels,
  colLabels,
  rowSums = false,
}: {
  cells: number[][];
  cx: number;
  cy: number;
  cell?: number;
  gap?: number;
  opacity?: number;
  outline?: boolean;
  highlightRow?: number;
  rowLabels?: string[];
  colLabels?: string[];
  rowSums?: boolean;
}) => {
  const n = cells.length;
  const span = n * cell + (n - 1) * gap;
  const left = cx - span / 2;
  const top = cy - span / 2;
  const at = (i: number) => top + i * (cell + gap) + cell / 2;
  const ax = (j: number) => left + j * (cell + gap) + cell / 2;

  return (
    <div style={{ position: "absolute", inset: 0, opacity }}>
      {outline && (
        <div
          style={{
            position: "absolute",
            left: left - 10,
            top: top - 10,
            width: span + 20,
            height: span + 20,
            borderRadius: 16,
            border: `2px solid rgb(${HEAT})`,
            boxShadow: `0 0 30px rgba(${HEAT},0.35)`,
          }}
        />
      )}
      {cells.map((row, i) =>
        row.map((v, j) => (
          <div
            key={`${i}-${j}`}
            style={{
              position: "absolute",
              left: ax(j),
              top: at(i),
              width: cell,
              height: cell,
              transform: "translate(-50%, -50%)",
              borderRadius: Math.max(6, cell * 0.13),
              background: `rgba(${HEAT}, ${alpha(v)})`,
              border: `1px solid ${i === highlightRow ? "rgb(" + HEAT + ")" : colors.border}`,
            }}
          />
        )),
      )}
      {colLabels &&
        colLabels.map((t, j) => (
          <div
            key={`c-${j}`}
            style={{
              position: "absolute",
              left: ax(j),
              top: top - 28,
              transform: "translate(-50%, -50%)",
              fontSize: Math.max(16, cell * 0.3),
              color: colors.textSecondary,
              fontFamily: fonts.sans,
            }}
          >
            {t}
          </div>
        ))}
      {rowLabels &&
        rowLabels.map((t, i) => (
          <div
            key={`r-${i}`}
            style={{
              position: "absolute",
              left: left - 24,
              top: at(i),
              transform: "translate(-100%, -50%)",
              fontSize: Math.max(16, cell * 0.3),
              color: i === highlightRow ? `rgb(${HEAT})` : colors.textSecondary,
              fontWeight: i === highlightRow ? 700 : 400,
              fontFamily: fonts.sans,
              whiteSpace: "nowrap",
            }}
          >
            {t}
          </div>
        ))}
      {rowSums &&
        cells.map((row, i) => (
          <div
            key={`s-${i}`}
            style={{
              position: "absolute",
              left: left + span + 22,
              top: at(i),
              transform: "translate(0, -50%)",
              fontFamily: fonts.mono,
              fontSize: Math.max(15, cell * 0.26),
              color: `rgb(${HEAT})`,
              fontWeight: 700,
              whiteSpace: "nowrap",
            }}
          >
            Σ {row.reduce((a, b) => a + b, 0).toFixed(1)}
          </div>
        ))}
    </div>
  );
};
