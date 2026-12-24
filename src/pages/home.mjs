import {
  PROFILE,
  IMPACT_STATS,
  AUDIENCE_PATHS,
  COMPETITION_WINS,
} from '../data/portfolio.mjs';
import { escapeHtml } from '../lib/html.mjs';
import { ICONS } from '../components/icons.mjs';
import { renderPhotoSlotHtml } from '../components/photoSlot.mjs';
import { formatRouteHref } from '../components/layout.mjs';

export function renderHomePageHtml({ baseUrl, useHash = false, basePath = '/' } = {}) {
  const routingOpts = { useHash, basePath };
  const featuredWins = COMPETITION_WINS.filter((win) => win.highlight);

  return `
    <section class="hero-section bg-blueprint-grid">
      <div class="container hero-grid">
        <div>
          <span class="eyebrow">${ICONS.bot(15)} ${escapeHtml(PROFILE.roleSubtitle)}</span>
          <h1 class="hero-title">${escapeHtml(PROFILE.headline)}</h1>
          <p class="lead">${escapeHtml(PROFILE.summary)}</p>

          <div class="hero-cta-row">
            <a
              href="${escapeHtml(formatRouteHref('/classes#enquiry', routingOpts))}"
              data-route="/classes#enquiry"
              class="btn btn-primary"
            >
              Enquire for Classes &amp; Mentoring ${ICONS.arrowRight(17)}
            </a>
            <a
              href="${escapeHtml(formatRouteHref('/journey', routingOpts))}"
              data-route="/journey"
              class="btn btn-secondary"
            >
              Explore My Journey
            </a>
          </div>

          <div class="hero-meta-row">
            <span class="hero-meta-item">${ICONS.mapPin(16)} ${escapeHtml(PROFILE.location)}</span>
            <span class="hero-meta-item">${ICONS.graduation(16)} SRM Public School · MBA (Analytics &amp; AI, 2027)</span>
          </div>
        </div>

        <div style="max-width:360px;width:100%;margin:0 auto;">
          ${renderPhotoSlotHtml(PROFILE.portrait, { baseUrl, priority: true })}
        </div>
      </div>
    </section>

    <section class="section-tight" aria-label="Impact highlights">
      <div class="container">
        <div class="impact-grid">
          ${IMPACT_STATS.map(
            (stat) => `
              <div class="stat-card">
                <div class="stat-value">${escapeHtml(stat.value)}</div>
                <div class="stat-label">${escapeHtml(stat.label)}</div>
                <p class="stat-detail">${escapeHtml(stat.detail)}</p>
              </div>
            `,
          ).join('')}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <span class="eyebrow eyebrow-amber">${ICONS.compass(15)} Direct Access Hub</span>
        <h2 class="section-title" style="margin-top:0.75rem;">Where Would You Like to Start?</h2>
        <p style="color:var(--ink-muted);margin-top:0.4rem;max-width:60ch;">
          Whether you’re visiting for the first time or returning to check a specific section, jump straight to what you need.
        </p>

        <div class="audience-grid">
          ${AUDIENCE_PATHS.map(
            (card) => `
              <a
                href="${escapeHtml(formatRouteHref(card.to, routingOpts))}"
                data-route="${escapeHtml(card.to)}"
                data-testid="audience-card"
                class="card card-interactive audience-card accent-${escapeHtml(card.accent)}"
              >
                <div>
                  <div class="audience-tag">${escapeHtml(card.audienceTag)}</div>
                  <h3 style="font-size:1.35rem;margin-top:0.45rem;">${escapeHtml(card.title)}</h3>
                  <p style="color:var(--ink-muted);margin-top:0.55rem;font-size:0.95rem;">
                    ${escapeHtml(card.description)}
                  </p>
                </div>
                <span class="audience-link-hint">
                  Open ${escapeHtml(card.title)} ${ICONS.arrowRight(16)}
                </span>
              </a>
            `,
          ).join('')}
        </div>
      </div>
    </section>

    <section class="section section-warm">
      <div class="container">
        <div style="display:flex;flex-wrap:wrap;align-items:end;justify-content:space-between;gap:1rem;">
          <div>
            <span class="eyebrow">${ICONS.trophy(15)} Student Outcomes Spotlight</span>
            <h2 class="section-title" style="margin-top:0.7rem;">National &amp; International Recognition</h2>
          </div>
          <a
            href="${escapeHtml(formatRouteHref('/achievements', routingOpts))}"
            data-route="/achievements"
            class="btn btn-secondary btn-sm"
          >
            View All Wins &amp; Events ${ICONS.arrowRight(15)}
          </a>
        </div>

        <div class="grid-2" style="margin-top:1.5rem;">
          ${featuredWins
            .slice(0, 4)
            .map(
              (win) => `
                <article class="card">
                  <span class="badge badge-amber mono">${escapeHtml(win.season)}</span>
                  <h3 style="font-size:1.15rem;margin-top:0.75rem;">${escapeHtml(win.event)}</h3>
                  <p style="font-weight:700;color:var(--teal-dark);margin-top:0.45rem;">${escapeHtml(win.award)}</p>
                  ${win.location ? `<p style="font-size:0.86rem;color:var(--ink-subtle);margin-top:0.25rem;">${escapeHtml(win.location)}</p>` : ''}
                </article>
              `,
            )
            .join('')}
        </div>

        <div class="callout-band" style="margin-top:2.25rem;">
          <div>
            <h3 style="font-size:1.45rem;">Looking for Robotics Classes or Project Mentoring?</h3>
            <p style="margin-top:0.4rem;max-width:54ch;">
              Students and parents (Grades 4–12) can explore tracks and send a pre-filled enquiry directly on WhatsApp or Email.
            </p>
          </div>
          <a
            href="${escapeHtml(formatRouteHref('/classes#enquiry', routingOpts))}"
            data-route="/classes#enquiry"
            class="btn btn-amber"
          >
            Start an Enquiry ${ICONS.arrowRight(17)}
          </a>
        </div>
      </div>
    </section>
  `.trim();
}
