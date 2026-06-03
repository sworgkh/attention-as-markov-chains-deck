import { useEffect, useMemo, useReducer } from "react";

/**
 * Click-driven beat navigation.
 *
 * Position = (slide, stop). Advancing plays the current slide's timeline to the
 * next stop; at the last stop it moves to the next slide's first stop. Going
 * back steps a stop, or drops into the previous slide's final stop.
 *
 * `mode` tells the view HOW to realize the latest transition:
 *   - "play": animate the timeline toward the target frame (forward beats / slide intros)
 *   - "seek": jump straight to the target frame (backwards / jump-to-last)
 *
 * `seq` increments on every accepted transition so the view can re-run its
 * player-driver effect even when (slide, stop) land on the same values.
 */

export interface NavState {
  slide: number;
  stop: number;
  mode: "play" | "seek";
  seq: number;
}

export type NavAction =
  | { type: "NEXT" }
  | { type: "PREV" }
  | { type: "FIRST" }
  | { type: "LAST" }
  | { type: "GOTO_SLIDE"; index: number };

/** Minimal shape the reducer needs from each slide. */
export interface NavSlide {
  stops: number[];
}

const clamp = (n: number, max: number) => Math.max(0, Math.min(n, max));
const lastStop = (slide: NavSlide) => slide.stops.length - 1;

export const initialNavState: NavState = { slide: 0, stop: 0, mode: "play", seq: 0 };

/** Pure transition function — the heart of navigation, tested in isolation. */
export function deckReducer(state: NavState, action: NavAction, slides: NavSlide[]): NavState {
  const advance = (next: Omit<NavState, "seq">): NavState => ({ ...next, seq: state.seq + 1 });
  const lastSlide = slides.length - 1;

  switch (action.type) {
    case "NEXT": {
      if (state.stop < lastStop(slides[state.slide])) {
        return advance({ slide: state.slide, stop: state.stop + 1, mode: "play" });
      }
      if (state.slide < lastSlide) {
        return advance({ slide: state.slide + 1, stop: 0, mode: "play" });
      }
      return state; // already at the very end
    }
    case "PREV": {
      if (state.stop > 0) {
        return advance({ slide: state.slide, stop: state.stop - 1, mode: "seek" });
      }
      if (state.slide > 0) {
        const prev = slides[state.slide - 1];
        return advance({ slide: state.slide - 1, stop: lastStop(prev), mode: "seek" });
      }
      return state; // already at the very start
    }
    case "FIRST":
      return advance({ slide: 0, stop: 0, mode: "play" });
    case "LAST":
      return advance({ slide: lastSlide, stop: lastStop(slides[lastSlide]), mode: "seek" });
    case "GOTO_SLIDE": {
      const index = clamp(action.index, lastSlide);
      return advance({ slide: index, stop: 0, mode: "play" });
    }
    default:
      return state;
  }
}

export interface DeckNavigation extends NavState {
  next: () => void;
  prev: () => void;
  first: () => void;
  last: () => void;
  gotoSlide: (index: number) => void;
}

/** React hook: owns navigation state and binds keyboard controls.
 *  `enabled` gates the keyboard handler (off while the start screen is up). */
export function useDeckNavigation(slides: NavSlide[], enabled = true): DeckNavigation {
  const [state, dispatch] = useReducer(
    (s: NavState, a: NavAction) => deckReducer(s, a, slides),
    initialNavState,
  );

  const controls = useMemo(
    () => ({
      next: () => dispatch({ type: "NEXT" }),
      prev: () => dispatch({ type: "PREV" }),
      first: () => dispatch({ type: "FIRST" }),
      last: () => dispatch({ type: "LAST" }),
      gotoSlide: (index: number) => dispatch({ type: "GOTO_SLIDE", index }),
    }),
    [],
  );

  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      switch (e.key) {
        case "ArrowRight":
        case " ":
        case "PageDown":
          e.preventDefault();
          controls.next();
          break;
        case "ArrowLeft":
        case "PageUp":
          e.preventDefault();
          controls.prev();
          break;
        case "Home":
          e.preventDefault();
          controls.first();
          break;
        case "End":
          e.preventDefault();
          controls.last();
          break;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [controls, enabled]);

  return { ...state, ...controls };
}
