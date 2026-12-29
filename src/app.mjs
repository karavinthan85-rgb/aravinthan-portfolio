import { PHOTO_SLOTS_CATALOG } from './data/portfolio.mjs';
import { createDefaultEnquiryState } from './lib/enquiry.mjs';
import { renderLayoutHtml, formatRouteHref, toggleMobileMenuState } from './components/layout.mjs';
import { attachPhotoSlotFallbacks } from './components/photoSlot.mjs';
import { manageScroll } from './components/scrollManager.mjs';
import { renderHomePageHtml } from './pages/home.mjs';
import { renderJourneyPageHtml, bindJourneyPageEvents } from './pages/journey.mjs';
import { renderAchievementsPageHtml, bindAchievementsPageEvents } from './pages/achievements.mjs';
import { renderProjectsPageHtml, bindProjectsPageEvents } from './pages/projects.mjs';
import { renderClassesPageHtml, bindClassesPageEvents } from './pages/classes.mjs';

const VALID_ROUTES = new Set(['/', '/journey', '/achievements', '/projects', '/classes']);

const PAGE_TITLES = {
  '/': 'Aravinthan K — Robotics Trainer, STEM Mentor & EdTech Innovator',
  '/journey': 'My Learning Journey (2015–2027+) — Aravinthan K',
  '/achievements': 'Wins, Competitions & Events — Aravinthan K',
  '/projects': 'Projects, Courses & Ventures — Aravinthan K',
  '/classes': 'Classes & Project Mentoring Enquiry — Aravinthan K',
};

const SLOTS_BY_ID = new Map(PHOTO_SLOTS_CATALOG.map((slot) => [slot.id, slot]));

export function createAppState() {
  return {
    menuOpen: false,
    journey: { selectedPhotoByChapter: {} },
    achievements: { season: 'ALL', category: 'ALL' },
    projects: { activeTab: 'all' },
    classes: {
      formState: createDefaultEnquiryState(),
      errors: {},
      copied: false,
    },
  };
}

export function resolveRoute(rawPath) {
  const cleaned = String(rawPath ?? '/').replace(/\/+$/, '') || '/';
  return VALID_ROUTES.has(cleaned) ? cleaned : '/';
}

export function parseRouteFromLocation(pathname, hash, basePath = '/', useHash = false) {
  if (useHash) {
    const stripped = String(hash ?? '').replace(/^#/, '');
    if (!stripped) {
      return { route: '/', hash: '' };
    }
    const [routePart, anchorPart = ''] = stripped.split('#');
    return { route: resolveRoute(routePart), hash: anchorPart };
  }

  const normalizedBase = basePath === '/' ? '' : basePath.replace(/\/+$/, '');
  let relativePath = String(pathname ?? '/');
  if (normalizedBase && relativePath.startsWith(normalizedBase)) {
    relativePath = relativePath.slice(normalizedBase.length) || '/';
  }
  const anchor = String(hash ?? '').replace(/^#/, '');
  return { route: resolveRoute(relativePath), hash: anchor };
}

export function normalizeLocationForUnknownRoute({
  pathname,
  hash,
  basePath = '/',
  useHash = false,
  replaceUrl,
}) {
  if (useHash) {
    const stripped = String(hash ?? '').replace(/^#/, '');
    if (!stripped) return false;
    const [routePart] = stripped.split('#');
    const cleaned = String(routePart ?? '/').replace(/\/+$/, '') || '/';
    if (!VALID_ROUTES.has(cleaned)) {
      replaceUrl('#/');
      return true;
    }
    return false;
  }

  const normalizedBase = basePath === '/' ? '' : basePath.replace(/\/+$/, '');
  let relativePath = String(pathname ?? '/');
  if (normalizedBase && relativePath.startsWith(normalizedBase)) {
    relativePath = relativePath.slice(normalizedBase.length) || '/';
  }
  const cleaned = relativePath.replace(/\/+$/, '') || '/';
  if (!VALID_ROUTES.has(cleaned)) {
    replaceUrl(formatRouteHref('/', { useHash: false, basePath }));
    return true;
  }
  return false;
}

export function restoreFocus(root, selector) {
  if (!root || !selector || typeof root.querySelector !== 'function') return false;
  const target = root.querySelector(selector);
  if (target && typeof target.focus === 'function') {
    target.focus();
    return true;
  }
  return false;
}

export function renderAppAtRoute({
  route = '/',
  state = createAppState(),
  basePath = '/',
  useHash = false,
} = {}) {
  const resolved = resolveRoute(route);
  const renderOpts = { baseUrl: basePath, useHash, basePath };
  let bodyHtml = '';

  switch (resolved) {
    case '/journey':
      bodyHtml = renderJourneyPageHtml({
        ...renderOpts,
        selectedPhotoByChapter: state.journey?.selectedPhotoByChapter ?? {},
      });
      break;
    case '/achievements':
      bodyHtml = renderAchievementsPageHtml({
        ...renderOpts,
        season: state.achievements.season,
        category: state.achievements.category,
      });
      break;
    case '/projects':
      bodyHtml = renderProjectsPageHtml({
        ...renderOpts,
        activeTab: state.projects.activeTab,
      });
      break;
    case '/classes':
      bodyHtml = renderClassesPageHtml(state.classes);
      break;
    case '/':
    default:
      bodyHtml = renderHomePageHtml(renderOpts);
      break;
  }

  return renderLayoutHtml({
    currentPath: resolved,
    bodyHtml,
    menuOpen: state.menuOpen,
    useHash,
    basePath,
  });
}

export function mountApp(root, options = {}) {
  if (!root) return null;

  const isFileOrStandalone =
    options.useHash ??
    (typeof window !== 'undefined' &&
      (window.location.protocol === 'file:' ||
        window.location.protocol === 'about:' ||
        window.__APP_USE_HASH__ === true));

  const basePath =
    options.basePath ??
    (typeof window !== 'undefined' && typeof window.__APP_BASE_PATH__ === 'string'
      ? window.__APP_BASE_PATH__
      : '/');

  const state = createAppState();

  const getCurrentLocation = () =>
    parseRouteFromLocation(window.location.pathname, window.location.hash, basePath, isFileOrStandalone);

  const render = (scrollAfter = false, focusSelector = null) => {
    normalizeLocationForUnknownRoute({
      pathname: window.location.pathname,
      hash: window.location.hash,
      basePath,
      useHash: isFileOrStandalone,
      replaceUrl: (nextUrl) => {
        if (isFileOrStandalone) {
          window.history.replaceState({}, '', nextUrl);
        } else {
          window.history.replaceState({}, '', nextUrl);
        }
      },
    });

    const { route, hash } = getCurrentLocation();
    document.title = PAGE_TITLES[route] ?? PAGE_TITLES['/'];

    root.innerHTML = renderAppAtRoute({
      route,
      state,
      basePath,
      useHash: isFileOrStandalone,
    });

    attachPhotoSlotFallbacks(root, SLOTS_BY_ID);

    const toggleBtn = root.querySelector('[data-menu-toggle]');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        state.menuOpen = toggleMobileMenuState(state.menuOpen);
        render(false, '[data-menu-toggle]');
      });
    }

    root.querySelectorAll('a[data-route]').forEach((link) => {
      link.addEventListener('click', (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        const target = link.getAttribute('data-route') || '/';
        state.menuOpen = false;
        navigate(target);
      });
    });

    if (route === '/journey') {
      bindJourneyPageEvents(root, {
        getState: () => state.journey,
        setState: (next) => {
          state.journey = next;
        },
        rerender: (sel) => render(false, sel),
        baseUrl: basePath,
      });
    } else if (route === '/achievements') {
      bindAchievementsPageEvents(root, {
        getState: () => state.achievements,
        setState: (next) => {
          state.achievements = next;
        },
        rerender: (sel) => render(false, sel),
      });
    } else if (route === '/projects') {
      bindProjectsPageEvents(root, {
        setState: (next) => {
          state.projects = next;
        },
        rerender: (sel) => render(false, sel),
      });
    } else if (route === '/classes') {
      bindClassesPageEvents(root, {
        getState: () => state.classes,
        setState: (next) => {
          state.classes = next;
        },
        rerender: (sel) => render(false, sel),
      });
    }

    if (focusSelector) {
      restoreFocus(root, focusSelector);
    }

    if (scrollAfter) {
      requestAnimationFrame(() => manageScroll({ hash }));
    }
  };

  const navigate = (target) => {
    const href = formatRouteHref(target, { useHash: isFileOrStandalone, basePath });
    if (isFileOrStandalone) {
      window.location.hash = href;
      render(true);
    } else {
      window.history.pushState({}, '', href);
      render(true);
    }
  };

  window.addEventListener('popstate', () => {
    state.menuOpen = false;
    render(true);
  });

  if (isFileOrStandalone) {
    window.addEventListener('hashchange', () => {
      state.menuOpen = false;
      render(true);
    });
  }

  render(true);
  return { navigate, render };
}
