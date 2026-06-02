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
