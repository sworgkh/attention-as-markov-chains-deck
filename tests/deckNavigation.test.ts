import { describe, it, expect } from "vitest";
import { deckReducer, initialNavState, type NavSlide, type NavState } from "../src/deck/useDeckNavigation";

// Three slides: slide 0 has 1 stop, slide 1 has 3 stops, slide 2 has 2 stops.
const slides: NavSlide[] = [{ stops: [150] }, { stops: [30, 60, 90] }, { stops: [40, 80] }];

const apply = (state: NavState, types: Array<"NEXT" | "PREV" | "FIRST" | "LAST">) =>
  types.reduce((s, type) => deckReducer(s, { type }, slides), state);

describe("deckReducer", () => {
  it("starts at slide 0, stop 0, play mode", () => {
    expect(initialNavState).toMatchObject({ slide: 0, stop: 0, mode: "play" });
  });

  it("NEXT past the last stop of a slide moves to the next slide's first stop", () => {
    // slide 0 has a single stop, so NEXT crosses to slide 1.
    const s = apply(initialNavState, ["NEXT"]);
    expect(s).toMatchObject({ slide: 1, stop: 0, mode: "play" });
  });

  it("NEXT advances stops within a multi-stop slide (play mode)", () => {
    const s = apply(initialNavState, ["NEXT", "NEXT", "NEXT"]); // ->s1/0 ->s1/1 ->s1/2
    expect(s).toMatchObject({ slide: 1, stop: 2, mode: "play" });
  });

  it("NEXT clamps at the very end (last slide, last stop)", () => {
    const s = apply(initialNavState, ["NEXT", "NEXT", "NEXT", "NEXT", "NEXT", "NEXT", "NEXT"]);
    expect(s).toMatchObject({ slide: 2, stop: 1 }); // last slide, last stop
    const before = s.seq;
    const after = deckReducer(s, { type: "NEXT" }, slides);
    expect(after.seq).toBe(before); // no-op, seq unchanged
  });

  it("PREV steps back a stop within a slide using seek mode", () => {
    const atS1Stop2 = apply(initialNavState, ["NEXT", "NEXT", "NEXT"]);
    const s = deckReducer(atS1Stop2, { type: "PREV" }, slides);
    expect(s).toMatchObject({ slide: 1, stop: 1, mode: "seek" });
  });

  it("PREV at stop 0 drops into the previous slide's LAST stop (seek mode)", () => {
    const atS1Stop0 = apply(initialNavState, ["NEXT"]); // slide 1, stop 0
    const s = deckReducer(atS1Stop0, { type: "PREV" }, slides);
    expect(s).toMatchObject({ slide: 0, stop: 0, mode: "seek" }); // slide 0's only stop
  });

  it("PREV clamps at the very start (no-op, seq unchanged)", () => {
    const before = initialNavState.seq;
    const s = deckReducer(initialNavState, { type: "PREV" }, slides);
    expect(s.seq).toBe(before);
    expect(s).toMatchObject({ slide: 0, stop: 0 });
  });

  it("FIRST jumps to slide 0 stop 0 in play mode", () => {
    const atEnd = apply(initialNavState, ["LAST" as const]);
    const s = deckReducer(atEnd, { type: "FIRST" }, slides);
    expect(s).toMatchObject({ slide: 0, stop: 0, mode: "play" });
  });

  it("LAST jumps to the last slide's last stop in seek mode", () => {
    const s = deckReducer(initialNavState, { type: "LAST" }, slides);
    expect(s).toMatchObject({ slide: 2, stop: 1, mode: "seek" });
  });

  it("GOTO_SLIDE clamps out-of-range targets and resets to stop 0", () => {
    const hi = deckReducer(initialNavState, { type: "GOTO_SLIDE", index: 99 }, slides);
    expect(hi).toMatchObject({ slide: 2, stop: 0, mode: "play" });
    const lo = deckReducer(initialNavState, { type: "GOTO_SLIDE", index: -5 }, slides);
    expect(lo).toMatchObject({ slide: 0, stop: 0, mode: "play" });
  });

  it("increments seq on every accepted transition", () => {
    const a = deckReducer(initialNavState, { type: "NEXT" }, slides);
    const b = deckReducer(a, { type: "NEXT" }, slides);
    expect(b.seq).toBe(a.seq + 1);
    expect(a.seq).toBe(initialNavState.seq + 1);
  });
});
