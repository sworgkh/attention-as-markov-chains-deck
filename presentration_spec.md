# Presentation Spec — *Attention as Discrete-Time Markov Chains*
### Target build: small React + Remotion slide app (handed to Claude Code later)

## Meta
- **Duration:** 5 minutes (~700 spoken words, target ~7 slides, ~40s each)
- **Audience:** 1st-year Software Engineering majors. They know basic LLM/attention intuition
  and are *currently* learning statistical methods incl. Markov chains. Assume curiosity, not mastery.
- **Goal:** convey the *essence* — light on math, heavy on intuition and story.
- **Through-line story:** PageRank / the web (the paper's own analogy). Optional Star Wars visual skin.
- **Tone:** a clear idea told well; one "aha" they leave remembering.

## How to read each slide spec (for the Remotion build)
```
### Slide N — [title]
- Beat:        role in the narrative arc
- On-screen:   headline + minimal text actually shown (keep sparse)
- Narration:   spoken script (~Xs)
- Visual:      what Remotion renders / animates
- Timing:      ~Xs
```

## Narrative arc (pending slide-by-slide approval)
1. Hook — what attention looks like to everyone
2. The blind spot — one glance misses indirect influence
3. The reframe — a softmax row is a Markov chain (the aha)
4. Follow the flow — multi-bounce: signal sharpens, noise dies
5. TokenRank — steady state = global importance (PageRank for tokens)
6. So what — segmentation SOTA + better generation, no retraining
7. Limitations — where the framework stops working
8. The big idea — new powers from re-reading an old object

---

## Approved slides

### Slide 0 — Title / Paper info  (opening card)
- **Beat:** Establish what's being presented. Talk over it briefly while it's on screen.
- **On-screen:**
  - **Title:** *Attention (as Discrete-Time Markov) Chains*
  - **Authors:** Yotam Erel\*, Olaf Dünkel\*, Rishabh Dabral, Vladislav Golyanik, Christian Theobalt, Amit H. Bermano  *(\* equal contribution)*
  - **Affiliations:** Tel Aviv University · MPI for Informatics, SIC
  - **Venue/date:** Preprint (under review), arXiv:2507.17657v2 — Oct 2025
  - **Links:** Project page → `https://yoterel.github.io/attention_chains/` · arXiv → `https://arxiv.org/abs/2507.17657`
  - *(Optional QR code to the project page in a corner.)*
- **Narration (~15s):** "This is *Attention as Discrete-Time Markov Chains*, out of Tel Aviv University and the Max Planck Institute for Informatics. It's a 2025 preprint, and the whole idea is to look at attention through one surprising lens. Let me show you which one."
- **Visual:** Clean title card. Title large; authors/affiliations smaller beneath; links at the bottom with a small QR to the project page. Subtle motion: the word *Markov* slides in last / gets a highlight. Hold, then transition into Slide 1.
- **Timing:** ~15s

### Slide 1 — "Attention: who looks at whom?"
- **Beat:** Hook — ground the audience in the picture they already hold.
- **On-screen:** `What is attention, really?` + a sentence `the cat chased the mouse` + one glowing heatmap row.
- **Narration (~35s):** "Every model writing your essays or generating your images runs on one idea: attention. The usual picture — each word looks at every other word and decides how much to focus on it. One word, one glance, a row of weights. We even draw it as a heatmap. That picture is right… but it's only the first move of a much longer game. This paper asks a strange question: what if attention isn't a glance — what if it's the first step of a journey?"
- **Visual:** Sentence types in token-by-token. One token (`chased`) lights up; attention lines of varying thickness shoot to the other tokens. Lines collapse into a 5×5 heatmap grid. Camera ends framed on a **single row** of the grid (this row "lifts off" in Slide 3). End on the word *journey*.
- **Timing:** ~35s

### Slide 2 — "The blind spot"
- **Beat:** Reveal what one glance misses — indirect influence — via PageRank.
- **On-screen:** `One glance isn't enough` → a tiny web-of-pages graph.
- **Narration (~30s):** "Here's the catch. Looking one step ahead, you only see who a token attends *directly*. But the tokens it attends are themselves attending others — influence flows through the middle. Google solved this exact problem for the web: a page isn't important because *many* pages link to it, but because *important* pages do. Importance is indirect. Recursive. You only see it by following the links — or here, the attention."
- **Visual:** Small directed graph of web pages. A naïve "count incoming arrows" counter ticks up on a junk page, then gets crossed out; highlight flows along multi-hop paths to reveal the *truly* central page. Morph the web graph into a token graph to bridge into Slide 3.
- **Timing:** ~30s

### Slide 3 — "The reframe: softmax is secretly a Markov chain"
- **Beat:** The aha. A softmax row sums to 1 → it's a probability distribution → transition matrix.
- **On-screen:** `rows sum to 1  ⇒  probabilities  ⇒  a Markov chain`
- **Narration (~40s):** "Now the key move, and it's almost too simple. After softmax, every row of the attention matrix is non-negative and sums to exactly one. That's the definition of a probability distribution. So a row isn't just 'focus weights' — it's 'standing on this token, here are my odds of jumping to each other token.' Stack the rows and you have a transition matrix. The attention matrix was a Markov chain the whole time. Nobody added anything — we just *read it differently*."
- **Visual:** *(prototype: softmax_to_markov_chain_convergence_plateau, top half)* The single row from Slide 1 lifts off; its 5 values animate a `Σ = 1.00` tally. Tokens reposition into graph **nodes**; row entries draw as weighted directed **edges** (thicker = higher prob). Matrix ↔ chain shown side by side.
- **Timing:** ~40s

### Slide 4 — "Follow the flow: take more than one step"  ⭐ centerpiece
- **Beat:** Multi-bounce. Iterating the chain consolidates real structure, dissolves noise, and the values **plateau**.
- **On-screen:** `Step the chain → values move → values settle`
- **Narration (~45s):** "If a row is one step of a walk, why stop at one step? Take another, and another. Watch what happens: the values jump around at first, then they stop moving — they plateau. Two things are happening. Tokens from the same real object attend each other, so the walk gets *stuck* in those clusters — meaning reinforces itself. Random noise has no clusters, so it just scatters and fades. Bouncing the chain is a noise filter you got for free — and where it settles is something special."
- **Visual:** *(prototype: softmax_to_markov_chain_convergence_plateau, full)* Auto-play the power iteration. **Bars** for each token update per step; a **line chart** plots each token's probability across iterations — lines wobble then flatten into a plateau. A live `Δ` readout shrinks toward 0; when Δ < 0.001 a "settled" badge fires. Optionally split-screen a *noisy/random* matrix that flatlines instantly (no structure) vs. the real one that forms clusters.
- **Timing:** ~45s

### Slide 5 — "TokenRank: importance, globally"
- **Beat:** The settled vector = global token importance = PageRank for tokens.
- **On-screen:** `the plateau has a name: TokenRank`
- **Narration (~35s):** "That plateau the values settle into is the steady state of the chain — and the paper names it TokenRank. It ranks every token by how much attention *flows into it across the whole graph*, not just one hop. It's PageRank, but for tokens instead of web pages. And notice: after one step `mouse` looked most important — but let the flow propagate and `cat` overtakes it, because the tokens pointing at `cat` are themselves heavily attended. That's the recursive importance from Slide 2, made real."
- **Visual:** The settled bars re-sort into a ranked podium; label the top bar `TokenRank #1`. Briefly flash the n=1 ranking vs. the final ranking to show the overtaking. A subtle "PageRank → TokenRank" word-swap.
- **Timing:** ~35s

### Slide 6 — "So what? Real wins, zero retraining"
- **Beat:** Payoff — concrete results, all from re-reading attention.
- **On-screen:** three result cards: `Segmentation: SOTA` · `Image generation: better quality + diversity` · `No training. No new weights.`
- **Narration (~35s):** "Does this buy anything? Yes. Using these bounced attention maps, they hit state-of-the-art zero-shot image segmentation — finding objects with no labels. Plugging TokenRank into an image generator improves both quality and diversity. And weighting attention heads by how 'sticky' their chain is picks out the heads that actually matter. The punchline: not one parameter was trained. This is all interpretation of what the model already computed."
- **Visual:** Before/after segmentation masks (noisy column-select → clean multi-bounce). A small IS↑ / FID↓ arrow pair for generation. Stamp: `0 parameters trained`.
- **Timing:** ~35s

### Slide 7 — "Limitations: where it stops"
- **Beat:** Honest boundaries — good scholarship, and an easy question-magnet.
- **On-screen:** three crisp bullets: `square matrices only` · `λ₂ is expensive` · `gains scale with structure`
- **Narration (~30s):** "It's not magic everywhere. The chain needs states to map to states, so it only works on *square* attention — self-attention — not cross-attention, where the text and image sequences differ. Measuring head 'stickiness' via eigenvalues is computationally heavy, though the bouncing itself is cheap. And the cleaner a model's attention already is, the more you gain — on messy attention it can even amplify artifacts."
- **Visual:** A 3-icon row: a square matrix with a green check vs. a rectangular cross-attention matrix with a red cross (showing "unreachable states"); a clock/cost icon on λ₂; a "structured vs. noisy" mini before/after. Keep it calm and factual, not alarming.
- **Timing:** ~30s

### Slide 8 — "The big idea"
- **Beat:** Land the one sentence they remember.
- **On-screen:** `Attention isn't a glance. It's the first step of a walk — and the walk is where the meaning lives.`
- **Narration (~25s):** "So here's the whole talk in one line. Attention was never just a glance between two tokens — it's the first step of a walk across all of them. The model already drew the map. This paper just taught us to follow it. Same object, new eyes — and suddenly it tells you what matters."
- **Visual:** Callback to Slide 1's heatmap row; it unfurls into the full chain walk and resolves into the TokenRank podium. Fade to the title + the one-line takeaway.
- **Timing:** ~25s

> **Total ≈ 290s (~4.8 min)** including the ~15s title card — still inside the 5-minute wall with room for a slow open and close.

## Reusable visualization prototypes (reference for the Remotion build)
- **`softmax_to_markov_chain_convergence_plateau`** — drives Slides 3 + 4. Shows: a row summing to 1 → nodes+edges → power-iteration bars + a line chart of per-token probabilities flattening into a plateau, with a live Δ readout and a "settled = TokenRank" badge. Built on the toy `the cat chased the mouse` matrix; steady state ≈ {the .131, cat .294, chased .229, the .067, mouse .280}; λ₂ ≈ 0.37.
- **`attention_as_distribution_over_tokens`** — drives Slide 1. Tap-a-token → see its attention spread as a distribution summing to 1.