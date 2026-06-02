import type { SlideEntry } from "./types";
import { Slide0Title } from "../slides/Slide0Title";
import { Slide1Attention } from "../slides/Slide1Attention";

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
  {
    id: "s1-attention",
    title: "Who looks at whom?",
    component: Slide1Attention,
    durationInFrames: 230,
    // 1) sentence types  2) chased fires lines  3) collapse to heatmap  4) focus row
    stops: [50, 100, 160, 215],
  },
];
