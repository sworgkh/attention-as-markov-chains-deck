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
});
