import { useEffect, useRef, useState } from "react";
import { Player, type PlayerRef } from "@remotion/player";
import { registry } from "./registry";
import { useDeckNavigation } from "./useDeckNavigation";
import { FPS, WIDTH, HEIGHT } from "../constants";
import { colors, fonts } from "../theme";
import { easeInOut, lerp, prefersReducedMotion } from "../anim";

type TransType = "zoomIn" | "fade" | "cut";

export const Deck = () => {
  // Start screen: the deck holds on frame 0 until the presenter hits Play.
  const [started, setStarted] = useState(false);
  const { slide, stop, mode, seq, next, prev } = useDeckNavigation(registry, started);

  // Active (incoming) slide player — driven by the scrub effect.
  const playerRef = useRef<PlayerRef>(null);
  const rafRef = useRef<number>(0);
  const shownFrameRef = useRef(0); // frame currently scrubbed to on the active slide
  const lastShownRef = useRef(0); // last frame shown — captured as the exiting freeze-frame

  // Cross-slide transition layer (lives in the Deck DOM, never on the composition timeline).
  const exitPlayerRef = useRef<PlayerRef>(null);
  const transRafRef = useRef<number>(0);
  const prevSlideRef = useRef<number | null>(null);
  const [exiting, setExiting] = useState<{ slide: number; frame: number } | null>(null);
  const [transType, setTransType] = useState<TransType>("fade");
  const [transP, setTransP] = useState(1); // eased 0→1 progress of the active layer's entrance

  const entry = registry[slide];
  const targetFrame = entry ? entry.stops[Math.min(stop, entry.stops.length - 1)] : 0;

  // Start a cross-slide transition: animates transP 0→1 (eased), then clears the exiting layer.
  const startTransition = () => {
    cancelAnimationFrame(transRafRef.current);
    const duration = prefersReducedMotion() ? 120 : 420;
    const startedAt = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - startedAt) / duration);
      setTransP(easeInOut(t));
      if (t < 1) {
        transRafRef.current = requestAnimationFrame(tick);
      } else {
        setExiting(null);
        setTransP(1);
      }
    };
    transRafRef.current = requestAnimationFrame(tick);
  };

  // Slide change: reset the active scrub to frame 0 and kick off the entrance transition.
  useEffect(() => {
    const player = playerRef.current;
    const prevSlide = prevSlideRef.current;
    prevSlideRef.current = slide;

    // Reset the (remounted) active player to the start of its timeline.
    shownFrameRef.current = 0;
    player?.seekTo(0);

    if (prevSlide == null || prevSlide === slide) return; // first mount / no change → no transition

    const backward = slide < prevSlide;
    const type: TransType = backward || prefersReducedMotion()
      ? "fade"
      : registry[slide].transition ?? "fade";

    if (type === "cut") {
      setExiting(null);
      setTransP(1);
      return;
    }

    setTransType(type);
    setExiting({ slide: prevSlide, frame: lastShownRef.current });
    setTransP(0);
    startTransition();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slide]);

  // Freeze the exiting layer on its last frame (seek once; never driven).
  useEffect(() => {
    if (exiting) exitPlayerRef.current?.seekTo(exiting.frame);
  }, [exiting]);

  // Scrub the active player toward the current stop (eased), or seek instantly.
  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;
    cancelAnimationFrame(rafRef.current);
    if (!started) return; // hold on frame 0 behind the start screen

    const from = shownFrameRef.current;
    const to = targetFrame;
    if (mode === "seek" || to <= from) {
      shownFrameRef.current = to;
      lastShownRef.current = to;
      player.seekTo(to);
      return;
    }

    // Play the beat over real time. Long beats (big frame spans) feel sluggish,
    // so they play 30% faster; short beats are already snappy and stay 1:1.
    const span = to - from;
    const baseMs = (span / FPS) * 1000;
    const LONG_BEAT_FRAMES = 100; // ~3.3s at 30fps
    const speedup = !entry.noFastForward && span > LONG_BEAT_FRAMES ? 0.7 : 1;
    const durationMs = baseMs * speedup;
    const startedAt = performance.now();
    const tick = (now: number) => {
      const t = durationMs <= 0 ? 1 : Math.min(1, (now - startedAt) / durationMs);
      const frame = Math.round(from + (to - from) * easeInOut(t)); // eased, not linear
      shownFrameRef.current = frame;
      lastShownRef.current = frame;
      player.seekTo(frame);
      if (t < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
    // seq forces this to run on every accepted transition, even to the same stop.
  }, [slide, stop, mode, seq, targetFrame, started]);

  // Before start: Play / →  / Space / Enter begins the presentation.
  useEffect(() => {
    if (started) return;
    const onKey = (e: KeyboardEvent) => {
      if (["Enter", " ", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
        setStarted(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [started]);

  // Cleanup on unmount.
  useEffect(() => () => {
    cancelAnimationFrame(rafRef.current);
    cancelAnimationFrame(transRafRef.current);
  }, []);

  if (registry.length === 0) {
    return (
      <div style={{ color: colors.text, display: "grid", placeItems: "center", height: "100%" }}>
        No slides registered. Add entries to <code>src/deck/registry.ts</code>.
      </div>
    );
  }

  const atStart = slide === 0 && stop === 0;
  const atEnd = slide === registry.length - 1 && stop === entry.stops.length - 1;

  // Layer styling for the transition. transP is the active layer's eased entrance progress.
  const transitioning = exiting != null;
  const activeStyle: React.CSSProperties = {
    opacity: transitioning ? transP : 1,
    transform: transitioning && transType === "zoomIn" ? `scale(${lerp(0.9, 1, transP)})` : "none",
    transformOrigin: "center",
  };
  const exitStyle: React.CSSProperties = {
    opacity: 1 - transP,
    transform: transType === "zoomIn" ? `scale(${lerp(1, 1.12, transP)})` : "none",
    transformOrigin: "center",
  };

  return (
    <div style={{ width: "100%", height: "100%", position: "relative", background: colors.bg, overflow: "hidden" }}>
      {/* Exiting layer — frozen snapshot of the previous slide (below, never driven) */}
      {exiting && (
        <div data-deck-layer="exit" style={{ position: "absolute", inset: 0, ...exitStyle }}>
          <Player
            key={`exit-${exiting.slide}`}
            ref={exitPlayerRef}
            component={registry[exiting.slide].component}
            durationInFrames={registry[exiting.slide].durationInFrames}
            fps={FPS}
            compositionWidth={WIDTH}
            compositionHeight={HEIGHT}
            loop={false}
            controls={false}
            clickToPlay={false}
            style={{ width: "100%", height: "100%" }}
          />
        </div>
      )}

      {/* Active layer — the incoming slide, scrubbed by the driver (on top) */}
      <div data-deck-layer="active" style={{ position: "absolute", inset: 0, ...activeStyle }}>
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
      </div>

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
          zIndex: 10,
        }}
      />

      {/* Beat dots (only when a slide has more than one stop) */}
      {entry.stops.length > 1 && (
        <div style={{ position: "absolute", bottom: 26, left: 32, display: "flex", gap: 9, zIndex: 10 }}>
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
          zIndex: 10,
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

      {/* Start screen — hold here until Play */}
      {!started && (
        <div
          onClick={() => setStarted(true)}
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 50,
            background: `radial-gradient(120% 120% at 50% 0%, ${colors.bgGradientTop} 0%, ${colors.bgGradientBottom} 75%)`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 28,
            cursor: "pointer",
            fontFamily: fonts.sans,
            color: colors.text,
          }}
        >
          <div style={{ fontSize: 19, fontWeight: 700, letterSpacing: "0.18em", textTransform: "uppercase", color: colors.accent }}>
            Paper Presentation
          </div>
          <div style={{ fontSize: 56, fontWeight: 800, textAlign: "center", maxWidth: 1200, lineHeight: 1.15 }}>
            Attention as Discrete-Time Markov Chains
          </div>
          <button
            aria-label="Start presentation"
            onClick={(e) => {
              e.stopPropagation();
              setStarted(true);
            }}
            style={{
              marginTop: 12,
              width: 108,
              height: 108,
              borderRadius: "50%",
              border: `2px solid ${colors.accent}`,
              background: "rgba(91,140,255,0.14)",
              color: colors.accent,
              display: "grid",
              placeItems: "center",
              cursor: "pointer",
              boxShadow: `0 0 40px ${colors.accentGlow}`,
            }}
          >
            <span style={{ fontSize: 44, marginLeft: 8, lineHeight: 1 }}>▶</span>
          </button>
          <div style={{ fontSize: 18, color: colors.textMuted }}>
            click play or press <kbd style={{ color: colors.textSecondary }}>→</kbd> · then arrows to navigate
          </div>
        </div>
      )}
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
  zIndex: 11,
};
