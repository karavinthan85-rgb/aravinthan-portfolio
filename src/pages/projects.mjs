import { PORTFOLIO_ITEMS } from '../data/portfolio.mjs';
import { escapeHtml } from '../lib/html.mjs';
import { ICONS } from '../components/icons.mjs';
import { renderPhotoSlotHtml } from '../components/photoSlot.mjs';
import { formatRouteHref } from '../components/layout.mjs';

const CATEGORY_META = {
  build: { label: 'Engineering Build', badgeClass: 'badge-teal' },
  course: { label: 'Course Created', badgeClass: 'badge-cobalt' },
  venture: { label: 'Entrepreneurial Venture', badgeClass: 'badge-amber' },
};

export function filterPortfolioItems(tab = 'all') {
  if (tab === 'all') return PORTFOLIO_ITEMS;
  return PORTFOLIO_ITEMS.filter((item) => item.category === tab);
}

export function renderProjectsPageHtml({
  activeTab = 'all',
  baseUrl,
  useHash = false,
  basePath = '/',
} = {}) {
  const routingOpts = { useHash, basePath };
  const items = filterPortfolioItems(activeTab);
  const buildCount = PORTFOLIO_ITEMS.filter((i) => i.category === 'build').length;
  const courseCount = PORTFOLIO_ITEMS.filter((i) => i.category === 'course').length;
  const ventureCount = PORTFOLIO_ITEMS.filter((i) => i.category === 'venture').length;

  const tabs = [
    { id: 'all', label: `All (${PORTFOLIO_ITEMS.length})` },
    { id: 'build', label: `Engineering & Robotics Builds (${buildCount})` },
    { id: 'course', label: `Courses Built (${courseCount})` },
    { id: 'venture', label: `Entrepreneurial Ventures (${ventureCount})` },
  ];

  return `
    <section class="section-tight bg-blueprint-grid" style="border-bottom:1px solid var(--border);">
      <div class="container">
        <span class="eyebrow">${ICONS.cpu(15)} Builds, Curricula &amp; Ventures</span>
        <h1 class="page-title">Projects, Courses &amp; Innovation Initiatives</h1>
        <p class="lead">
          Hands-on robotics and assistive prototypes, self-authored Fusion 360 and VR Simulation courses, and entrepreneurial concepts bridging sustainability and maker education.
        </p>

        <div class="filter-bar" role="tablist" aria-label="Portfolio categories" style="margin-top:1.5rem;">
          ${tabs
            .map(
              (tab) => `
                <button
                  type="button"
                  role="tab"
                  class="filter-pill"
                  data-project-tab="${escapeHtml(tab.id)}"
                  aria-selected="${activeTab === tab.id ? 'true' : 'false'}"
                >
                  ${escapeHtml(tab.label)}
                </button>
              `,
            )
            .join('')}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="grid-3">
          ${items
            .map((item) => {
              const meta = CATEGORY_META[item.category] ?? CATEGORY_META.build;
              return `
                <article class="card" data-testid="portfolio-card" style="display:flex;flex-direction:column;gap:1rem;">
                  ${renderPhotoSlotHtml(item.photo, { baseUrl })}
                  <div style="display:flex;flex-direction:column;flex:1;justify-content:space-between;gap:0.9rem;">
                    <div>
                      <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;flex-wrap:wrap;">
                        <span class="badge ${meta.badgeClass}">${escapeHtml(meta.label)}</span>
                      </div>
                      <h2 style="font-size:1.22rem;margin-top:0.7rem;">${escapeHtml(item.title)}</h2>
                      <p style="font-weight:600;font-size:0.86rem;color:var(--teal-dark);margin-top:0.25rem;">
                        ${escapeHtml(item.domain)}
                      </p>
                      <p style="color:var(--ink-muted);font-size:0.93rem;margin-top:0.55rem;">
                        ${escapeHtml(item.summary)}
                      </p>
                    </div>
                    <div class="badge-row">
                      ${item.tags.map((tag) => `<span class="badge mono" style="font-size:0.74rem;">${escapeHtml(tag)}</span>`).join('')}
                    </div>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>

        <div class="callout-band" style="margin-top:2.75rem;">
          <div>
            <h3 style="font-size:1.38rem;">Have a Student Project Idea or School Innovation Challenge?</h3>
            <p style="margin-top:0.35rem;">
              From Arduino and computer-vision builds to 3D-printed prototypes, let’s turn curiosity into a working project.
            </p>
          </div>
          <a
            href="${escapeHtml(formatRouteHref('/classes#enquiry', routingOpts))}"
            data-route="/classes#enquiry"
            class="btn btn-amber"
          >
            Enquire About Mentoring ${ICONS.arrowRight(16)}
          </a>
        </div>
      </div>
    </section>
  `.trim();
}

export function bindProjectsPageEvents(root, { setState, rerender }) {
  root.querySelectorAll('[data-project-tab]').forEach((tab) => {
    tab.addEventListener('click', () => {
      const val = tab.getAttribute('data-project-tab');
      setState({ activeTab: val });
      rerender(`[data-project-tab="${CSS.escape(val)}"]`);
    });
  });
}
