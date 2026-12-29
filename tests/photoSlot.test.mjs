import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  renderPhotoSlotHtml,
  renderPhotoSlotFallbackHtml,
  handlePhotoSlotError,
  renderPhotoThumbFallbackHtml,
  handlePhotoThumbError,
  attachPhotoSlotFallbacks,
  resolveGalleryIndex,
  renderPhotoGalleryHtml,
} from '../src/components/photoSlot.mjs';
import { escapeHtml } from '../src/lib/html.mjs';
import { PROFILE, JOURNEY_CHAPTERS } from '../src/data/portfolio.mjs';

describe('PhotoSlot component', () => {
  it('renders an img with resolved src initially', () => {
    const html = renderPhotoSlotHtml(PROFILE.portrait, { baseUrl: '/' });
    assert.match(html, /<img\b[^>]*src="\/photos\/portrait\.jpg"/);
    assert.match(html, new RegExp(`alt="${PROFILE.portrait.alt}"`));
    assert.match(html, /aspect-portrait/);
  });

  it('renders themed fallback immediately when path is empty without leaking raw filename', () => {
    const html = renderPhotoSlotHtml({ ...PROFILE.portrait, path: '' }, { baseUrl: '/' });
    assert.doesNotMatch(html, /<img\b/);
    assert.ok(html.includes(escapeHtml(PROFILE.portrait.caption)));
    assert.doesNotMatch(html, /portrait\.jpg/i);
  });

  it('replaces broken image element with themed editorial artwork on error without leaking raw filename', () => {
    const container = { innerHTML: '<img src="/photos/portrait.jpg" />' };
    handlePhotoSlotError(container, PROFILE.portrait);
    assert.doesNotMatch(container.innerHTML, /<img\b/);
    assert.ok(container.innerHTML.includes(escapeHtml(PROFILE.portrait.caption)));
    assert.doesNotMatch(container.innerHTML, /portrait\.jpg/i);
    assert.equal(container.innerHTML, renderPhotoSlotFallbackHtml(PROFILE.portrait));
  });

  it('normalizes out-of-range, negative, and non-numeric gallery indices safely', () => {
    assert.equal(resolveGalleryIndex(0, 4), 0);
    assert.equal(resolveGalleryIndex(4, 4), 0);
    assert.equal(resolveGalleryIndex(-1, 4), 3);
    assert.equal(resolveGalleryIndex(99, 4), 3);
    assert.equal(resolveGalleryIndex(undefined, 4), 0);
    assert.equal(resolveGalleryIndex(Number.NaN, 4), 0);
    assert.equal(resolveGalleryIndex(2, 0), 0);
  });

  it('renders a featured photo, gallery label, and clickable thumbnails respecting baseUrl', () => {
    const photos = JOURNEY_CHAPTERS[0].gallery;
    const html = renderPhotoGalleryHtml(photos, {
      chapterId: 'ug-automobile',
      label: 'Participation in Formula Student Spain',
      activeIndex: 1,
      baseUrl: '/aravinthan-portfolio/',
    });
    assert.match(html, /Participation in Formula Student Spain/);
    assert.match(html, /src="\/aravinthan-portfolio\/photos\/journey-1-ug-pit\.jpg"/);
    assert.match(html, /src="\/aravinthan-portfolio\/photos\/journey-1-ug-grid\.jpg"/);
    assert.match(html, /src="\/aravinthan-portfolio\/photos\/journey-1-ug-paddock\.jpg"/);
    assert.equal((html.match(/data-gallery-thumb="/g) ?? []).length, 4);
    assert.match(html, /data-gallery-thumb="1"[^>]*aria-pressed="true"/);
    assert.match(html, /data-gallery-thumb="0"[^>]*aria-pressed="false"/);
    assert.match(html, /data-gallery-open="ug-automobile"/);
    assert.match(html, /data-photo-slot="journey-1-ug-pit"/);
    assert.match(html, /data-photo-thumb-slot="journey-1-ug-pit"/);
    assert.match(html, /2 \/ 4/);
  });

  it('renders compact thumbnail fallback on empty path and attaches thumbnail error fallbacks', () => {
    const photos = [
      { ...JOURNEY_CHAPTERS[0].gallery[0], path: '' },
      JOURNEY_CHAPTERS[0].gallery[1],
    ];
    const html = renderPhotoGalleryHtml(photos, {
      chapterId: 'ug-automobile',
      activeIndex: 1,
      baseUrl: '/',
    });
    assert.doesNotMatch(html, /<img\b[^>]*src=""/);
    assert.match(html, /photo-thumb-fallback/);

    let errorHandler = null;
    const thumbContainer = {
      innerHTML: '<img class="photo-thumb-img" src="/photos/journey-1-ug-pit.jpg" />',
      getAttribute(name) {
        return name === 'data-photo-thumb-slot' ? 'journey-1-ug-pit' : null;
      },
    };
    const thumbImg = {
      complete: false,
      naturalWidth: 0,
      closest(sel) {
        return sel === '[data-photo-thumb-slot]' ? thumbContainer : null;
      },
      addEventListener(type, fn) {
        if (type === 'error') errorHandler = fn;
      },
    };
    const mockRoot = {
      querySelectorAll(sel) {
        if (sel === '[data-photo-thumb-slot] img.photo-thumb-img') return [thumbImg];
        return [];
      },
    };

    const slotsById = new Map(JOURNEY_CHAPTERS[0].gallery.map((s) => [s.id, s]));
    attachPhotoSlotFallbacks(mockRoot, slotsById);
    assert.equal(typeof errorHandler, 'function');
    errorHandler();
    assert.equal(thumbContainer.innerHTML, renderPhotoThumbFallbackHtml(JOURNEY_CHAPTERS[0].gallery[1]));
    handlePhotoThumbError(thumbContainer, JOURNEY_CHAPTERS[0].gallery[0]);
    assert.doesNotMatch(thumbContainer.innerHTML, /<img\b/);
  });
});
