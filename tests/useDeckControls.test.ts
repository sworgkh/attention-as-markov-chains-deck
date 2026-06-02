import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useDeckControls } from "../src/deck/useDeckControls";

describe("useDeckControls", () => {
  it("starts at index 0", () => {
    const { result } = renderHook(() => useDeckControls(4));
    expect(result.current.index).toBe(0);
  });

  it("next advances and clamps at the last slide", () => {
    const { result } = renderHook(() => useDeckControls(3));
    act(() => result.current.next());
    act(() => result.current.next());
    expect(result.current.index).toBe(2);
    act(() => result.current.next()); // clamp
    expect(result.current.index).toBe(2);
  });

  it("prev goes back and clamps at 0", () => {
    const { result } = renderHook(() => useDeckControls(3));
    act(() => result.current.next());
    act(() => result.current.prev());
    act(() => result.current.prev()); // clamp
    expect(result.current.index).toBe(0);
  });

  it("first and last jump to bounds", () => {
    const { result } = renderHook(() => useDeckControls(5));
    act(() => result.current.last());
    expect(result.current.index).toBe(4);
    act(() => result.current.first());
    expect(result.current.index).toBe(0);
  });

  it("goto clamps out-of-range targets", () => {
    const { result } = renderHook(() => useDeckControls(3));
    act(() => result.current.goto(10));
    expect(result.current.index).toBe(2);
    act(() => result.current.goto(-5));
    expect(result.current.index).toBe(0);
  });

  it("ArrowRight key advances", () => {
    const { result } = renderHook(() => useDeckControls(3));
    act(() => {
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight" }));
    });
    expect(result.current.index).toBe(1);
  });

  it("ArrowLeft key goes back", () => {
    const { result } = renderHook(() => useDeckControls(3));
    act(() => result.current.next());
    act(() => {
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft" }));
    });
    expect(result.current.index).toBe(0);
  });
});
