# Deck TODOs

Running list of things to address as slides are built.

- [x] **Show that each row of the attention matrix sums to 1.** Done in Slide 3
      beat 2: the row's values are added left→right with a running `Σ` that lands
      on **1.00** (gold), with "every value ≥ 0". Slide 1 beat 4 also displays the
      featured row's values. (Original note below.)

- [ ] ~~**Show that each row of the attention matrix sums to 1.**~~ On the attention
      matrix / heatmap, make the row-sum = 1.00 explicit at some point (a per-row
      `Σ = 1.00` tally, or summing a row's cells). This is the crux of Slide 3
      ("rows sum to 1 ⇒ probabilities ⇒ a Markov chain"). Slide 1 beat 4 already
      shows the featured row's values (0.05+0.50+0.05+0.05+0.35 = 1.00) but does
      not yet display the running sum. Natural home: Slide 3's "lift off the row,
      animate Σ = 1.00" beat — and optionally reinforce on the Slide 1 heatmap.
