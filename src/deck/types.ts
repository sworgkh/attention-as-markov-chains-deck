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
}
