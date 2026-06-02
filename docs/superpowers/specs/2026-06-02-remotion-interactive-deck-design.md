# Remotion-Powered Interactive Slide Deck — Design

**Date:** 2026-06-02
**Status:** Approved for planning

## Goal

Scaffold a project for building an **interactive presentation** for a paper-presentation
talk. The presenter navigates slides live in a browser; each slide can run real-time
animations. The shippable artifact is a **static HTML site** (served from any static
host), built from a React + Remotion codebase.

## Key Decisions

- **Artifact:** Interactive HTML deck (not a rendered video). Navigated live in a browser.
- **Content:** Placeholder scaffold — engine plus 4 example slides with dummy content.
  The presenter replaces content later.
- **Authoring model:** Free-form per slide. Each slide is its own React/Remotion
  composition with full creative control (no shared layout abstraction forced on slides).
- **Build output:** Standard multi-file Vite `dist/` (HTML + JS/CSS assets), served from a
  static server. Single-file inlining is explicitly NOT required.
- **HyperFrames:** Dropped. It is a *competitor* to Remotion (HTML→MP4 video rendering via
  headless Chrome + FFmpeg), not a complementary animation library, and produces video, not
  an interactive deck. It does not apply to this artifact.

## Stack

- Vite + React 18 + TypeScript
- `@remotion/player` — the interactive slide engine (embeds a Remotion composition in a live
  webpage with playback control). This is the only Remotion path that yields interactivity;
  Remotion's renderer only produces video.
- `remotion` + `@remotion/cli` — for `npx remotion studio`, to author/scrub a single slide in
  isolation during development. Reuses the same slide components; no duplication.

## Architecture

Small, single-purpose units communicating through a typed registry.

```
src/
  slides/                 # each slide = one free-form Remotion composition
    TitleSlide.tsx        #   animated title (spring/fade entrance)
    BulletsSlide.tsx      #   staggered animated bullet reveal
    DiagramSlide.tsx      #   SVG draw-on animated diagram
    CodeSlide.tsx         #   syntax-highlighted code reveal
  deck/
    registry.ts           # SlideEntry[] = { id, title, component, durationInFrames }
                          #   single source of truth for deck order + slide metadata
    Deck.tsx              # shell: owns currentIndex, renders one <Player> keyed by index,
                          #   progress bar, slide counter, fullscreen toggle
    useDeckControls.ts    # keyboard/navigation hook (←/→/Space, Home/End), isolated
    types.ts              # SlideEntry, SlideProps types
  remotion/
    Root.tsx              # registers each slide as a <Composition> for Remotion Studio
  App.tsx                 # mounts <Deck/>
  main.tsx                # React/Vite entry
  index.css               # base/reset styles
index.html                # Vite HTML entry
remotion.config.ts        # Remotion Studio config
vite.config.ts
tsconfig.json
package.json
```

### Unit contracts

- **`registry.ts`** — exports an ordered `SlideEntry[]`. Adding/reordering a slide is an edit
  here. Each entry references a slide component and its `durationInFrames`. Depends only on
  `types.ts` and the slide components.
- **Slide components (`src/slides/*`)** — pure Remotion compositions. Input: optional
  `SlideProps`. Behavior: drive animation off `useCurrentFrame()`. No knowledge of the deck,
  navigation, or other slides. Independently previewable in Remotion Studio.
- **`Deck.tsx`** — owns navigation state and presentation chrome. Renders the current slide
  via `<Player component={entry.component} durationInFrames={entry.durationInFrames}
  key={currentIndex} .../>`. The `key={currentIndex}` remounts the Player on navigation so
  entrance animations replay each visit. Depends on `registry` and `useDeckControls`.
- **`useDeckControls.ts`** — translates keyboard events into `next/prev/first/last/goto`
  callbacks. No rendering. Testable in isolation.
- **`remotion/Root.tsx`** — maps the same `registry` entries to `<Composition>` elements for
  Studio. Reuses registry; does not redefine slides.

## Data Flow

1. `registry.ts` defines the ordered slide list.
2. `Deck.tsx` reads the registry, tracks `currentIndex`.
3. `useDeckControls` updates `currentIndex` from keyboard/UI.
4. `Deck` renders `<Player>` for `registry[currentIndex]`, keyed by index → entrance
   animation replays on each navigation.
5. `vite build` emits a static `dist/` (the HTML artifact). `npx remotion studio` reads the
   same registry via `Root.tsx` for single-slide authoring.

## Player Configuration

- `controls={false}` (the deck provides its own chrome; raw video scrubber not wanted).
- `autoPlay` per slide so entrance animations run on arrival.
- `loop={false}`; slide holds its final frame until navigation.
- `style` fills the viewport; `compositionWidth/Height` = 1920×1080, scaled to fit.
- `fps` = 30, shared constant.

## Error Handling

- **Empty registry:** Deck renders a friendly "No slides registered" placeholder rather than
  crashing on `registry[0]`.
- **Index bounds:** `next`/`prev` clamp to `[0, length-1]`; no wraparound (deterministic for
  a talk). Documented; trivially switchable to wrap if desired.
- **Player load failure:** rely on Remotion Player's built-in error boundary; surface its
  default error UI. No custom suppression.

## Testing

- `useDeckControls` is unit-tested: arrow/space/Home/End map to correct index transitions,
  clamping at bounds. (Vitest + Testing Library.)
- `registry` is validated by a small test: ids are unique, every entry has a positive
  `durationInFrames` and a component.
- Slide components are smoke-tested: render at frame 0 without throwing.

## Scripts

- `npm run dev` — Vite dev server (the interactive deck, with HMR).
- `npm run build` — `tsc` + `vite build` → static `dist/` artifact.
- `npm run preview` — serve the built `dist/` locally.
- `npm run studio` — `remotion studio` for single-slide authoring.
- `npm test` — Vitest.

## Out of Scope (YAGNI)

- Video/MP4 rendering and Remotion Lambda.
- HyperFrames.
- Theming system / design tokens beyond a couple of shared constants.
- Markdown/MDX or external CMS content pipeline — slides are hand-written React.
- Speaker notes, presenter view, remote control — can be added later if needed.
