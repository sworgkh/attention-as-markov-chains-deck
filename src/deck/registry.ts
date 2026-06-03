import type { SlideEntry } from "./types";
import { Slide0Title } from "../slides/Slide0Title";
import { SlideBuild } from "../slides/SlideBuild";
import { Slide2BlindSpot } from "../slides/Slide2BlindSpot";
import { SlideWalk } from "../slides/SlideWalk";
import { Slide6Payoff } from "../slides/Slide6Payoff";
import { Slide7Limits } from "../slides/Slide7Limits";
import { Slide8BigIdea } from "../slides/Slide8BigIdea";
import { SlideLinks } from "../slides/SlideLinks";

/**
 * Ordered deck. Single source of truth for both the Player deck and Remotion Studio.
 *
 * Spine = one coherent build:
 *   Title → "From Layers to Chains" (layers → attention/rows-sum-to-1 → heads → λ₂-fuse)
 *   → PageRank (recursive importance, just before the walk) → "Walk the chain"
 *   (multi-bounce → plateau → TokenRank) → payoff → limitations → big idea.
 */
export const registry: SlideEntry[] = [
  {
    id: "s0-title",
    title: "Title",
    component: Slide0Title,
    durationInFrames: 165,
    stops: [150],
    noFastForward: true, // first thing after Play — let it breathe
  },
  {
    id: "build",
    title: "From layers to chains",
    component: SlideBuild,
    durationInFrames: 660,
    // human-paced: 1) layers  2) Q/K/V + softmax (revealed & held)  3) the matrix + rows sum to 1
    //  4) heads  5) λ₂-fuse → one grid
    stops: [120, 264, 400, 522, 648],
    transition: "zoomIn",
    noFastForward: true, // teaching-heavy spine — play at full real-time
  },
  {
    id: "s2-blindspot",
    title: "The blind spot (PageRank)",
    component: Slide2BlindSpot,
    durationInFrames: 390,
    // moved to just before the walk: 1) graph  2) count  3) catch  4) flow  5) morph
    stops: [60, 130, 210, 300, 375],
    transition: "fade",
  },
  {
    id: "walk",
    title: "Walk the chain",
    component: SlideWalk,
    durationInFrames: 432,
    // 1) grid→chain (word-flight)  2) walker + state bars  3) iterate (decelerating)  4) plateau → TokenRank
    stops: [100, 166, 336, 416],
    transition: "fade",
  },
  {
    id: "s6-payoff",
    title: "So what? Zero retraining",
    component: Slide6Payoff,
    durationInFrames: 360,
    // 1) segmentation  2) generation  3) heads  4) "0 parameters trained"
    stops: [70, 160, 250, 345],
    transition: "fade",
  },
  {
    id: "s7-limits",
    title: "Limitations",
    component: Slide7Limits,
    durationInFrames: 260,
    // 1) square only  2) λ₂ expensive  3) gains scale with structure
    stops: [60, 150, 245],
    transition: "cut",
  },
  {
    id: "s8-bigidea",
    title: "The big idea",
    component: Slide8BigIdea,
    durationInFrames: 245,
    // 1) glance→  2) walk→  3) meaning + ranking
    stops: [60, 140, 235],
  },
  {
    id: "links",
    title: "Dive deeper",
    component: SlideLinks,
    durationInFrames: 160,
    // 1) heading + paper  2) the video + thanks
    stops: [60, 150],
    transition: "fade",
  },
];
