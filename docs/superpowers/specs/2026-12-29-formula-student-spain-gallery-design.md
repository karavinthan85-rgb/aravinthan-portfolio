# Formula Student Spain Multi-Photo Gallery (Chapter 01) — Short Design

## Intent & Why
Showcase Aravinthan K's undergraduate participation in **Formula Student Spain** (with Team MCET Renn) directly inside **Chapter 01 — B.E. in Automobile Engineering** on the **My Journey** page, using the 4 real event photos while preserving the clean timeline rhythm of the portfolio.

## Goals, Non-Goals & Anti-Goals
- **Goals:**
  - Add all 4 uploaded Formula Student Spain photos (960×640, 106–195 KB each) into `public/photos/` with clean, kebab-case filenames.
  - Display a featured photo + 4-thumbnail switcher inside Chapter 01 under a clear **Participation in Formula Student Spain** label, plus a native `<dialog>` lightbox when clicking the featured photo to inspect it full-size.
  - Mention **Participation in Formula Student Spain** in Chapter 01's content/skills in `src/data/portfolio.mjs` and document the new slots in `PHOTO_GUIDE.md`.
  - Support an optional `gallery` (array of photo slots) on any journey chapter so future multi-photo chapters work without extra component code.
- **Non-Goals:**
  - Re-encoding or cropping the 4 photos (they are already 960×640 JPGs under 200 KB).
  - Adding external JS/CSS dependencies or changing the existing single-photo behavior for chapters 02–07.
- **Anti-Goals:**
  - Stretching Chapter 01's card vertically so it breaks the visual balance of the 7-stage timeline.
  - Breaking existing tests (`PHOTO_SLOTS_CATALOG` uniqueness and `photos/[a-z0-9-]+.jpg` path checks) or the offline `standalone-preview.html` bundle.

## Constraints
- Zero-dependency vanilla ES modules + `styles.css` (`npm test` via `node --test`, `npm run build` via `scripts/build.mjs`).
- Must work cleanly under both root (`/`) and subpath (`VITE_BASE_PATH=/aravinthan-portfolio/`) builds as well as `standalone-preview.html`.
- Accessible keyboard navigation, `aria-pressed` / `aria-current` active state on thumbnails, visible focus rings, and graceful fallback artwork if any image fails to load.

## Approaches Considered
- **Approach A (Chosen): Featured photo + clickable 4-thumbnail switcher + `<dialog>` lightbox** inside the right media column of Chapter 01.
  - *Trade-off:* Shows one large photo at a time until a visitor clicks a thumbnail, in exchange for keeping Chapter 01's card height compact and consistent with the other 6 chapters.
- **Approach B (Not chosen): Full-width 4-photo grid underneath Chapter 01's text.**
  - *Trade-off:* Makes all 4 photos visible simultaneously without clicking, but makes Chapter 01 noticeably taller than every other chapter on desktop and mobile.
- **Why Approach A:** Selected by the user; maintains timeline rhythm while letting visitors explore all 4 photos and zoom in cleanly.

## Decisions Made
- **Layout:** Approach A — featured photo + 4-thumbnail strip + caption (`Participation in Formula Student Spain`) in Chapter 01's media column.
- **Lead photo (default):** Team holding the *Formula Student Spain* banner (`photos/journey-1-ug.jpg`), followed by:
  1. `photos/journey-1-ug.jpg` — Team MCET Renn holding the Formula Student Spain banner in the pit garage
  2. `photos/journey-1-ug-pit.jpg` — Hands-on race car assembly and testing in the pit garage
  3. `photos/journey-1-ug-grid.jpg` — Formula Student Spain teams and race cars on the circuit grid
  4. `photos/journey-1-ug-paddock.jpg` — Team members at the paddock barrier beside Hoosier slicks
- **Git delivery:** Because direct pushes to `main` are blocked by policy in this environment, changes will be committed on a feature branch and opened as a Pull Request on `karavinthan85-rgb/aravinthan-portfolio` (or pushed locally if preferred).

## Left to the Builder
- Exact CSS spacing, thumbnail active indicator styling, and native `<dialog>` lightbox markup/controls (with Escape/backdrop close and prev/next navigation).
- Exact wording of the Formula Student Spain highlight sentence in Chapter 01's summary and per-photo captions/alt text.
- Unit tests covering multi-photo rendering, thumbnail switching, lightbox state, and `PHOTO_SLOTS_CATALOG` inclusion.
