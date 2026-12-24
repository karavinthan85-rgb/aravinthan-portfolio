import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { renderLayoutHtml, NAV_ITEMS, toggleMobileMenuState } from '../src/components/layout.mjs';
import { manageScroll } from '../src/components/scrollManager.mjs';

describe('Layout shell', () => {
  it('renders 5 primary navigation links, persistent Enquire CTA, and footer contact details', () => {
    const html = renderLayoutHtml({ currentPath: '/journey', bodyHtml: '<section>Page Body</section>' });
    assert.equal(NAV_ITEMS.length, 5);
    assert.match(html, /<nav[^>]*aria-label="Primary"/);
    assert.match(html, /href="\/"[^>]*>Home<\/a>/);
    assert.match(html, /href="\/journey"[^>]*class="nav-link active"[^>]*>Journey<\/a>/);
    assert.match(html, /href="\/achievements"[^>]*>Wins &amp; Events<\/a>/);
    assert.match(html, /href="\/projects"[^>]*>Projects<\/a>/);
    assert.match(html, /href="\/classes"[^>]*>Classes &amp; Mentoring<\/a>/);
    assert.match(html, /href="\/classes#enquiry"[^>]*>Enquire<\/a>/);
    assert.match(html, /Chennai, Tamil Nadu/);
    assert.match(html, /karavinthan85@gmail\.com/);
    assert.match(html, /918903637971/);
  });

  it('toggles mobile navigation drawer open and closed cleanly', () => {
    const closedHtml = renderLayoutHtml({ currentPath: '/', bodyHtml: '', menuOpen: false });
    assert.match(closedHtml, /aria-label="Open menu"/);
    assert.match(closedHtml, /class="mobile-drawer"[^>]*hidden/);

    const nextOpen = toggleMobileMenuState(false);
    assert.equal(nextOpen, true);
    const openHtml = renderLayoutHtml({ currentPath: '/', bodyHtml: '', menuOpen: nextOpen });
    assert.match(openHtml, /aria-label="Close menu"/);
    assert.match(openHtml, /<nav[^>]*aria-label="Mobile"/);
    assert.doesNotMatch(openHtml, /class="mobile-drawer"[^>]*hidden/);
  });
});

describe('ScrollManager', () => {
  it('smooth-scrolls to hash target when present', () => {
    let scrolledOpts = null;
    const mockDoc = {
      getElementById(id) {
        return id === 'enquiry'
          ? { scrollIntoView: (opts) => { scrolledOpts = opts; } }
          : null;
      },
    };
    let topCalled = false;
    const mockWin = { scrollTo: () => { topCalled = true; } };
    manageScroll({ hash: '#enquiry', doc: mockDoc, win: mockWin });
    assert.deepEqual(scrolledOpts, { behavior: 'smooth' });
    assert.equal(topCalled, false);
  });

  it('resets scroll to top when no hash target exists', () => {
    let topOpts = null;
    const mockDoc = { getElementById: () => null };
    const mockWin = { scrollTo: (opts) => { topOpts = opts; } };
    manageScroll({ hash: '', doc: mockDoc, win: mockWin });
    assert.deepEqual(topOpts, { top: 0, behavior: 'auto' });
  });
});
