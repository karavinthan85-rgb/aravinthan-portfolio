# Aravinthan K — Robotics Trainer & STEM Mentor Portfolio

A multi-page, zero-backend portfolio web application showcasing Aravinthan K's 2015–2027+ learning journey as a Robotics & STEM Trainer, student competition wins (WRO, H2GP, IIT Bombay, World Robotics Championship), engineering builds, custom Fusion 360 & VR courses, entrepreneurial initiatives, and a direct WhatsApp & Email enquiry builder for students and parents.

## Pages
- **Home (`/`)** — Impact snapshot, audience hub shortcuts, and international recognition spotlight
- **My Journey (`/journey`)** — 7-stage career progression (2015 B.E. Automobile Engg → FIAT Sales → Riverside 3D Printing Trainer → SRM Mindbox → Tamil Cinema Assistant Director → SRM Robotics & Innovation Lead → 2027 MBA & Maker Academy) + Skill Matrix
- **Wins & Events (`/achievements`)** — Season & category-filtered competition wins, flagship events (`Robolution 2024`, `Robofusion 2025`, `Innovatem 2026`), and 6-step coaching methodology
- **Projects (`/projects`)** — Filterable engineering builds, custom courses, and entrepreneurial ventures
- **Classes & Mentoring (`/classes`)** — Grades 4–12 learning tracks + interactive WhatsApp & Email enquiry builder

## Quick Start

Requires Node.js 20+ (zero external npm packages needed).

```bash
# Run automated tests (38 tests)
npm test

# Build production static site to dist/
npm run build

# Preview locally at http://127.0.0.1:4173
npm run preview
```

## Updating Content & Swapping Photos
- **Edit text, milestones, wins, or projects:** Update `src/data/portfolio.mjs`.
- **Add or swap your photos:** Drop `.jpg` files into `public/photos/` using the filenames listed in [`PHOTO_GUIDE.md`](./PHOTO_GUIDE.md), then re-run `npm run build`. Any slot without a photo automatically displays tailored editorial artwork.

## Deploying
- **Vercel / Netlify (Root Path `/`):** Run `npm run build` and publish `dist/` (`vercel.json` and `public/_redirects` are included for clean SPA routes).
- **GitHub Pages (Project Subpath):** Build with your repository name as the base path:
  ```bash
  VITE_BASE_PATH=/aravinthan-portfolio/ npm run build
  ```
- **Offline Single-File Preview:** `npm run build` also outputs `dist/standalone-preview.html`, which works standalone in any browser.
