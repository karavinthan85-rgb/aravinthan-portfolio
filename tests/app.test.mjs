import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  resolveRoute,
  parseRouteFromLocation,
  renderAppAtRoute,
  createAppState,
  normalizeLocationForUnknownRoute,
  restoreFocus,
} from '../src/app.mjs';

describe('App routing & multi-page integration', () => {
  it('renders all 5 pages inside the shared Layout shell', () => {
    const state = createAppState();

    const home = renderAppAtRoute({ route: '/', state, basePath: '/' });
    assert.equal((home.match(/data-testid="audience-card"/g) ?? []).length, 4);

    const journey = renderAppAtRoute({ route: '/journey', state, basePath: '/' });
    assert.match(journey, /FIAT Car Sales/);
    assert.match(journey, /Assistant Director/);

    const wins = renderAppAtRoute({ route: '/achievements', state, basePath: '/' });
    assert.match(wins, /Innovatem 2026/);

    const projects = renderAppAtRoute({ route: '/projects', state, basePath: '/' });
    assert.match(projects, /River Cleaning Robot/);

    const classes = renderAppAtRoute({ route: '/classes', state, basePath: '/' });
    assert.match(classes, /Send on WhatsApp/);
  });

  it('redirects unknown paths cleanly to Home', () => {
    assert.equal(resolveRoute('/unknown-route'), '/');
    assert.equal(resolveRoute('/about'), '/');
    const html = renderAppAtRoute({ route: '/unknown-route', state: createAppState(), basePath: '/' });
    assert.equal((html.match(/data-testid="audience-card"/g) ?? []).length, 4);
  });

  it('replaces address bar URL when visiting an unknown path in history or hash mode', () => {
    const replaced = [];
    normalizeLocationForUnknownRoute({
      pathname: '/about',
      hash: '',
      basePath: '/',
      useHash: false,
      replaceUrl: (next) => replaced.push(next),
    });
    assert.deepEqual(replaced, ['/']);

    const validReplaced = [];
    normalizeLocationForUnknownRoute({
      pathname: '/journey',
      hash: '',
      basePath: '/',
      useHash: false,
      replaceUrl: (next) => validReplaced.push(next),
    });
    assert.deepEqual(validReplaced, []);

    const hashReplaced = [];
    normalizeLocationForUnknownRoute({
      pathname: '/index.html',
      hash: '#/unknown',
      basePath: '/',
      useHash: true,
      replaceUrl: (next) => hashReplaced.push(next),
    });
    assert.deepEqual(hashReplaced, ['#/']);
  });

  it('restores keyboard focus to matching selector after rerender', () => {
    let focused = false;
    const mockRoot = {
      querySelector(sel) {
        return sel === '[data-project-tab="build"]'
          ? { focus: () => { focused = true; } }
          : null;
      },
    };
    assert.equal(restoreFocus(mockRoot, '[data-project-tab="build"]'), true);
    assert.equal(focused, true);
    assert.equal(restoreFocus(mockRoot, '[data-missing]'), false);
  });

  it('parses root paths, subpath deployments, and hash routes with section anchors', () => {
    assert.deepEqual(
      parseRouteFromLocation('/classes', '#enquiry', '/', false),
      { route: '/classes', hash: 'enquiry' },
    );
    assert.deepEqual(
      parseRouteFromLocation('/aravinthan-portfolio/journey', '', '/aravinthan-portfolio/', false),
      { route: '/journey', hash: '' },
    );
    assert.deepEqual(
      parseRouteFromLocation('/index.html', '#/classes#enquiry', '/', true),
      { route: '/classes', hash: 'enquiry' },
    );
  });
});
