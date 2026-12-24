import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { resolveAssetUrl } from '../src/lib/assets.mjs';

describe('resolveAssetUrl', () => {
  it('resolves relative photo paths against root base', () => {
    assert.equal(resolveAssetUrl('photos/portrait.jpg', '/'), '/photos/portrait.jpg');
    assert.equal(resolveAssetUrl('/photos/portrait.jpg', '/'), '/photos/portrait.jpg');
  });

  it('resolves relative photo paths against subpath base with or without trailing slash', () => {
    assert.equal(
      resolveAssetUrl('photos/portrait.jpg', '/aravinthan-portfolio/'),
      '/aravinthan-portfolio/photos/portrait.jpg',
    );
    assert.equal(
      resolveAssetUrl('/photos/portrait.jpg', '/aravinthan-portfolio'),
      '/aravinthan-portfolio/photos/portrait.jpg',
    );
  });

  it('supports relative dot-slash base for local standalone preview', () => {
    assert.equal(resolveAssetUrl('photos/portrait.jpg', './'), './photos/portrait.jpg');
  });

  it('returns empty string for blank paths', () => {
    assert.equal(resolveAssetUrl('', '/'), '');
    assert.equal(resolveAssetUrl('   ', '/aravinthan-portfolio/'), '');
  });
});
