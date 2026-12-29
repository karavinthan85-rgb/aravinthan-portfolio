import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { renderJourneyPageHtml, bindJourneyPageEvents } from '../src/pages/journey.mjs';

function createMockElement(attrs = {}) {
  const listeners = new Map();
  return {
    attrs: { ...attrs },
    textContent: '',
    innerHTML: '',
    hidden: false,
    focusedCount: 0,
    open: false,
    getAttribute(name) {
      return Object.prototype.hasOwnProperty.call(this.attrs, name) ? this.attrs[name] : null;
    },
    setAttribute(name, val) {
      this.attrs[name] = String(val);
    },
    removeAttribute(name) {
      delete this.attrs[name];
    },
    focus() {
      this.focusedCount += 1;
    },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    dispatch(type, event = {}) {
      for (const fn of listeners.get(type) ?? []) {
        fn({ target: this, preventDefault() {}, ...event });
      }
    },
    showModal() {
      this.open = true;
    },
    close() {
      this.open = false;
      this.dispatch('close');
    },
  };
}

describe('JourneyPage', () => {
  it('renders 7 chapter jump pills, all timeline milestones in order, and 5 skill groups', () => {
    const html = renderJourneyPageHtml({ baseUrl: '/', useHash: false, basePath: '/' });
    const jumpPills = html.match(/data-testid="chapter-jump"/g) ?? [];
    assert.equal(jumpPills.length, 7);

    const idxUg = html.indexOf('Dr. Mahalingam College of Engineering and Technology');
    const idxFiat = html.indexOf('FIAT Car Sales');
    const idxRiverside = html.indexOf('Riverside Public School');
    const idxMindbox = html.indexOf('Mindbox Faculty Member');
    const idxCinema = html.indexOf('Assistant Director');
    const idxLead = html.indexOf('Innovation Program Lead');
    const idxMba = html.indexOf('SRM University Sikkim');

    assert.ok(idxUg > -1 && idxUg < idxFiat && idxFiat < idxRiverside && idxRiverside < idxMindbox);
    assert.ok(idxMindbox < idxCinema && idxCinema < idxLead && idxLead < idxMba);

    assert.doesNotMatch(html.toLowerCase(), /economical constraint|financial constraint/);
    const skillGroups = html.match(/data-testid="skill-group"/g) ?? [];
    assert.equal(skillGroups.length, 5);
  });

  it('renders Formula Student Spain (4-photo) and Cinema AD (3-photo) galleries, respects selectedPhotoByChapter and baseUrl, omits empty lightbox src, and keeps other chapters single-photo', () => {
    const html = renderJourneyPageHtml({
      baseUrl: '/aravinthan-portfolio/',
      useHash: false,
      basePath: '/aravinthan-portfolio/',
      selectedPhotoByChapter: { 'ug-automobile': 2, 'cinema-direction': 1 },
    });

    assert.match(html, /Participation in Formula Student Spain 2014/);
    assert.match(html, /src="\/aravinthan-portfolio\/photos\/journey-1-ug-grid\.jpg"/);
    assert.match(html, /data-gallery-chapter="ug-automobile"[^>]*data-gallery-thumb="2"[^>]*aria-pressed="true"/);
    assert.match(html, /On Set as Assistant Director/);
    assert.match(html, /src="\/aravinthan-portfolio\/photos\/journey-5-cinema-nandhan\.jpg"/);
    assert.match(html, /data-gallery-chapter="cinema-direction"[^>]*data-gallery-thumb="1"[^>]*aria-pressed="true"/);
    assert.equal((html.match(/data-gallery-thumb="/g) ?? []).length, 7);
    assert.match(html, /<dialog\b[^>]*data-lightbox-dialog/);
    assert.doesNotMatch(html, /data-lightbox-img[^>]*src=""/);
    assert.match(html, /data-lightbox-fallback/);
    assert.match(html, /data-photo-slot="journey-2-fiat"/);
    assert.doesNotMatch(html, /data-gallery-chapter="fiat-sales"/);
  });

  it('wires thumbnail switching, lightbox navigation, broken-image fallback, focus return, and fallback Escape handling', () => {
    let journeyState = { selectedPhotoByChapter: { 'ug-automobile': 0 } };
    const rerendered = [];

    const thumbBtn = createMockElement({
      'data-gallery-chapter': 'ug-automobile',
      'data-gallery-thumb': '2',
    });
    const openBtn = createMockElement({
      'data-gallery-open': 'ug-automobile',
      'data-gallery-index': '0',
    });
    const dialog = createMockElement({ 'data-lightbox-dialog': '' });
    const imgEl = createMockElement();
    const fallbackEl = createMockElement();
    fallbackEl.hidden = true;
    const captionEl = createMockElement();
    const counterEl = createMockElement();
    const prevBtn = createMockElement();
    const nextBtn = createMockElement();
    const closeBtn = createMockElement();

    dialog.querySelector = (sel) => ({
      '[data-lightbox-img]': imgEl,
      '[data-lightbox-fallback]': fallbackEl,
      '[data-lightbox-caption]': captionEl,
      '[data-lightbox-counter]': counterEl,
      '[data-lightbox-prev]': prevBtn,
      '[data-lightbox-next]': nextBtn,
      '[data-lightbox-close]': closeBtn,
    }[sel] ?? null);

    const mockRoot = {
      querySelectorAll(sel) {
        if (sel === '[data-jump-target]') return [];
        if (sel === '[data-gallery-thumb]') return [thumbBtn];
        if (sel === '[data-gallery-open]') return [openBtn];
        return [];
      },
      querySelector(sel) {
        if (sel === '[data-lightbox-dialog]') return dialog;
        return null;
      },
    };

    bindJourneyPageEvents(mockRoot, {
      getState: () => journeyState,
      setState: (next) => {
        journeyState = next;
      },
      rerender: (sel) => rerendered.push(sel),
      baseUrl: '/aravinthan-portfolio/',
    });

    thumbBtn.dispatch('click');
    assert.equal(journeyState.selectedPhotoByChapter['ug-automobile'], 2);
    assert.deepEqual(rerendered, ['[data-gallery-chapter="ug-automobile"][data-gallery-thumb="2"]']);

    openBtn.dispatch('click');
    assert.equal(dialog.open, true);
    assert.equal(imgEl.hidden, false);
    assert.equal(fallbackEl.hidden, true);
    assert.equal(imgEl.getAttribute('src'), '/aravinthan-portfolio/photos/journey-1-ug.jpg');
    assert.equal(counterEl.textContent, '1 / 4');

    // Broken image inside lightbox shows themed fallback without raw filename
    imgEl.dispatch('error');
    assert.equal(imgEl.hidden, true);
    assert.equal(fallbackEl.hidden, false);
    assert.match(fallbackEl.innerHTML, /photo-slot-fallback/);
    assert.doesNotMatch(fallbackEl.innerHTML, /journey-1-ug\.jpg/);

    // Stepping recovers img visibility and wraps cleanly
    prevBtn.dispatch('click');
    assert.equal(imgEl.hidden, false);
    assert.equal(fallbackEl.hidden, true);
    assert.equal(imgEl.getAttribute('src'), '/aravinthan-portfolio/photos/journey-1-ug-paddock.jpg');
    assert.equal(counterEl.textContent, '4 / 4');

    dialog.dispatch('keydown', { key: 'ArrowRight' });
    assert.equal(imgEl.getAttribute('src'), '/aravinthan-portfolio/photos/journey-1-ug.jpg');
    assert.equal(counterEl.textContent, '1 / 4');

    dialog.dispatch('keydown', { key: 'ArrowLeft' });
    assert.equal(counterEl.textContent, '4 / 4');

    // Closing via backdrop returns focus to trigger button
    const focusBeforeBackdrop = openBtn.focusedCount;
    dialog.dispatch('click', { target: dialog });
    assert.equal(dialog.open, false);
    assert.equal(openBtn.focusedCount, focusBeforeBackdrop + 1);

    // Closing via Close button returns focus to trigger button
    openBtn.dispatch('click');
    assert.equal(dialog.open, true);
    const focusBeforeClose = openBtn.focusedCount;
    closeBtn.dispatch('click');
    assert.equal(dialog.open, false);
    assert.equal(openBtn.focusedCount, focusBeforeClose + 1);

    // Fallback mode (without showModal/close) closes on Escape and restores focus
    dialog.showModal = undefined;
    dialog.close = undefined;
    openBtn.dispatch('click');
    assert.equal(dialog.open, true);
    const focusBeforeEsc = openBtn.focusedCount;
    dialog.dispatch('keydown', { key: 'Escape' });
    assert.equal(dialog.open, false);
    assert.equal(openBtn.focusedCount, focusBeforeEsc + 1);
  });
});
