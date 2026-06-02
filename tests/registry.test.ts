import { describe, it, expect } from "vitest";
import { registry } from "../src/deck/registry";

describe("registry", () => {
  it("has at least one slide", () => {
    expect(registry.length).toBeGreaterThan(0);
  });

  it("has unique ids", () => {
    const ids = registry.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("every entry has a positive durationInFrames and a component", () => {
    for (const entry of registry) {
      expect(entry.durationInFrames).toBeGreaterThan(0);
      expect(entry.component).toBeTypeOf("function");
      expect(entry.title.length).toBeGreaterThan(0);
    }
  });

  it("every entry has valid stops: non-empty, ascending, within [0, duration]", () => {
    for (const entry of registry) {
      expect(entry.stops.length).toBeGreaterThan(0);
      for (let i = 0; i < entry.stops.length; i++) {
        expect(entry.stops[i]).toBeGreaterThanOrEqual(0);
        expect(entry.stops[i]).toBeLessThanOrEqual(entry.durationInFrames);
        if (i > 0) expect(entry.stops[i]).toBeGreaterThan(entry.stops[i - 1]);
      }
    }
  });
});
