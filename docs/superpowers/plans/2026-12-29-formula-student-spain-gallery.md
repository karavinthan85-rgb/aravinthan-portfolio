# Formula Student Spain Multi-Photo Gallery Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the 4 uploaded Formula Student Spain photos into Chapter 01 (`B.E. in Automobile Engineering`) on the My Journey page with a reusable featured-photo + thumbnail switcher and native `<dialog>` lightbox.

**Architecture:** Extend Chapter 01 in `src/data/portfolio.mjs` with an optional `gallery` array (and `galleryLabel`) while preserving `chapter.photo` for backwards compatibility and registering every gallery slot in `PHOTO_SLOTS_CATALOG`. Add `resolveGalleryIndex` and `renderPhotoGalleryHtml` in `src/components/photoSlot.mjs`, wire chapter thumbnail selection through `state.journey.selectedPhotoByChapter` in `src/app.mjs` and `src/pages/journey.mjs` (matching existing filter/tab state patterns), and drive the native `<dialog>` lightbox inside `bindJourneyPageEvents`.

**Tech Stack:** Vanilla ES modules (`.mjs`), zero external npm dependencies, Node.js `node --test` runner, custom static builder (`scripts/build.mjs`), plain CSS (`styles.css`).

**Spec:** `docs/superpowers/specs/2026-12-29-formula-student-spain-gallery-design.md`

## Global Constraints

- Zero external runtime or dev dependencies; Node.js 20+ built-in test runner (`npm test`) and build script (`npm run build`).
- All photo slot IDs in `PHOTO_SLOTS_CATALOG` must be unique, and every `slot.path` must match `/^photos\/[a-z0-9-]+\.jpg$/`.
- Do not re-encode or crop the 4 source JPGs (all are already 960×640, 106–195 KB).
- Must work identically across root (`/`), subpath (`VITE_BASE_PATH=/aravinthan-portfolio/`), and offline single-file (`dist/standalone-preview.html`) builds.
- Preserve existing WCAG AA contrast (`>= 4.5:1`), visible keyboard focus states, `prefers-reduced-motion`, and single-photo rendering for chapters 02–07.
- Commit work on a new feature branch (do not push directly to `main`); open a Pull Request on `karavinthan85-rgb/aravinthan-portfolio`.

## Review Focus

1. **Out-of-bounds or non-numeric gallery index:** Passing `-1`, `99`, or `undefined` as `activeIndex` must normalize safely via `resolveGalleryIndex` instead of throwing or rendering an empty slot (pinned in Task 2, `tests/photoSlot.test.mjs`).
2. **Subpath deployment asset resolution:** With `baseUrl: '/aravinthan-portfolio/'`, the featured image, all 4 thumbnail images, and lightbox image `src` attributes must all resolve with `/aravinthan-portfolio/photos/...` (pinned in Task 2, `tests/photoSlot.test.mjs` and `tests/journeyPage.test.mjs`).
3. **Broken image fallback inside a gallery:** Every gallery slot ID must be present in `PHOTO_SLOTS_CATALOG` so `attachPhotoSlotFallbacks` replaces any failed gallery image with themed artwork without leaking raw filenames (pinned in Task 1, `tests/portfolio.test.mjs`, and Task 2, `tests/photoSlot.test.mjs`).
4. **Single-photo chapters untouched:** Chapters 02–07 (without `gallery`) must still render a plain `renderPhotoSlotHtml(chapter.photo)` with no thumbnail bar or lightbox trigger (pinned in Task 2, `tests/journeyPage.test.mjs`).
5. **Keyboard, wrap-around, and focus restoration:** Clicking a thumbnail updates `aria-pressed="true"` and passes its selector for `restoreFocus`; lightbox prev/next wraps around `(0 -> 3, 3 -> 0)` and closes on Escape or backdrop click (pinned in Task 2, `tests/journeyPage.test.mjs`).

---

## File Map

- **Create:**
  - `public/photos/journey-1-ug.jpg` — Team MCET Renn holding the Formula Student Spain banner (copied from `10665069_...jpg`)
  - `public/photos/journey-1-ug-pit.jpg` — Pit garage race car build/testing (copied from `10612955_...jpg`)
  - `public/photos/journey-1-ug-grid.jpg` — Aerial track group photo of Formula Student Spain teams (copied from `10291218_...jpg`)
  - `public/photos/journey-1-ug-paddock.jpg` — Team at paddock barrier with Hoosier slicks (copied from `1907834_...jpg`)
- **Modify:**
  - `src/data/portfolio.mjs` — Chapter 01 Formula Student Spain copy, `galleryLabel`, `gallery` (4 photo slots), and `PHOTO_SLOTS_CATALOG` inclusion
  - `PHOTO_GUIDE.md` — Document the 3 new Chapter 01 gallery filenames alongside `journey-1-ug.jpg`
  - `src/components/icons.mjs` — Add `chevronLeft`, `chevronRight`, and `expand` SVG helpers
  - `src/components/photoSlot.mjs` — Add `resolveGalleryIndex(index, length)` and `renderPhotoGalleryHtml(photos, options)`
  - `src/pages/journey.mjs` — Render multi-photo gallery when `chapter.gallery?.length > 1`, render `<dialog>` lightbox container, and bind thumbnail + lightbox events in `bindJourneyPageEvents`
  - `src/app.mjs` — Add `journey: { selectedPhotoByChapter: {} }` to `createAppState()`, pass it to `renderJourneyPageHtml`, and pass state/rerender callbacks to `bindJourneyPageEvents`
  - `styles.css` — Style `.photo-gallery`, `.photo-gallery-main`, `.photo-gallery-caption`, `.photo-gallery-thumbs`, `.photo-thumb`, and `.lightbox-dialog`
  - `tests/portfolio.test.mjs`, `tests/photoSlot.test.mjs`, `tests/journeyPage.test.mjs`, `tests/styles.test.mjs` — Unit tests for data, rendering, interaction, and styles

---

### Task 1: Add Formula Student Spain Photos, Chapter 01 Gallery Data, and Photo Guide

**Files:**
- Create: `public/photos/journey-1-ug.jpg`
- Create: `public/photos/journey-1-ug-pit.jpg`
- Create: `public/photos/journey-1-ug-grid.jpg`
- Create: `public/photos/journey-1-ug-paddock.jpg`
- Modify: `src/data/portfolio.mjs:88-109`, `src/data/portfolio.mjs:723-729`
- Modify: `PHOTO_GUIDE.md:11-23`
- Test: `tests/portfolio.test.mjs`

**Interfaces:**
- Consumes: Existing `JOURNEY_CHAPTERS` and `PHOTO_SLOTS_CATALOG` shape in `src/data/portfolio.mjs`
- Produces:
  - `JOURNEY_CHAPTERS[0].galleryLabel`: `'Participation in Formula Student Spain'`
  - `JOURNEY_CHAPTERS[0].gallery`: Array of 4 slot objects (`{ id, path, alt, caption, theme, recommendedAspect, pageLocation }`) with `gallery[0] === JOURNEY_CHAPTERS[0].photo`
  - `PHOTO_SLOTS_CATALOG`: Includes all 4 Chapter 01 gallery slots (no duplicate IDs)

- [ ] **Step 1: Create a feature branch and copy the 4 uploaded photos into `public/photos/`**

Run:
```bash
git checkout -b feat/formula-student-spain-photos
cp /home/antigravity/upload/2e40996e-223d-4f0f-ad8b-1f2d810786d8/10665069_872809686064295_6829635039275974559_n_872809686064295.jpg public/photos/journey-1-ug.jpg
cp /home/antigravity/upload/2e40996e-223d-4f0f-ad8b-1f2d810786d8/10612955_872809666064297_8051639436487463437_n_872809666064297.jpg public/photos/journey-1-ug-pit.jpg
cp /home/antigravity/upload/2e40996e-223d-4f0f-ad8b-1f2d810786d8/10291218_875513865793877_598962950435610808_n_875513865793877.jpg public/photos/journey-1-ug-grid.jpg
cp /home/antigravity/upload/2e40996e-223d-4f0f-ad8b-1f2d810786d8/1907834_872811246064139_1347163611637873035_n_872811246064139.jpg public/photos/journey-1-ug-paddock.jpg
ls -lh public/photos/journey-1-ug*.jpg
```
Expected: 4 JPG files listed in `public/photos/` matching original sizes (106–195 KB).

- [ ] **Step 2: Write the failing test in `tests/portfolio.test.mjs`**

Add a test inside `describe('portfolio data fidelity', ...)`:
```js
it('includes Formula Student Spain gallery with 4 photos under UG Automobile Engineering and registers all in PHOTO_SLOTS_CATALOG', () => {
  const ug = JOURNEY_CHAPTERS.find((c) => c.id === 'ug-automobile');
  assert.ok(ug);
  assert.equal(ug.galleryLabel, 'Participation in Formula Student Spain');
  assert.equal(ug.gallery?.length, 4);
  assert.equal(ug.gallery[0].id, ug.photo.id);
  assert.deepEqual(
    ug.gallery.map((s) => s.path),
    [
      'photos/journey-1-ug.jpg',
      'photos/journey-1-ug-pit.jpg',
      'photos/journey-1-ug-grid.jpg',
      'photos/journey-1-ug-paddock.jpg',
    ],
  );
  assert.match(ug.summary, /Formula Student Spain/);
  const catalogIds = new Set(PHOTO_SLOTS_CATALOG.map((s) => s.id));
  for (const slot of ug.gallery) {
    assert.ok(catalogIds.has(slot.id), `Missing ${slot.id} in PHOTO_SLOTS_CATALOG`);
  }
});
```

- [ ] **Step 3: Run test to verify it fails**

Run: `node --test tests/portfolio.test.mjs`
Expected: FAIL (`ug.galleryLabel` is `undefined`).

- [ ] **Step 4: Update `src/data/portfolio.mjs` and `PHOTO_GUIDE.md`**

In `src/data/portfolio.mjs`:
- Update `JOURNEY_CHAPTERS[0]` (`ug-automobile`):
  - Mention participation in **Formula Student Spain** with Team MCET Renn in `summary`, and add `'Formula Student Spain'` to `skillsUnlocked`.
  - Set `galleryLabel: 'Participation in Formula Student Spain'`.
  - Define the 4 photo slots in `gallery` (`journey-1-ug`, `journey-1-ug-pit`, `journey-1-ug-grid`, `journey-1-ug-paddock`), all with `theme: 'engineering'` and `recommendedAspect: 'landscape'`, and set `photo: gallery[0]` (or define `ugGallery` constant referenced by both `photo` and `gallery`).
- Update `PHOTO_SLOTS_CATALOG` to flatten `(chapter.gallery?.length ? chapter.gallery : [chapter.photo])` for `JOURNEY_CHAPTERS`, keeping unique IDs.
- Update `PHOTO_GUIDE.md` table to include `journey-1-ug-pit.jpg`, `journey-1-ug-grid.jpg`, and `journey-1-ug-paddock.jpg` under Chapter 1 (Formula Student Spain).

- [ ] **Step 5: Run tests to verify they pass**

Run: `node --test tests/portfolio.test.mjs`
Expected: All tests in `tests/portfolio.test.mjs` PASS (including unique ID and `photos/[a-z0-9-]+.jpg` regex checks).

- [ ] **Step 6: Commit**

```bash
git add docs/superpowers/specs/2026-12-29-formula-student-spain-gallery-design.md docs/superpowers/plans/2026-12-29-formula-student-spain-gallery.md public/photos/journey-1-ug*.jpg src/data/portfolio.mjs PHOTO_GUIDE.md tests/portfolio.test.mjs
git commit -m "feat: add Formula Student Spain photos and Chapter 01 gallery data"
```

---

### Task 2: Implement Multi-Photo Gallery, Thumbnail Switcher, and Lightbox Dialog

**Files:**
- Modify: `src/components/icons.mjs`
- Modify: `src/components/photoSlot.mjs`
- Modify: `src/pages/journey.mjs`
- Modify: `src/app.mjs`
- Test: `tests/photoSlot.test.mjs`
- Test: `tests/journeyPage.test.mjs`

**Interfaces:**
- Consumes:
  - `JOURNEY_CHAPTERS[i].gallery` and `JOURNEY_CHAPTERS[i].galleryLabel` from Task 1
  - `resolveAssetUrl` from `src/lib/assets.mjs`, `escapeHtml` from `src/lib/html.mjs`
- Produces:
  - `ICONS.chevronLeft(size)`, `ICONS.chevronRight(size)`, `ICONS.expand(size)` in `src/components/icons.mjs`
  - `resolveGalleryIndex(index, length) -> number` in `src/components/photoSlot.mjs`
  - `renderPhotoGalleryHtml(photos, { chapterId, label, activeIndex = 0, baseUrl } = {}) -> string` in `src/components/photoSlot.mjs`
  - `renderJourneyPageHtml({ baseUrl, useHash, basePath, selectedPhotoByChapter = {} } = {}) -> string` in `src/pages/journey.mjs`
  - `bindJourneyPageEvents(root, { getState, setState, rerender, baseUrl } = {})` in `src/pages/journey.mjs`
  - `createAppState()` includes `journey: { selectedPhotoByChapter: {} }` in `src/app.mjs`

- [ ] **Step 1: Write failing unit tests in `tests/photoSlot.test.mjs` and `tests/journeyPage.test.mjs`**

In `tests/photoSlot.test.mjs`, add tests for `resolveGalleryIndex` and `renderPhotoGalleryHtml`:
```js
it('normalizes out-of-range, negative, and non-numeric gallery indices safely', () => {
  assert.equal(resolveGalleryIndex(0, 4), 0);
  assert.equal(resolveGalleryIndex(4, 4), 0);
  assert.equal(resolveGalleryIndex(-1, 4), 3);
  assert.equal(resolveGalleryIndex(undefined, 4), 0);
  assert.equal(resolveGalleryIndex(Number.NaN, 4), 0);
  assert.equal(resolveGalleryIndex(2, 0), 0);
});

it('renders a featured photo, gallery label, and clickable thumbnail buttons respecting baseUrl', () => {
  const photos = JOURNEY_CHAPTERS[0].gallery;
  const html = renderPhotoGalleryHtml(photos, {
    chapterId: 'ug-automobile',
    label: 'Participation in Formula Student Spain',
    activeIndex: 1,
    baseUrl: '/aravinthan-portfolio/',
  });
  assert.match(html, /Participation in Formula Student Spain/);
  assert.match(html, /src="\/aravinthan-portfolio\/photos\/journey-1-ug-pit\.jpg"/);
  assert.equal((html.match(/data-gallery-thumb="/g) ?? []).length, 4);
  assert.match(html, /data-gallery-thumb="1"[^>]*aria-pressed="true"/);
  assert.match(html, /data-gallery-open="ug-automobile"/);
  assert.match(html, /2 \/ 4/);
});
```

In `tests/journeyPage.test.mjs`, add tests covering:
- Chapter 01 renders the gallery with label `Participation in Formula Student Spain`, 4 thumbnail buttons, active selection when `selectedPhotoByChapter: { 'ug-automobile': 2 }` is passed, and `<dialog data-lightbox-dialog` markup.
- Chapters 02–07 do NOT render `data-gallery-thumb` (still 4 total thumbnail buttons across the entire Journey page).
- `bindJourneyPageEvents` updates `selectedPhotoByChapter` and calls `rerender` with the clicked thumbnail selector (`[data-gallery-chapter="ug-automobile"][data-gallery-thumb="2"]`), and lightbox prev/next wraps around from `0 -> 3` and `3 -> 0` using `resolveGalleryIndex`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `node --test tests/photoSlot.test.mjs tests/journeyPage.test.mjs`
Expected: FAIL (`resolveGalleryIndex` / `renderPhotoGalleryHtml` not exported).

- [ ] **Step 3: Implement icons, `renderPhotoGalleryHtml`, `journey.mjs` integration, and `app.mjs` state wiring**

1. `src/components/icons.mjs`: Add `chevronLeft`, `chevronRight`, and `expand` SVG icons.
2. `src/components/photoSlot.mjs`:
   - Export `resolveGalleryIndex(index, length)`: returns `0` if `length <= 0` or `!Number.isFinite(Number(index))`; otherwise `((Math.trunc(Number(index)) % length) + length) % length`.
   - Export `renderPhotoGalleryHtml(photos, { chapterId = '', label = '', activeIndex = 0, baseUrl } = {})`:
     - Resolves active photo via `resolveGalleryIndex(activeIndex, photos.length)`.
     - Renders `.photo-gallery` wrapper with:
       - Clickable featured photo button (`type="button"`, `class="photo-gallery-trigger"`, `data-gallery-open="${chapterId}"`, `data-gallery-index="${safeIndex}"`, `aria-label="Open full-size photo: ${active.caption}"`) wrapping `renderPhotoSlotHtml(active, { baseUrl })` and an expand badge (`${safeIndex + 1} / ${photos.length}`).
       - Caption bar showing `label` (when provided) and `active.caption`.
       - Thumbnail strip (`role="group"`, `aria-label="${label || 'Photo gallery'}"`) with one `<button type="button" class="photo-thumb">` per photo carrying `data-gallery-chapter="${chapterId}"`, `data-gallery-thumb="${idx}"`, `aria-pressed="${idx === safeIndex ? 'true' : 'false'}"`, and an `<img>` resolved via `resolveAssetUrl(photo.path, baseUrl)` (also wrapped in `data-photo-slot="${photo.id}"` or fallback-guarded via `attachPhotoSlotFallbacks`).
3. `src/pages/journey.mjs`:
   - Update `renderJourneyPageHtml({ baseUrl, useHash = false, basePath = '/', selectedPhotoByChapter = {} } = {})`:
     - For chapters with `chapter.gallery?.length > 1`, render `renderPhotoGalleryHtml(chapter.gallery, { chapterId: chapter.id, label: chapter.galleryLabel, activeIndex: selectedPhotoByChapter[chapter.id] ?? 0, baseUrl })`; otherwise render `renderPhotoSlotHtml(chapter.photo, { baseUrl })`.
     - Append a single `<dialog class="lightbox-dialog" data-lightbox-dialog aria-label="Photo viewer">` at the end of the page markup containing close button (`data-lightbox-close`), image (`data-lightbox-img`), caption (`data-lightbox-caption`), counter (`data-lightbox-counter`), and prev/next buttons (`data-lightbox-prev`, `data-lightbox-next`).
   - Update `bindJourneyPageEvents(root, { getState, setState, rerender, baseUrl = '/' } = {})`:
     - Preserve existing `[data-jump-target]` smooth scroll behavior.
     - Bind `[data-gallery-thumb]` clicks: update `selectedPhotoByChapter[chapterId] = index` via `setState` and call `rerender(\`[data-gallery-chapter="${chapterId}"][data-gallery-thumb="${index}"]\`)`.
     - Bind `[data-gallery-open]` clicks to populate and open the `<dialog>` via `showModal()` (with graceful fallback to setting `open` attribute in non-browser/test environments), support `[data-lightbox-prev]`, `[data-lightbox-next]`, `[data-lightbox-close]`, `ArrowLeft`/`ArrowRight` key navigation while open, and backdrop click (`event.target === dialog`) to close.
4. `src/app.mjs`:
   - Add `journey: { selectedPhotoByChapter: {} }` to `createAppState()`.
   - Pass `selectedPhotoByChapter: state.journey.selectedPhotoByChapter` to `renderJourneyPageHtml`.
   - Pass `{ getState: () => state.journey, setState: (next) => { state.journey = next; }, rerender: (sel) => render(false, sel), baseUrl: basePath }` to `bindJourneyPageEvents`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test tests/photoSlot.test.mjs tests/journeyPage.test.mjs tests/app.test.mjs`
Expected: All tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/icons.mjs src/components/photoSlot.mjs src/pages/journey.mjs src/app.mjs tests/photoSlot.test.mjs tests/journeyPage.test.mjs
git commit -m "feat: add reusable multi-photo gallery and lightbox dialog for Journey chapters"
```

---

### Task 3: Add Gallery & Lightbox Styles and Verify Full Build + Tests

**Files:**
- Modify: `styles.css`
- Test: `tests/styles.test.mjs`

**Interfaces:**
- Consumes: CSS classes emitted by Task 2 (`.photo-gallery`, `.photo-gallery-trigger`, `.photo-gallery-badge`, `.photo-gallery-meta`, `.photo-gallery-label`, `.photo-gallery-caption`, `.photo-gallery-thumbs`, `.photo-thumb`, `.lightbox-dialog`, `.lightbox-body`, `.lightbox-img`, `.lightbox-controls`)
- Produces: Responsive desktop & mobile styling + accessible focus/active states + native `<dialog>::backdrop` styling

- [ ] **Step 1: Write failing CSS assertions in `tests/styles.test.mjs`**

Add a test checking that `styles.css` defines `.photo-gallery`, `.photo-thumb[aria-pressed='true']`, `.lightbox-dialog`, and `.lightbox-dialog::backdrop` so styling stays locked in.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/styles.test.mjs`
Expected: FAIL (gallery/lightbox classes missing in `styles.css`).

- [ ] **Step 3: Add gallery and lightbox styles to `styles.css`**

Style inside the `/* PhotoSlot */` section of `styles.css`:
- `.photo-gallery`: vertical flex stack (`gap: 0.65rem`).
- `.photo-gallery-trigger`: full-width reset button (`position: relative; display: block; width: 100%; padding: 0; border: 0; background: transparent; cursor: zoom-in; border-radius: var(--radius-md);`), visible `:focus-visible` ring (`2px solid var(--teal)`), subtle hover scale on `.photo-slot-img`.
- `.photo-gallery-badge`: dark translucent pill (`rgba(15, 23, 42, 0.82)`, `#ffffff` text for high contrast) pinned bottom-right inside trigger showing expand icon + `1 / 4`.
- `.photo-gallery-meta`: clean caption footer under featured photo with `.photo-gallery-label` (teal uppercase mono kicker: *Participation in Formula Student Spain*) and `.photo-gallery-caption` (`var(--ink-muted)`).
- `.photo-gallery-thumbs`: 4-column CSS grid (`grid-template-columns: repeat(4, 1fr); gap: 0.5rem;`).
- `.photo-thumb`: 4:3 thumbnail button with rounded corners, `border: 2px solid var(--border)`, `overflow: hidden`, `padding: 0`, `cursor: pointer`, dimmed slightly when inactive (`opacity: 0.78`), crisp `border-color: var(--teal)` + `opacity: 1` + subtle ring when `[aria-pressed='true']`.
- `.lightbox-dialog`: centered native `<dialog>` (`max-width: min(92vw, 960px); width: 100%; border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 1rem; background: var(--surface); color: var(--ink); box-shadow: var(--shadow-lg); margin: auto;`), `.lightbox-dialog::backdrop` (`background: rgba(15, 23, 42, 0.78); backdrop-filter: blur(4px);`), image with `max-height: 72vh; width: 100%; object-fit: contain; border-radius: var(--radius-md); background: #0f172a;`, header/footer controls with high-contrast buttons.

- [ ] **Step 4: Run full test suite and both production builds**

Run:
```bash
npm test
npm run build
ls -lh dist/photos/journey-1-ug*.jpg
VITE_BASE_PATH=/aravinthan-portfolio/ npm run build
grep -o 'journey-1-ug-pit\.jpg' dist/standalone-preview.html | head -n 1
npm run build
```
Expected:
- `npm test`: 0 failures (all existing + new tests pass).
- `dist/photos/` contains all 4 `journey-1-ug*.jpg` files.
- Subpath build succeeds and `dist/standalone-preview.html` contains the gallery code/data.
- Final `npm run build` restores root (`/`) `dist/`.

- [ ] **Step 5: Commit**

```bash
git add styles.css tests/styles.test.mjs
git commit -m "style: add multi-photo gallery and lightbox dialog styles"
```

---

### Delivery Step (Post-Verification)

Push the feature branch `feat/formula-student-spain-photos` to `origin` and open a Pull Request against `main` via `gh pr create` (falling back to REST API if GraphQL writes return 403), then return the PR URL to the user.
