import type { SlideEntry } from "./types";
import { Slide0Title } from "../slides/Slide0Title";
import { SlideGap } from "../slides/SlideGap";
import { SlideBuild } from "../slides/SlideBuild";
import { Slide2BlindSpot } from "../slides/Slide2BlindSpot";
import { SlideWalk } from "../slides/SlideWalk";
import { Slide6Payoff } from "../slides/Slide6Payoff";
import { SlideCoreIdeas } from "../slides/SlideCoreIdeas";
import { Slide7Limits } from "../slides/Slide7Limits";
import { SlideFuture } from "../slides/SlideFuture";
import { SlideCourse } from "../slides/SlideCourse";
import { SlideReflection } from "../slides/SlideReflection";
import { Slide8BigIdea } from "../slides/Slide8BigIdea";
import { SlideLinks } from "../slides/SlideLinks";

/**
 * Ordered deck. Single source of truth for both the Player deck and Remotion Studio.
 *
 * Spine = one coherent build:
 *   Title → the gap (attention read in one step) → "From Layers to Chains"
 *   (layers → attention/rows-sum-to-1 → heads → λ₂-fuse) → PageRank → "Walk the
 *   chain" → payoff → core-ideas recap → limitations → future work → course
 *   connection → reader's reflection → big idea → links.
 */
export const registry: SlideEntry[] = [
  {
    id: "s0-title",
    title: "Title",
    component: Slide0Title,
    durationInFrames: 185,
    stops: [170],
    noFastForward: true, // first thing after Play — let it breathe
  },
  {
    id: "gap",
    title: "The problem (what's missing)",
    component: SlideGap,
    durationInFrames: 350,
    // 1) the matrix, one glance  2) rows sum to 1 → a transition op, iterated  3) name the gap + punch
    stops: [100, 210, 330],
    transition: "fade",
    noFastForward: true, // teaching beat — sets up the whole build
  },
  {
    id: "build",
    title: "From layers to chains",
    component: SlideBuild,
    durationInFrames: 830,
    // human-paced: 1) layers  2) Q/K/V + softmax (revealed & held)  3) the matrix + rows sum to 1
    //  4) heads (with λ₂)  5) what λ₂ *means* (revealed & held)  6) λ₂-fuse → one grid
    stops: [120, 264, 400, 552, 700, 808],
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
    id: "core-ideas",
    title: "Core ideas (recap)",
    component: SlideCoreIdeas,
    durationInFrames: 250,
    // 1) central thesis  2) key findings  3) methodology
    stops: [70, 150, 235],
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
    id: "future",
    title: "Future work",
    component: SlideFuture,
    durationInFrames: 250,
    // 1) logical next steps  2) new questions  3) potential applications
    stops: [70, 150, 235],
    transition: "fade",
  },
  {
    id: "course",
    title: "Connecting to our course",
    component: SlideCourse,
    durationInFrames: 255,
    // 1) reinforces  2) extends  3) challenges (course taught Markov chains only)
    stops: [100, 165, 240],
    transition: "fade",
  },
  {
    id: "reflection",
    title: "A reader's journey",
    component: SlideReflection,
    durationInFrames: 310,
    // 1) first impressions  2) surprises & challenges  3) evolving understanding  4) takeaway
    stops: [85, 155, 225, 292],
    transition: "fade",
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
