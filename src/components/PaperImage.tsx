import { Img, staticFile } from "remotion";
import { colors, fonts, type } from "../theme";

/**
 * A figure pulled from the original paper (files live in public/paper/).
 * Uses Remotion's <Img> + staticFile so it resolves both in the Vite Player and
 * in Remotion still/Studio renders.
 */
export const PaperImage = ({
  file,
  size,
  label,
  rounded = 10,
}: {
  file: string;
  size: number;
  label?: string;
  rounded?: number;
}) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
    <Img
      src={staticFile(`paper/${file}`)}
      style={{
        width: size,
        height: size,
        objectFit: "cover",
        borderRadius: rounded,
        border: `1px solid ${colors.border}`,
      }}
    />
    {label && (
      <div style={{ fontSize: type.caption, color: colors.textMuted, fontFamily: fonts.sans }}>{label}</div>
    )}
  </div>
);
