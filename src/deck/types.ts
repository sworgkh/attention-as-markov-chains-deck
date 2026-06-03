import type { ComponentType } from "react";

/** Props passed to every slide composition. Slides may ignore them. */
export type SlideProps = Record<string, never>;

/** One entry in the deck. The registry is an ordered list of these. */
export interface SlideEntry {
  /** Stable unique id, also used as the Remotion composition id. */
  id: string;
  /** Human-readable title shown in deck chrome / Studio. */
  title: string;
  /** The free-form Remotion composition for this slide. */
  component: ComponentType<SlideProps>;
  /** Length of the slide's timeline in frames (at FPS). */
  durationInFrames: number;
  /**
   * Click-driven "beats": the frames at which playback pauses, in ascending
   * order, each within [0, durationInFrames]. The deck plays the timeline
   * forward to the next stop on Space/→ and pauses there. Entering the slide
   * plays from frame 0 to stops[0]. A single-stop slide behaves like a simple
   * play-then-hold. Must contain at least one stop.
   */
  stops: number[];

  /**
   * How to ENTER this slide from the previous one (forward navigation only).
   * "zoomIn" for drilling deeper, "fade" for peer topics, "cut" for a clean
   * break. Backward navigation always uses a fade. Default "fade".
   */
  transition?: "zoomIn" | "fade" | "cut";

  /**
   * Opt out of the "long beats play 30% faster" speedup. Use for teaching-heavy
   * slides that need to play at full real-time so each step is watchable.
   */
  noFastForward?: boolean;
}
