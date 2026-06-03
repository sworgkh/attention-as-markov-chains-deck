import type { SlideEntry } from "./types";
import { Slide0Title } from "../slides/Slide0Title";
import { SlideGap } from "../slides/SlideGap";
import { SlideBuild } from "../slides/SlideBuild";
import { Slide2BlindSpot } from "../slides/Slide2BlindSpot";
import { SlideWalk } from "../slides/SlideWalk";
import { SlideHeads } from "../slides/SlideHeads";
import { SlideCoreIdeas } from "../slides/SlideCoreIdeas";
import { Slide6Payoff } from "../slides/Slide6Payoff";
import { SlideEdges } from "../slides/SlideEdges";
import { SlideLens } from "../slides/SlideLens";
import { Slide8BigIdea } from "../slides/Slide8BigIdea";
import { SlideLinks } from "../slides/SlideLinks";

/**
 * Ordered deck. Single source of truth for both the Player deck and Remotion Studio.
 *
 * Spine = a clean staircase, then one wind-down to a single climax:
 *   Setup    — title → gap (attention read in one glance; posed before it's explained)
 *   Reveal   — build (attention → matrix → distribution → it's a Markov chain)
 *   Apply    — blindspot (PageRank, why-we-walk) → walk (TokenRank) → heads (λ₂ refinement)
 *   Pivot/Payoff — core-ideas ("the whole idea") → payoff (it works, 0 params)
 *   Step back — edges (limits + future) → lens (our course + my read)
 *   Climax   — big idea (the one line + takeaway) → links (thanks)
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
    durationInFrames: 320,
    // 1) the sentence + one glance  2) and then? a faded trail  3) name the gap + punch
    stops: [95, 175, 300],
    transition: "fade",
    noFastForward: true, // teaching beat — sets up the whole build
  },
  {
    id: "build",
    title: "From layers to chains",
    component: SlideBuild,
    durationInFrames: 540,
    // clean staircase: 1) layers  2) Q/K/V + softmax  3) the matrix + rows sum to 1
    //  4) THE REVEAL — distributions ⇒ a Markov chain (heads/λ₂ are a later slide)
    stops: [120, 264, 400, 520],
    transition: "zoomIn",
    noFastForward: true, // teaching-heavy spine — play at full real-time
  },
  {
    id: "s2-blindspot",
    title: "The blind spot (PageRank)",
    component: Slide2BlindSpot,
    durationInFrames: 390,
    // just before the walk: 1) graph  2) count  3) catch  4) flow  5) morph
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
    id: "heads",
    title: "Not one chain — several",
    component: SlideHeads,
    durationInFrames: 320,
    // the multi-head λ₂ refinement, after the walk: 1) several heads  2) λ₂ = stickiness  3) weight by λ₂
    stops: [90, 200, 300],
    transition: "fade",
  },
  {
    id: "core-ideas",
    title: "The whole idea",
    component: SlideCoreIdeas,
    durationInFrames: 165,
    // the pivot, right after the walk: 1) central thesis  2) methodology (findings are shown next, on payoff)
    stops: [70, 150],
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
    id: "edges",
    title: "Boundaries & horizon",
    component: SlideEdges,
    durationInFrames: 170,
    // limits + future, merged: 1) where it stops  2) where it goes
    stops: [70, 150],
    transition: "fade",
  },
  {
    id: "lens",
    title: "Through our lens",
    component: SlideLens,
    durationInFrames: 210,
    // course + reflection, merged: 1) the tool we brought (Markov)  2) my reader's journey
    stops: [70, 200],
    transition: "fade",
  },
  {
    id: "s8-bigidea",
    title: "The big idea",
    component: Slide8BigIdea,
    durationInFrames: 315,
    // 1) glance→  2) walk→  3) meaning + ranking  4) the takeaway (single climax)
    stops: [60, 140, 235, 300],
    transition: "fade",
  },
  {
    id: "links",
    title: "Dive deeper",
    component: SlideLinks,
    durationInFrames: 230,
    // 1) heading + paper  2) video → remotion → github → thanks
    stops: [60, 215],
    transition: "fade",
  },
];
