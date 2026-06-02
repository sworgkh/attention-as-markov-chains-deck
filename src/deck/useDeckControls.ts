import { useCallback, useEffect, useState } from "react";

export interface DeckControls {
  index: number;
  next: () => void;
  prev: () => void;
  first: () => void;
  last: () => void;
  goto: (target: number) => void;
}

const clamp = (n: number, max: number) => Math.max(0, Math.min(n, max));

/** Owns the current slide index and keyboard navigation. No rendering. */
export function useDeckControls(count: number): DeckControls {
  const [index, setIndex] = useState(0);
  const maxIndex = Math.max(0, count - 1);

  const goto = useCallback((target: number) => setIndex(clamp(target, maxIndex)), [maxIndex]);
  const next = useCallback(() => setIndex((i) => clamp(i + 1, maxIndex)), [maxIndex]);
  const prev = useCallback(() => setIndex((i) => clamp(i - 1, maxIndex)), [maxIndex]);
  const first = useCallback(() => setIndex(0), []);
  const last = useCallback(() => setIndex(maxIndex), [maxIndex]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      switch (e.key) {
        case "ArrowRight":
        case " ":
        case "PageDown":
          e.preventDefault();
          next();
          break;
        case "ArrowLeft":
        case "PageUp":
          e.preventDefault();
          prev();
          break;
        case "Home":
          e.preventDefault();
          first();
          break;
        case "End":
          e.preventDefault();
          last();
          break;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, first, last]);

  return { index, next, prev, first, last, goto };
}
