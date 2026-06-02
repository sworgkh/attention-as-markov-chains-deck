import { useEffect, useRef } from "react";
import { Player, type PlayerRef } from "@remotion/player";
import { registry } from "./registry";
import { useDeckNavigation } from "./useDeckNavigation";
import { FPS, WIDTH, HEIGHT } from "../constants";
import { colors, fonts } from "../theme";

export const Deck = () => {
  const { slide, stop, mode, seq, next, prev } = useDeckNavigation(registry);
  const playerRef = useRef<PlayerRef>(null);
  // When set, the player pauses as soon as playback reaches this frame.
  const pauseAtRef = useRef<number | null>(null);

  if (registry.length === 0) {
    return (
      <div style={{ color: colors.text, display: "grid", placeItems: "center", height: "100%" }}>
        No slides registered. Add entries to <code>src/deck/registry.ts</code>.
      </div>
    );
  }

  const entry = registry[slide];
  const targetFrame = entry.stops[Math.min(stop, entry.stops.length - 1)];
  const atStart = slide === 0 && stop === 0;
  const atEnd = slide === registry.length - 1 && stop === entry.stops.length - 1;

  // Pause-at-marker watcher. Re-bound whenever the slide (and thus the Player
  // instance, via key) changes.
  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;
    const onFrame = () => {
      const target = pauseAtRef.current;
      if (target != null && player.getCurrentFrame() >= target) {
        player.pause();
        player.seekTo(target);
        pauseAtRef.current = null;
      }
    };
    player.addEventListener("frameupdate", onFrame);
    return () => player.removeEventListener("frameupdate", onFrame);
  }, [slide]);

  // Realize each navigation transition: play toward the target stop, or seek.
  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;
    if (mode === "seek") {
      pauseAtRef.current = null;
      player.pause();
      player.seekTo(targetFrame);
    } else {
      pauseAtRef.current = targetFrame;
      player.play();
    }
    // seq forces this to run on every accepted transition, even to the same stop.
  }, [slide, stop, mode, seq, targetFrame]);

  return (
    <div style={{ width: "100%", height: "100%", position: "relative", background: colors.bg }}>
      <Player
        // Remount per slide so each slide's timeline starts clean at frame 0.
        key={slide}
        ref={playerRef}
        component={entry.component}
        durationInFrames={entry.durationInFrames}
        fps={FPS}
        compositionWidth={WIDTH}
        compositionHeight={HEIGHT}
        loop={false}
        controls={false}
        clickToPlay={false}
        doubleClickToFullscreen
        style={{ width: "100%", height: "100%" }}
      />

      {/* Slide-level progress bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          height: 4,
          width: `${((slide + 1) / registry.length) * 100}%`,
          background: colors.accent,
          transition: "width 240ms ease",
        }}
      />

      {/* Beat dots (only when a slide has more than one stop) */}
      {entry.stops.length > 1 && (
        <div style={{ position: "absolute", bottom: 26, left: 32, display: "flex", gap: 9 }}>
          {entry.stops.map((_, i) => (
            <span
              key={i}
              style={{
                width: 9,
                height: 9,
                borderRadius: "50%",
                background: i <= stop ? colors.accent : colors.border,
                transition: "background 160ms ease",
              }}
            />
          ))}
        </div>
      )}

      {/* Slide counter */}
      <div
        style={{
          position: "absolute",
          bottom: 24,
          right: 32,
          color: colors.textSecondary,
          fontFamily: fonts.sans,
          fontSize: 18,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {slide + 1} / {registry.length} · {entry.title}
      </div>

      {/* Edge click zones for prev/next beats */}
      <button
        aria-label="Previous"
        onClick={prev}
        disabled={atStart}
        style={{ ...edgeZone, left: 0, cursor: atStart ? "default" : "pointer" }}
      />
      <button
        aria-label="Next"
        onClick={next}
        disabled={atEnd}
        style={{ ...edgeZone, right: 0, cursor: atEnd ? "default" : "pointer" }}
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
