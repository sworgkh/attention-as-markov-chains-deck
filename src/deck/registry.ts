import type { SlideEntry } from "./types";
import { Slide0Title } from "../slides/Slide0Title";
import { Slide1Attention } from "../slides/Slide1Attention";
import { Slide2BlindSpot } from "../slides/Slide2BlindSpot";
import { Slide3Reframe } from "../slides/Slide3Reframe";
import { Slide4Flow } from "../slides/Slide4Flow";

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
  {
    id: "s2-blindspot",
    title: "The blind spot",
    component: Slide2BlindSpot,
    durationInFrames: 250,
    // 1) graph appears  2) naïve count → crossed out  3) recursive flow  4) morph to tokens
    stops: [50, 115, 180, 235],
  },
  {
    id: "s3-reframe",
    title: "Softmax is a Markov chain",
    component: Slide3Reframe,
    durationInFrames: 400,
    // 1) row strip  2) Σ=1  3) bars  4) walker hops  5) chased's arrows  6) full chain ⇄ matrix
    stops: [50, 110, 160, 250, 310, 388],
  },
  {
    id: "s4-flow",
    title: "Follow the flow",
    component: Slide4Flow,
    durationInFrames: 385,
    // 1) n=1 start  2) step & wobble  3) plateau + settled  4) noise vs structure
    stops: [50, 160, 260, 370],
  },
];
