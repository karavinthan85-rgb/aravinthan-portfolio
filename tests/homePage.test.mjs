import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { renderHomePageHtml } from '../src/pages/home.mjs';

describe('HomePage', () => {
  it('renders hero, portrait slot, impact metrics, 4 audience hub cards, and international spotlight', () => {
    const html = renderHomePageHtml({ baseUrl: '/', useHash: false, basePath: '/' });
    assert.match(html, /<h1\b/);
    assert.match(html, /data-photo-slot="portrait"/);
    assert.match(html, /300\+/);
    assert.match(html, /20\+/);
    assert.match(html, /href="\/classes#enquiry"[^>]*>[^<]*Enquire for Classes &amp; Mentoring/);
    assert.match(html, /href="\/journey"[^>]*>[^<]*Explore My Journey/);

    const audienceCards = html.match(/data-testid="audience-card"/g) ?? [];
    assert.equal(audienceCards.length, 4);
    assert.match(html, /H2GP World Finals, Switzerland/);
    assert.match(html, /Fastest Pit Stop Award/);
    assert.match(html, /1st Place – Energy/);
    assert.match(html, /World Robotics Championship/);
  });
});
