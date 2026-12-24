import {
  SEASONS,
  COMPETITION_WINS,
  FLAGSHIP_EVENTS,
  COACHING_PIPELINE,
} from '../data/portfolio.mjs';
import { escapeHtml } from '../lib/html.mjs';
import { ICONS } from '../components/icons.mjs';
import { renderPhotoSlotHtml } from '../components/photoSlot.mjs';
import { formatRouteHref } from '../components/layout.mjs';

export function filterAchievements({ season = 'ALL', category = 'ALL' } = {}) {
  const seasonMatch = (item) => season === 'ALL' || item.season === season;
  const wins = category === 'EVENTS' ? [] : COMPETITION_WINS.filter(seasonMatch);
  const events = category === 'COMPETITIONS' ? [] : FLAGSHIP_EVENTS.filter(seasonMatch);
  return { wins, events };
}

export function renderAchievementsPageHtml({
  season = 'ALL',
  category = 'ALL',
  baseUrl,
  useHash = false,
  basePath = '/',
} = {}) {
  const routingOpts = { useHash, basePath };
  const { wins, events } = filterAchievements({ season, category });
  const isEmpty = wins.length === 0 && events.length === 0;

  return `
    <section class="section-tight bg-blueprint-grid" style="border-bottom:1px solid var(--border);">
      <div class="container">
        <span class="eyebrow eyebrow-amber">${ICONS.trophy(15)} 2023–2027 Track Record</span>
        <h1 class="page-title">Student Wins, Competitions &amp; Flagship Events</h1>
        <p class="lead">
          Mentored student teams across 20+ regional, national, and international competitions—from WRO National Champions to H2GP podiums in Australia and Switzerland—while staging annual innovation festivals.
        </p>

        <div style="display:flex;flex-direction:column;gap:0.85rem;margin-top:1.5rem;">
          <div class="filter-bar" role="group" aria-label="Filter by season">
            <button
              type="button"
              class="filter-pill"
              data-season-filter="ALL"
              aria-pressed="${season === 'ALL' ? 'true' : 'false'}"
            >
              All Seasons
            </button>
            ${SEASONS.map(
              (s) => `
                <button
                  type="button"
                  class="filter-pill mono"
                  data-season-filter="${escapeHtml(s)}"
                  aria-pressed="${season === s ? 'true' : 'false'}"
                >
                  ${escapeHtml(s)}
                </button>
              `,
            ).join('')}
          </div>

          <div class="filter-bar" role="group" aria-label="Filter by category">
            <button
              type="button"
              class="filter-pill"
              data-category-filter="ALL"
              aria-pressed="${category === 'ALL' ? 'true' : 'false'}"
            >
              All Highlights
            </button>
            <button
              type="button"
              class="filter-pill"
              data-category-filter="COMPETITIONS"
              aria-pressed="${category === 'COMPETITIONS' ? 'true' : 'false'}"
            >
              Competitions
            </button>
            <button
              type="button"
              class="filter-pill"
              data-category-filter="EVENTS"
              aria-pressed="${category === 'EVENTS' ? 'true' : 'false'}"
            >
              Events Organized
            </button>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        ${
          isEmpty
            ? `
              <div class="empty-state">
                <h2 style="font-size:1.35rem;">No items match this filter</h2>
                <p style="color:var(--ink-muted);margin-top:0.5rem;">
                  No entries recorded for <strong>${escapeHtml(season)}</strong> under this category. Switch seasons or view all highlights.
                </p>
                <button type="button" class="btn btn-primary btn-sm" style="margin-top:1.1rem;" data-reset-achievements>
                  Reset filters
                </button>
              </div>
            `
            : `
              ${
                wins.length > 0
                  ? `
                    <div>
                      <h2 class="section-title">Competition Achievements</h2>
                      <div class="grid-3" style="margin-top:1.35rem;">
                        ${wins
                          .map(
                            (win) => `
                              <article class="card">
                                <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;">
                                  <span class="badge ${win.highlight ? 'badge-amber' : 'badge-teal'} mono">${escapeHtml(win.season)}</span>
                                  ${win.highlight ? `<span class="badge badge-cobalt">Featured</span>` : ''}
                                </div>
                                <h3 style="font-size:1.15rem;margin-top:0.75rem;">${escapeHtml(win.event)}</h3>
                                <p style="font-weight:700;color:var(--teal-dark);margin-top:0.45rem;">${escapeHtml(win.award)}</p>
                                ${win.location ? `<p style="font-size:0.86rem;color:var(--ink-subtle);margin-top:0.25rem;">${escapeHtml(win.location)}</p>` : ''}
                              </article>
                            `,
                          )
                          .join('')}
                      </div>
                    </div>
                  `
                  : ''
              }

              ${
                events.length > 0
                  ? `
                    <div style="${wins.length > 0 ? 'margin-top:3rem;' : ''}">
                      <h2 class="section-title">Flagship Innovation Events Conceptualized &amp; Led</h2>
                      <p style="color:var(--ink-muted);margin-top:0.35rem;max-width:62ch;">
                        Managing trainer teams, technical arenas, and inter-school innovation showcases year after year.
                      </p>
                      <div class="grid-3" style="margin-top:1.35rem;">
                        ${events
                          .map(
                            (ev) => `
                              <article class="card" style="display:flex;flex-direction:column;gap:1rem;">
                                ${renderPhotoSlotHtml(ev.photo, { baseUrl })}
                                <div>
                                  <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;">
                                    <span class="badge badge-amber mono">${escapeHtml(ev.season)}</span>
                                    <span class="mono" style="font-size:0.76rem;color:var(--ink-subtle);">${escapeHtml(ev.year)}</span>
                                  </div>
                                  <h3 style="font-size:1.25rem;margin-top:0.65rem;">${escapeHtml(ev.name)}</h3>
                                  <p style="font-weight:600;color:var(--teal-dark);font-size:0.88rem;margin-top:0.25rem;">${escapeHtml(ev.role)}</p>
                                  <p style="color:var(--ink-muted);font-size:0.92rem;margin-top:0.55rem;">${escapeHtml(ev.summary)}</p>
                                </div>
                              </article>
                            `,
                          )
                          .join('')}
                      </div>
                    </div>
                  `
                  : ''
              }
            `
        }
      </div>
    </section>

    <section class="section section-warm">
      <div class="container">
        <span class="eyebrow">${ICONS.cpu(15)} Competition Methodology</span>
        <h2 class="section-title" style="margin-top:0.75rem;">How Student Teams Prepare</h2>
        <p style="color:var(--ink-muted);margin-top:0.4rem;max-width:62ch;">
          Every mentored team walks through a disciplined six-stage engineering and storytelling loop from blank notebook to competition day.
        </p>

        <div class="pipeline-grid">
          ${COACHING_PIPELINE.map(
            (stage) => `
              <div class="pipeline-step" data-testid="pipeline-step">
                <div class="pipeline-num">STAGE 0${stage.step}</div>
                <h3 style="font-size:1.08rem;margin-top:0.4rem;">${escapeHtml(stage.title)}</h3>
                <p style="color:var(--ink-muted);font-size:0.9rem;margin-top:0.35rem;">${escapeHtml(stage.detail)}</p>
              </div>
            `,
          ).join('')}
        </div>

        <div class="callout-band" style="margin-top:2.25rem;">
          <div>
            <h3 style="font-size:1.38rem;">Preparing a Team for WRO, H2GP, or a School Competition?</h3>
            <p style="margin-top:0.35rem;">Reach out directly to discuss technical mentoring and competition readiness.</p>
          </div>
          <a
            href="${escapeHtml(formatRouteHref('/classes#enquiry', routingOpts))}"
            data-route="/classes#enquiry"
            class="btn btn-amber"
          >
            Enquire for Coaching ${ICONS.arrowRight(16)}
          </a>
        </div>
      </div>
    </section>
  `.trim();
}

export function bindAchievementsPageEvents(root, { getState, setState, rerender }) {
  root.querySelectorAll('[data-season-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const current = getState();
      const val = btn.getAttribute('data-season-filter');
      setState({ ...current, season: val });
      rerender(`[data-season-filter="${CSS.escape(val)}"]`);
    });
  });

  root.querySelectorAll('[data-category-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const current = getState();
      const val = btn.getAttribute('data-category-filter');
      setState({ ...current, category: val });
      rerender(`[data-category-filter="${CSS.escape(val)}"]`);
    });
  });

  const resetBtn = root.querySelector('[data-reset-achievements]');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      setState({ season: 'ALL', category: 'ALL' });
      rerender('[data-season-filter="ALL"]');
    });
  }
}
