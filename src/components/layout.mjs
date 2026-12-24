import { PROFILE } from '../data/portfolio.mjs';
import { escapeHtml } from '../lib/html.mjs';
import { ICONS } from './icons.mjs';

export const NAV_ITEMS = [
  { label: 'Home', path: '/' },
  { label: 'Journey', path: '/journey' },
  { label: 'Wins & Events', path: '/achievements' },
  { label: 'Projects', path: '/projects' },
  { label: 'Classes & Mentoring', path: '/classes' },
];

export function toggleMobileMenuState(isOpen) {
  return !isOpen;
}

export function formatRouteHref(path, { useHash = false, basePath = '/' } = {}) {
  const [routePart, hashPart] = String(path).split('#');
  const normalizedRoute = routePart.startsWith('/') ? routePart : `/${routePart}`;

  if (useHash) {
    return hashPart ? `#${normalizedRoute}#${hashPart}` : `#${normalizedRoute}`;
  }

  const normalizedBase = basePath === '/' ? '' : basePath.replace(/\/+$/, '');
  const combined = normalizedRoute === '/' ? `${normalizedBase || '/'}` : `${normalizedBase}${normalizedRoute}`;
  return hashPart ? `${combined}#${hashPart}` : combined;
}

function renderNavLinks(currentPath, routingOpts) {
  return NAV_ITEMS.map((item) => {
    const isActive = currentPath === item.path;
    const href = formatRouteHref(item.path, routingOpts);
    return `<a href="${escapeHtml(href)}" data-route="${escapeHtml(item.path)}" class="nav-link${isActive ? ' active' : ''}"${isActive ? ' aria-current="page"' : ''}>${escapeHtml(item.label)}</a>`;
  }).join('');
}

export function renderLayoutHtml({
  currentPath = '/',
  bodyHtml = '',
  menuOpen = false,
  useHash = false,
  basePath = '/',
} = {}) {
  const routingOpts = { useHash, basePath };
  const homeHref = formatRouteHref('/', routingOpts);
  const enquireHref = formatRouteHref('/classes#enquiry', routingOpts);
  const navLinksHtml = renderNavLinks(currentPath, routingOpts);

  return `
    <div class="app-shell">
      <header class="site-header">
        <div class="container header-inner">
          <a href="${escapeHtml(homeHref)}" data-route="/" class="brand-link">
            <span class="brand-mark" aria-hidden="true">${escapeHtml(PROFILE.initials)}</span>
            <span class="brand-text">
              <span class="brand-name">${escapeHtml(PROFILE.name)}</span>
              <span class="brand-sub">Robotics &amp; STEM Mentor</span>
            </span>
          </a>

          <nav class="primary-nav" aria-label="Primary">
            ${navLinksHtml}
          </nav>

          <div class="header-actions">
            <a href="${escapeHtml(enquireHref)}" data-route="/classes#enquiry" class="btn btn-primary btn-sm">Enquire</a>
            <button
              type="button"
              class="mobile-toggle"
              data-menu-toggle
              aria-expanded="${menuOpen ? 'true' : 'false'}"
              aria-label="${menuOpen ? 'Close menu' : 'Open menu'}"
            >
              ${menuOpen ? ICONS.close(20) : ICONS.menu(20)}
            </button>
          </div>
        </div>

        <div class="mobile-drawer" data-mobile-drawer${menuOpen ? '' : ' hidden'}>
          <nav class="mobile-nav" aria-label="Mobile">
            ${navLinksHtml}
          </nav>
        </div>
      </header>

      <main class="app-main" id="main-content">
        ${bodyHtml}
      </main>

      <footer class="site-footer">
        <div class="container">
          <div class="footer-grid">
            <div>
              <div style="display:flex;align-items:center;gap:0.75rem;margin-bottom:0.75rem;">
                <span class="brand-mark" aria-hidden="true">${escapeHtml(PROFILE.initials)}</span>
                <div>
                  <div class="brand-name">${escapeHtml(PROFILE.name)}</div>
                  <div class="brand-sub">${escapeHtml(PROFILE.roleSubtitle)}</div>
                </div>
              </div>
              <p style="color:var(--ink-muted);max-width:48ch;font-size:0.93rem;">
                ${escapeHtml(PROFILE.careerFocus)}
              </p>
            </div>

            <div>
              <div class="footer-links" aria-label="Footer navigation">
                ${NAV_ITEMS.map(
                  (item) =>
                    `<a href="${escapeHtml(formatRouteHref(item.path, routingOpts))}" data-route="${escapeHtml(item.path)}">${escapeHtml(item.label)}</a>`,
                ).join('')}
              </div>
              <div class="footer-links" style="margin-top:1rem;">
                <a href="https://wa.me/${escapeHtml(PROFILE.whatsappDigits)}" target="_blank" rel="noopener noreferrer">${ICONS.message(15)} ${escapeHtml(PROFILE.phoneDisplay)}</a>
                <a href="mailto:${escapeHtml(PROFILE.email)}">${ICONS.mail(15)} ${escapeHtml(PROFILE.email)}</a>
                <a href="${escapeHtml(PROFILE.linkedinUrl)}" target="_blank" rel="noopener noreferrer">${ICONS.external(15)} LinkedIn</a>
              </div>
              <p style="margin-top:0.85rem;font-size:0.86rem;color:var(--ink-subtle);display:flex;align-items:center;gap:0.35rem;">
                ${ICONS.mapPin(15)} ${escapeHtml(PROFILE.location)} · Building towards the Innovation &amp; Maker Academy (Grades 4–12)
              </p>
            </div>
          </div>

          <div class="footer-bottom">
            <span>© ${new Date().getFullYear()} ${escapeHtml(PROFILE.name)} — EdTech Innovation &amp; STEM Leadership</span>
            <span>Robotics Classes · Competition Coaching · Project Mentoring</span>
          </div>
        </div>
      </footer>
    </div>
  `.trim();
}
