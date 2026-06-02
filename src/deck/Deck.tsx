import { useRef } from "react";
import { Player, type PlayerRef } from "@remotion/player";
import { registry } from "./registry";
import { useDeckControls } from "./useDeckControls";
import { FPS, WIDTH, HEIGHT } from "../constants";

export const Deck = () => {
  const { index, next, prev } = useDeckControls(registry.length);
  const playerRef = useRef<PlayerRef>(null);

  if (registry.length === 0) {
    return (
      <div style={{ color: "white", display: "grid", placeItems: "center", height: "100%" }}>
        No slides registered. Add entries to <code>src/deck/registry.ts</code>.
      </div>
    );
  }

  const entry = registry[index];

  return (
    <div style={{ width: "100%", height: "100%", position: "relative", background: "#0b0d12" }}>
      <Player
        // Remount on navigation so each slide's entrance animation replays.
        key={index}
        ref={playerRef}
        component={entry.component}
        durationInFrames={entry.durationInFrames}
        fps={FPS}
        compositionWidth={WIDTH}
        compositionHeight={HEIGHT}
        autoPlay
        loop={false}
        controls={false}
        clickToPlay={false}
        doubleClickToFullscreen
        style={{ width: "100%", height: "100%" }}
      />

      {/* Progress bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          height: 4,
          width: `${((index + 1) / registry.length) * 100}%`,
          background: "#5b8cff",
          transition: "width 200ms ease",
        }}
      />

      {/* Slide counter */}
      <div
        style={{
          position: "absolute",
          bottom: 24,
          right: 32,
          color: "#9aa4b2",
          fontSize: 18,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {index + 1} / {registry.length} · {entry.title}
      </div>

      {/* Edge click zones for prev/next */}
      <button
        aria-label="Previous slide"
        onClick={prev}
        disabled={index === 0}
        style={{ ...edgeZone, left: 0, cursor: index > 0 ? "pointer" : "default" }}
      />
      <button
        aria-label="Next slide"
        onClick={next}
        disabled={index === registry.length - 1}
        style={{ ...edgeZone, right: 0, cursor: index < registry.length - 1 ? "pointer" : "default" }}
      />
    </div>
  );
};

const edgeZone: React.CSSProperties = {
  position: "absolute",
  top: 0,
  width: "12%",
  height: "100%",
  background: "transparent",
  border: "none",
  appearance: "none",
};
