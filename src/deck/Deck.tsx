import { useEffect, useRef } from "react";
import { Player, type PlayerRef } from "@remotion/player";
import { registry } from "./registry";
import { useDeckNavigation } from "./useDeckNavigation";
import { FPS, WIDTH, HEIGHT } from "../constants";
import { colors, fonts } from "../theme";

export const Deck = () => {
  const { slide, stop, mode, seq, next, prev } = useDeckNavigation(registry);
  const playerRef = useRef<PlayerRef>(null);
  const rafRef = useRef<number>(0);
  // The frame currently shown. We scrub the Player to this via seekTo() — we
  // never call play(), so there is no browser-autoplay-policy dependency and
  // playback is fully deterministic (works on load and in the static build).
  const shownFrameRef = useRef(0);

  const entry = registry[slide];
  const targetFrame = entry ? entry.stops[Math.min(stop, entry.stops.length - 1)] : 0;

  // Reset to frame 0 when the slide (and thus the Player instance, via key) changes.
  useEffect(() => {
    shownFrameRef.current = 0;
    playerRef.current?.seekTo(0);
  }, [slide]);

  // Realize each transition: tween the frame forward in real time, or seek instantly.
  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;
    cancelAnimationFrame(rafRef.current);

    const from = shownFrameRef.current;
    const to = targetFrame;
    if (mode === "seek" || to <= from) {
      shownFrameRef.current = to;
      player.seekTo(to);
      return;
    }

    const startedAt = performance.now();
    const durationMs = ((to - from) / FPS) * 1000;
    const tick = (now: number) => {
      const t = durationMs <= 0 ? 1 : Math.min(1, (now - startedAt) / durationMs);
      const frame = Math.round(from + (to - from) * t);
      shownFrameRef.current = frame;
      player.seekTo(frame);
      if (t < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
    // seq forces this to run on every accepted transition, even to the same stop.
  }, [slide, stop, mode, seq, targetFrame]);

  if (registry.length === 0) {
    return (
      <div style={{ color: colors.text, display: "grid", placeItems: "center", height: "100%" }}>
        No slides registered. Add entries to <code>src/deck/registry.ts</code>.
      </div>
    );
  }

  const atStart = slide === 0 && stop === 0;
  const atEnd = slide === registry.length - 1 && stop === entry.stops.length - 1;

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
