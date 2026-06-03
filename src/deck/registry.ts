import type { SlideEntry } from "./types";
import { Slide0Title } from "../slides/Slide0Title";
import { SlideBuild } from "../slides/SlideBuild";
import { Slide05Prelude } from "../slides/Slide05Prelude";
import { Slide1Attention } from "../slides/Slide1Attention";
import { Slide2BlindSpot } from "../slides/Slide2BlindSpot";
import { Slide3Reframe } from "../slides/Slide3Reframe";
import { Slide4Flow } from "../slides/Slide4Flow";
import { Slide5TokenRank } from "../slides/Slide5TokenRank";
import { Slide6Payoff } from "../slides/Slide6Payoff";
import { Slide7Limits } from "../slides/Slide7Limits";
import { Slide8BigIdea } from "../slides/Slide8BigIdea";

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
    id: "build",
    title: "From layers to chains",
    component: SlideBuild,
    durationInFrames: 432,
    // 1) layers  2) attention + rows sum to 1  3) heads  4) λ₂-fuse → one grid
    stops: [84, 216, 326, 420],
    transition: "fade",
  },
  {
    id: "s0b-prelude",
    title: "Where attention lives",
    component: Slide05Prelude,
    durationInFrames: 480,
    // 1) machine  2) training (loss↓, attn updates)  3) zoom  4) Q·Kᵀ→softmax→matrix
    //  5) thrown away (scatter)  6) rescue (re-gather) → ends on canonical heatmap
    stops: [60, 165, 262, 336, 404, 470],
  },
  {
    id: "s1-attention",
    title: "Who looks at whom?",
    component: Slide1Attention,
    durationInFrames: 230,
    // 0) opens on the prelude's heatmap (held)  1) sentence types  2) chased fires lines
    //  3) collapse to heatmap  4) focus row
    stops: [8, 50, 100, 160, 215],
    transition: "zoomIn", // drilling in from the prelude — magic-move via matched heatmap
  },
  {
    id: "s2-blindspot",
    title: "The blind spot",
    component: Slide2BlindSpot,
    durationInFrames: 390,
    // 1) graph  2) naïve count (J wins)  3) the catch (strike)  4) recursive flow (C wins)  5) morph
    stops: [60, 130, 210, 300, 375],
  },
  {
    id: "s3-reframe",
    title: "Softmax is a Markov chain",
    component: Slide3Reframe,
    durationInFrames: 400,
    // 1) recall matrix→park + zoom to row  2) Σ=1  3) bars  4) walker hops  5) arrows  6) chain ⇄ matrix
    stops: [50, 110, 160, 250, 310, 388],
    transition: "zoomIn", // drill into the recalled matrix (s2 sits between s1 and s3)
  },
  {
    id: "s4-flow",
    title: "Follow the flow",
    component: Slide4Flow,
    durationInFrames: 385,
    // 1) n=1 start  2) one continuous convergence → plateau + settled  3) noise vs structure
    stops: [50, 260, 370],
  },
  {
    id: "s5-tokenrank",
    title: "TokenRank",
    component: Slide5TokenRank,
    durationInFrames: 380,
    // 1) name it  2) re-sort overtaking  3) why (recursion)  4) PageRank→TokenRank
    stops: [60, 190, 300, 370],
  },
  {
    id: "s6-payoff",
    title: "So what? Zero retraining",
    component: Slide6Payoff,
    durationInFrames: 360,
    // 1) segmentation  2) generation  3) heads  4) "0 parameters trained"
    stops: [70, 160, 250, 345],
  },
  {
    id: "s7-limits",
    title: "Limitations",
    component: Slide7Limits,
    durationInFrames: 260,
    // 1) square only  2) λ₂ expensive  3) gains scale with structure
    stops: [60, 150, 245],
    transition: "cut", // clean topic break
  },
  {
    id: "s8-bigidea",
    title: "The big idea",
    component: Slide8BigIdea,
    durationInFrames: 245,
    // 1) glance→  2) walk→  3) meaning + ranking
    stops: [60, 140, 235],
  },
];
