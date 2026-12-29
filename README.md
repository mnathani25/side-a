# Side A — A listening room for two

> *What if a music queue felt like passing a record back and forth?*

**Side A** is a standalone, mobile-first (`390 × 844`) interactive web prototype exploring turn-taking music curation for two friends, **Ada** and **Jo**. Every track uses deterministic generative cut-paper sleeve artwork, local state, and silent simulated playback — no streaming APIs, accounts, or backend required.

## Highlights

- **Tactile midnight plum palette**: Deep plum ground paired with overlapping coral (`#eb6d5c`), peach (`#f4ae88`), and cobalt (`#3d6ce0`) cardstock shapes.
- **Generative SVG cover art**: Every fictional track deterministically renders its own layered paper-cut sleeve using a seeded PRNG (`src/components/SleeveArt.tsx`) with offset drop shadows and subtle grain.
- **Strict alternating queue**: Displays the next three upcoming picks, always alternating between **Ada** and **Jo** with color-coded dots.
- **Working turn-passing flow**: Tapping **Pass the turn** switches who picks next, opens a compact searchable/filterable selection sheet, and weaves the chosen track into the alternating queue order.
- **Multi-step Undo**: Undo the last pick (or upcoming track removal) from the footer button, toast action, or `Z` / `Ctrl+Z` / `Cmd+Z`.
- **200 ms sleeve slide transition**: Changing tracks slides the new cover sleeve into place in `200 ms`, while respecting `prefers-reduced-motion: reduce`.
- **Silent simulated playback**: Real-time progress ticking, scrubbable hairline bar (pointer & keyboard accessible), and auto-advance through the stack.
- **Keyboard shortcuts**: `Space` (play/pause), `P` (pass the turn), `Z` (undo), `←` / `→` (previous / next sleeve), `Esc` (close sheet).
- **Local persistence**: Saves the session in `localStorage` with a **Reset room** control in the full queue drawer.

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Static Deployment

`vite.config.ts` uses `base: './'`, so the built `dist/` folder deploys cleanly to any static host:

- **GitHub Pages**: Push this folder to a GitHub repository and deploy `dist/` via GitHub Actions or `gh-pages`.
- **Vercel / Netlify / Cloudflare Pages**: Import the repo with build command `npm run build` and output directory `dist`.

## Project Structure

```text
src/
├── components/
│   ├── Icons.tsx         # Minimal UI icons
│   ├── PickSheet.tsx     # Compact turn-based track selection sheet
│   ├── QueueDrawer.tsx   # Full queue drawer with remove & reset controls
│   └── SleeveArt.tsx     # Deterministic SVG cut-paper generative covers
├── data/
│   └── tracks.ts         # Invented track catalog, listener metadata & helpers
├── lib/
│   └── queue.ts          # Alternating insertion & removal invariants
├── App.tsx               # State, playback loop, 200ms sleeve transitions, undo
├── main.tsx              # Entry point
└── styles.css            # Vanilla CSS design system & responsive framing
```
