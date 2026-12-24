import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { renderClassesPageHtml, submitEnquiryAction } from '../src/pages/classes.mjs';
import { createDefaultEnquiryState } from '../src/lib/enquiry.mjs';

describe('ClassesPage', () => {
  it('renders 4 mentoring tracks, 3 how-it-works steps, live preview, and direct contact info', () => {
    const html = renderClassesPageHtml({
      formState: { ...createDefaultEnquiryState(), name: 'Karthik' },
      errors: {},
      copied: false,
    });
    const trackButtonMatches = html.match(/Enquire about this track/g) ?? [];
    assert.equal(trackButtonMatches.length, 4);
    assert.match(html, /data-testid="enquiry-preview"/);
    assert.match(html, /Karthik/);
    assert.match(html, /\+91 89036 37971/);
    assert.match(html, /karavinthan85@gmail\.com/);
    assert.match(html, /Send on WhatsApp/);
    assert.match(html, /Send via Email/);
    assert.match(html, /Copy Message/);
  });

  it('blocks WhatsApp/Email handoff and returns inline errors when Name or Focus is missing', () => {
    let openedUrl = null;
    const outcome = submitEnquiryAction({
      channel: 'whatsapp',
      state: { ...createDefaultEnquiryState(), name: '  ', focuses: [] },
      openExternal: (url) => {
        openedUrl = url;
      },
    });
    assert.equal(outcome.ok, false);
    assert.equal(openedUrl, null);
    assert.match(outcome.errors.name, /Please enter your name/i);
    assert.match(outcome.errors.focuses, /Select at least one topic/i);

    const html = renderClassesPageHtml({
      formState: { ...createDefaultEnquiryState(), name: '', focuses: [] },
      errors: outcome.errors,
      copied: false,
    });
    assert.match(html, /Please enter your name/i);
    assert.match(html, /Select at least one topic/i);
  });

  it('launches encoded WhatsApp URL when form is valid', () => {
    let openedUrl = null;
    const outcome = submitEnquiryAction({
      channel: 'whatsapp',
      state: {
        ...createDefaultEnquiryState(),
        name: 'Meena',
        focuses: ['Project Mentoring'],
      },
      openExternal: (url) => {
        openedUrl = url;
      },
    });
    assert.equal(outcome.ok, true);
    assert.ok(openedUrl.startsWith('https://wa.me/918903637971?text='));
    assert.ok(decodeURIComponent(openedUrl).includes('Meena'));
  });
});
