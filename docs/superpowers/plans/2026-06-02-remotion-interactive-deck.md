# Remotion Interactive Slide Deck Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Scaffold a Vite + React + TypeScript project that renders an interactive slide deck via `@remotion/player`, building to a static HTML artifact.

**Architecture:** Each slide is a free-form Remotion composition. A typed `registry` is the single source of truth for slide order/metadata. A `Deck` shell owns navigation state and renders the current slide in a `<Player>` keyed by index so entrance animations replay on navigation. The same registry feeds a Remotion `Root` for single-slide authoring in Remotion Studio.

**Tech Stack:** Vite, React 18, TypeScript, `@remotion/player`, `remotion`, `@remotion/cli`, Vitest, `@testing-library/react`, jsdom.

---

## File Structure

```
package.json              # deps + scripts
tsconfig.json             # TS config (bundler resolution, jsx react-jsx)
tsconfig.node.json        # TS config for vite.config.ts
vite.config.ts            # Vite + React plugin + vitest config
remotion.config.ts        # Remotion Studio config (entry point)
index.html                # Vite HTML entry
src/
  main.tsx                # React/Vite mount
  App.tsx                 # mounts <Deck/>
  index.css               # reset + base styles
  constants.ts            # FPS, WIDTH, HEIGHT shared constants
  deck/
    types.ts              # SlideEntry, SlideProps
    registry.ts           # ordered SlideEntry[]
    useDeckControls.ts    # keyboard/nav hook
    Deck.tsx              # shell: Player + chrome + nav
  slides/
    TitleSlide.tsx        # animated title
    BulletsSlide.tsx      # staggered bullet reveal
    DiagramSlide.tsx      # SVG draw-on diagram
    CodeSlide.tsx         # code reveal
  remotion/
    Root.tsx              # registers compositions for Studio
    studio-entry.ts       # registerRoot entry
tests/
  useDeckControls.test.ts # nav transitions + clamping
  registry.test.ts        # unique ids, valid durations
  slides.test.tsx         # smoke render each slide at frame 0
  setup.ts                # vitest jsdom setup
```

---

## Task 1: Project bootstrap (package.json, configs, entry files)

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `vite.config.ts`
- Create: `index.html`
- Create: `src/main.tsx`
- Create: `src/index.css`
- Create: `.gitignore` (already exists; leave as-is)

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "paper-presentation-deck",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "studio": "remotion studio",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "remotion": "^4.0.0",
    "@remotion/player": "^4.0.0"
  },
  "devDependencies": {
    "@remotion/cli": "^4.0.0",
    "@types/react": "^18.3.3",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.1",
    "typescript": "^5.5.3",
    "vite": "^5.4.0",
    "vitest": "^2.0.5",
    "@testing-library/react": "^16.0.0",
    "@testing-library/jest-dom": "^6.4.8",
    "jsdom": "^24.1.1"
  }
}
```

- [ ] **Step 2: Create `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "types": ["vitest/globals", "@testing-library/jest-dom"]
  },
  "include": ["src", "tests", "remotion.config.ts"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

- [ ] **Step 3: Create `tsconfig.node.json`**

```json
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "noEmit": true
  },
  "include": ["vite.config.ts"]
}
```

- [ ] **Step 4: Create `vite.config.ts`** (includes Vitest config)

```ts
/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
  },
});
```

- [ ] **Step 5: Create `index.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Paper Presentation</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 6: Create `src/index.css`**

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html,
body,
#root {
  width: 100%;
  height: 100%;
  background: #0b0d12;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  overflow: hidden;
}
```

- [ ] **Step 7: Create `src/main.tsx`**

```tsx
import React from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./index.css";

const container = document.getElementById("root");
if (!container) throw new Error("Root element #root not found");
createRoot(container).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

- [ ] **Step 8: Install dependencies**

Run: `npm install`
Expected: completes without error; `node_modules/` populated.

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "chore: bootstrap vite + react + remotion project"
```

---

## Task 2: Shared constants and slide types

**Files:**
- Create: `src/constants.ts`
- Create: `src/deck/types.ts`

- [ ] **Step 1: Create `src/constants.ts`**

```ts
export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;
```

- [ ] **Step 2: Create `src/deck/types.ts`**

```ts
import type { ComponentType } from "react";

/** Props passed to every slide composition. Slides may ignore them. */
export type SlideProps = Record<string, never>;

/** One entry in the deck. The registry is an ordered list of these. */
export interface SlideEntry {
  /** Stable unique id, also used as the Remotion composition id. */
  id: string;
  /** Human-readable title shown in deck chrome / Studio. */
  title: string;
  /** The free-form Remotion composition for this slide. */
  component: ComponentType<SlideProps>;
  /** Length of the slide's timeline in frames (at FPS). */
  durationInFrames: number;
}
```

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat: add shared constants and slide types"
```

---

## Task 3: Slide components (free-form compositions)

**Files:**
- Create: `src/slides/TitleSlide.tsx`
- Create: `src/slides/BulletsSlide.tsx`
- Create: `src/slides/DiagramSlide.tsx`
- Create: `src/slides/CodeSlide.tsx`

No tests in this task; slides are smoke-tested in Task 6.

- [ ] **Step 1: Create `src/slides/TitleSlide.tsx`**

```tsx
import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";

export const TitleSlide = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 200 } });
  const y = interpolate(enter, [0, 1], [40, 0]);
  const subtitleOpacity = interpolate(frame, [15, 35], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(135deg, #0b0d12 0%, #1a1f2e 100%)",
        justifyContent: "center",
        alignItems: "center",
        gap: 24,
        color: "white",
      }}
    >
      <h1
        style={{
          fontSize: 96,
          fontWeight: 800,
          opacity: enter,
          transform: `translateY(${y}px)`,
          textAlign: "center",
          maxWidth: 1400,
          lineHeight: 1.1,
        }}
      >
        Paper Title Goes Here
      </h1>
      <p style={{ fontSize: 40, color: "#9aa4b2", opacity: subtitleOpacity }}>
        Your Name · Advanced AI Algorithms · 2026
      </p>
    </AbsoluteFill>
  );
};
```

- [ ] **Step 2: Create `src/slides/BulletsSlide.tsx`**

```tsx
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";

const BULLETS = [
  "First key point of the paper",
  "The core contribution / novelty",
  "How the method works at a high level",
  "Results and why they matter",
];

export const BulletsSlide = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{
        background: "#0b0d12",
        padding: 120,
        flexDirection: "column",
        justifyContent: "center",
        gap: 40,
        color: "white",
      }}
    >
      <h2 style={{ fontSize: 64, fontWeight: 700, marginBottom: 24 }}>Key Points</h2>
      {BULLETS.map((text, i) => {
        const start = 10 + i * 12;
        const opacity = interpolate(frame, [start, start + 12], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const x = interpolate(frame, [start, start + 12], [-40, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <div
            key={i}
            style={{
              fontSize: 44,
              opacity,
              transform: `translateX(${x}px)`,
              display: "flex",
              gap: 20,
              alignItems: "center",
            }}
          >
            <span style={{ color: "#5b8cff" }}>▸</span>
            <span>{text}</span>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
```

- [ ] **Step 3: Create `src/slides/DiagramSlide.tsx`**

```tsx
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";

export const DiagramSlide = () => {
  const frame = useCurrentFrame();
  // Draw-on effect: animate stroke-dashoffset from full length to 0.
  const pathLength = 600;
  const drawn = interpolate(frame, [0, 60], [pathLength, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const nodeOpacity = interpolate(frame, [50, 70], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{ background: "#0b0d12", justifyContent: "center", alignItems: "center" }}
    >
      <svg width={1200} height={600} viewBox="0 0 1200 600">
        <line
          x1={200}
          y1={300}
          x2={1000}
          y2={300}
          stroke="#5b8cff"
          strokeWidth={6}
          strokeDasharray={pathLength}
          strokeDashoffset={drawn}
        />
        {[200, 600, 1000].map((cx, i) => (
          <g key={i} opacity={nodeOpacity}>
            <circle cx={cx} cy={300} r={50} fill="#1a1f2e" stroke="#5b8cff" strokeWidth={4} />
            <text x={cx} y={310} fill="white" fontSize={32} textAnchor="middle">
              {i + 1}
            </text>
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};
```

- [ ] **Step 4: Create `src/slides/CodeSlide.tsx`**

```tsx
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";

const LINES = [
  "def attention(q, k, v):",
  "    scores = q @ k.T / sqrt(d_k)",
  "    weights = softmax(scores)",
  "    return weights @ v",
];

export const CodeSlide = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{ background: "#0b0d12", justifyContent: "center", alignItems: "center" }}
    >
      <pre
        style={{
          background: "#11151f",
          border: "1px solid #232a3a",
          borderRadius: 16,
          padding: 48,
          fontSize: 40,
          lineHeight: 1.6,
          fontFamily: "'SF Mono', Menlo, Consolas, monospace",
          color: "#d6deeb",
        }}
      >
        {LINES.map((line, i) => {
          const start = i * 12;
          const opacity = interpolate(frame, [start, start + 10], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <div key={i} style={{ opacity }}>
              {line || " "}
            </div>
          );
        })}
      </pre>
    </AbsoluteFill>
  );
};
```

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: add four free-form example slides"
```

---

## Task 4: Slide registry (single source of truth)

**Files:**
- Create: `src/deck/registry.ts`
- Test: `tests/registry.test.ts`

- [ ] **Step 1: Write the failing test `tests/registry.test.ts`**

```ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- registry`
Expected: FAIL — cannot resolve `../src/deck/registry`.

- [ ] **Step 3: Create `src/deck/registry.ts`**

```ts
import type { SlideEntry } from "./types";
import { FPS } from "../constants";
import { TitleSlide } from "../slides/TitleSlide";
import { BulletsSlide } from "../slides/BulletsSlide";
import { DiagramSlide } from "../slides/DiagramSlide";
import { CodeSlide } from "../slides/CodeSlide";

const sec = (s: number) => Math.round(s * FPS);

export const registry: SlideEntry[] = [
  { id: "title", title: "Title", component: TitleSlide, durationInFrames: sec(4) },
  { id: "bullets", title: "Key Points", component: BulletsSlide, durationInFrames: sec(5) },
  { id: "diagram", title: "Diagram", component: DiagramSlide, durationInFrames: sec(4) },
  { id: "code", title: "Code", component: CodeSlide, durationInFrames: sec(4) },
];
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- registry`
Expected: PASS (3 tests).

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: add slide registry with tests"
```

---

## Task 5: Deck controls hook

**Files:**
- Create: `src/deck/useDeckControls.ts`
- Test: `tests/useDeckControls.test.ts`

- [ ] **Step 1: Write the failing test `tests/useDeckControls.test.ts`**

```ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- useDeckControls`
Expected: FAIL — cannot resolve `../src/deck/useDeckControls`.

- [ ] **Step 3: Create `src/deck/useDeckControls.ts`**

```ts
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
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- useDeckControls`
Expected: PASS (7 tests).

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: add deck controls hook with keyboard navigation"
```

---

## Task 6: Slide smoke tests + vitest setup

**Files:**
- Create: `tests/setup.ts`
- Create: `tests/slides.test.tsx`

- [ ] **Step 1: Create `tests/setup.ts`**

```ts
import "@testing-library/jest-dom";
```

- [ ] **Step 2: Write the smoke test `tests/slides.test.tsx`**

Renders each registered slide inside a Remotion `<Player>` and asserts it mounts without throwing. `@remotion/player` provides the `useVideoConfig`/timing context the slides need.

```tsx
import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { Player } from "@remotion/player";
import { registry } from "../src/deck/registry";
import { FPS, WIDTH, HEIGHT } from "../src/constants";

describe("slides", () => {
  for (const entry of registry) {
    it(`renders "${entry.id}" without throwing`, () => {
      expect(() =>
        render(
          <Player
            component={entry.component}
            durationInFrames={entry.durationInFrames}
            fps={FPS}
            compositionWidth={WIDTH}
            compositionHeight={HEIGHT}
          />,
        ),
      ).not.toThrow();
    });
  }
});
```

- [ ] **Step 3: Run test to verify it passes**

Run: `npm test -- slides`
Expected: PASS (one test per registry entry; 4 tests).

> If a slide throws because it reads `useVideoConfig` outside a composition, that's a real
> integration signal — the `<Player>` wrapper supplies that context, so a failure here means
> the slide misuses Remotion APIs. Fix the slide, not the test.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "test: smoke-render every slide via Player"
```

---

## Task 7: Deck shell (Player + chrome + navigation)

**Files:**
- Create: `src/deck/Deck.tsx`
- Create: `src/App.tsx`

- [ ] **Step 1: Create `src/deck/Deck.tsx`**

```tsx
import { useRef } from "react";
import { Player, type PlayerRef } from "@remotion/player";
import { registry } from "./registry";
import { useDeckControls } from "./useDeckControls";
import { FPS, WIDTH, HEIGHT } from "../constants";

export const Deck = () => {
  const { index, next, prev } = useDeckControls(registry.length);
  const playerRef = useRef<PlayerRef>(null);

  if (registry.length === 0) {
    return (
      <div style={{ color: "white", display: "grid", placeItems: "center", height: "100%" }}>
        No slides registered. Add entries to <code>src/deck/registry.ts</code>.
      </div>
    );
  }

  const entry = registry[index];

  return (
    <div style={{ width: "100%", height: "100%", position: "relative", background: "#0b0d12" }}>
      <Player
        // Remount on navigation so each slide's entrance animation replays.
        key={index}
        ref={playerRef}
        component={entry.component}
        durationInFrames={entry.durationInFrames}
        fps={FPS}
        compositionWidth={WIDTH}
        compositionHeight={HEIGHT}
        autoPlay
        loop={false}
        controls={false}
        clickToPlay={false}
        doubleClickToFullscreen
        style={{ width: "100%", height: "100%" }}
      />

      {/* Progress bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          height: 4,
          width: `${((index + 1) / registry.length) * 100}%`,
          background: "#5b8cff",
          transition: "width 200ms ease",
        }}
      />

      {/* Slide counter */}
      <div
        style={{
          position: "absolute",
          bottom: 24,
          right: 32,
          color: "#9aa4b2",
          fontSize: 18,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {index + 1} / {registry.length} · {entry.title}
      </div>

      {/* Edge click zones for prev/next */}
      <button
        aria-label="Previous slide"
        onClick={prev}
        style={{ ...edgeZone, left: 0, cursor: index > 0 ? "pointer" : "default" }}
      />
      <button
        aria-label="Next slide"
        onClick={next}
        style={{ ...edgeZone, right: 0, cursor: index < registry.length - 1 ? "pointer" : "default" }}
      />
    </div>
  );
};

const edgeZone: React.CSSProperties = {
  position: "absolute",
  top: 0,
  width: "12%",
  height: "100%",
  background: "transparent",
  border: "none",
  appearance: "none",
};
```

- [ ] **Step 2: Create `src/App.tsx`**

```tsx
import { Deck } from "./deck/Deck";

export const App = () => <Deck />;
```

- [ ] **Step 3: Verify dev server boots**

Run: `npm run dev` (then Ctrl-C after confirming it serves)
Expected: Vite prints a local URL with no compile errors. Opening it shows the title slide; ArrowRight/Left and edge clicks navigate.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: add deck shell with player, chrome, and navigation"
```

---

## Task 8: Remotion Studio integration

**Files:**
- Create: `src/remotion/Root.tsx`
- Create: `src/remotion/studio-entry.ts`
- Create: `remotion.config.ts`

- [ ] **Step 1: Create `src/remotion/Root.tsx`**

```tsx
import { Composition } from "remotion";
import { registry } from "../deck/registry";
import { FPS, WIDTH, HEIGHT } from "../constants";

export const RemotionRoot = () => (
  <>
    {registry.map((entry) => (
      <Composition
        key={entry.id}
        id={entry.id}
        component={entry.component}
        durationInFrames={entry.durationInFrames}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
    ))}
  </>
);
```

- [ ] **Step 2: Create `src/remotion/studio-entry.ts`**

```ts
import { registerRoot } from "remotion";
import { RemotionRoot } from "./Root";

registerRoot(RemotionRoot);
```

- [ ] **Step 3: Create `remotion.config.ts`**

```ts
import { Config } from "@remotion/cli/config";

Config.setEntryPoint("./src/remotion/studio-entry.ts");
```

- [ ] **Step 4: Verify Studio boots**

Run: `npm run studio` (then Ctrl-C after confirming)
Expected: Remotion Studio opens listing all 4 compositions (title, bullets, diagram, code), each scrubbable.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: add remotion studio integration reusing registry"
```

---

## Task 9: Static build verification + README

**Files:**
- Create: `README.md`

- [ ] **Step 1: Run the full test suite**

Run: `npm test`
Expected: all tests pass (registry 3, useDeckControls 7, slides 4).

- [ ] **Step 2: Build the static artifact**

Run: `npm run build`
Expected: `tsc -b` passes with no type errors; `vite build` writes `dist/` (index.html + assets).

- [ ] **Step 3: Verify the built artifact serves**

Run: `npm run preview` (then Ctrl-C after confirming)
Expected: served `dist/` shows the deck; navigation works.

- [ ] **Step 4: Create `README.md`**

```markdown
# Paper Presentation — Interactive Remotion Deck

An interactive slide deck built with React + [Remotion](https://remotion.dev) and
`@remotion/player`. Slides are free-form Remotion compositions; the deck plays them live
in the browser and builds to a static HTML site.

## Commands

- `npm run dev` — run the interactive deck with hot reload.
- `npm run studio` — open Remotion Studio to author/scrub a single slide.
- `npm run build` — type-check and build the static deck into `dist/`.
- `npm run preview` — serve the built `dist/` locally.
- `npm test` — run the test suite.

## Navigation

- `→` / `Space` / `PageDown` — next slide
- `←` / `PageUp` — previous slide
- `Home` / `End` — first / last slide
- Click the left/right screen edges to move between slides
- Double-click a slide for fullscreen

## Adding or editing slides

1. Write a slide component in `src/slides/` (a Remotion composition using
   `useCurrentFrame`, `interpolate`, `spring`).
2. Register it in `src/deck/registry.ts` with an `id`, `title`, `component`, and
   `durationInFrames`. Order in this array is deck order.

The registry is the single source of truth: it drives both the deck (`@remotion/player`)
and Remotion Studio.

## Deploy

`npm run build`, then serve `dist/` from any static host.
```

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "docs: add README; verify static build"
```

---

## Self-Review Notes

- **Spec coverage:** Stack (Task 1), constants/types (Task 2), four free-form slides (Task 3),
  registry single-source-of-truth (Task 4), `useDeckControls` with clamping + keyboard
  (Task 5), slide smoke tests (Task 6), Deck shell with keyed Player/progress/counter/empty
  state (Task 7), Remotion Studio reusing registry (Task 8), static build + scripts + README
  (Task 9). Error handling: empty registry (Task 7), index clamping (Task 5), Player's own
  error boundary (relied upon, no custom suppression). Testing matches spec (controls,
  registry validation, slide smoke renders).
- **Type consistency:** `SlideEntry { id, title, component, durationInFrames }` defined in
  Task 2 used identically in Tasks 3–8. `DeckControls { index, next, prev, first, last, goto }`
  defined and consumed consistently. Constants `FPS/WIDTH/HEIGHT` used everywhere.
- **No placeholders:** all code blocks are complete and runnable.
```
