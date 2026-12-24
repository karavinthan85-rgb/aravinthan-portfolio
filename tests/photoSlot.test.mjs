import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { renderPhotoSlotHtml, renderPhotoSlotFallbackHtml, handlePhotoSlotError } from '../src/components/photoSlot.mjs';
import { escapeHtml } from '../src/lib/html.mjs';
import { PROFILE } from '../src/data/portfolio.mjs';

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
});
