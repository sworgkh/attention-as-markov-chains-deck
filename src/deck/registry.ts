import type { SlideEntry } from "./types";
import { Slide0Title } from "../slides/Slide0Title";

/**
 * Ordered deck. Single source of truth for both the Player deck and Remotion
 * Studio. Slides are built one at a time per presentration_spec.md; this list
 * grows as each slide is implemented and approved.
 */
export const registry: SlideEntry[] = [
  {
    id: "s0-title",
    title: "Title",
    component: Slide0Title,
    durationInFrames: 165,
    // One beat: entering plays the full title reveal (0→150) and holds.
    stops: [150],
  },
];
