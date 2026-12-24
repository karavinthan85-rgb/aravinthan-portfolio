import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  renderClassesPageHtml,
  submitEnquiryAction,
  clearFieldErrorsOnEdit,
  copyEnquiryMessage,
} from '../src/pages/classes.mjs';
import { createDefaultEnquiryState } from '../src/lib/enquiry.mjs';

describe('ClassesPage', () => {
  it('renders 4 mentoring tracks, 3 how-it-works steps, live preview, and direct contact info without unverified online claim', () => {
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
    assert.doesNotMatch(html, /Online Mentoring/i);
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

  it('clears only name error on non-empty name edit and preserves focuses error when editing name or note', () => {
    const bothErrors = { name: 'Please enter your name', focuses: 'Select at least one topic' };
    assert.deepEqual(clearFieldErrorsOnEdit(bothErrors, 'note', 'Weekend'), bothErrors);
    assert.deepEqual(clearFieldErrorsOnEdit(bothErrors, 'name', '   '), bothErrors);
    assert.deepEqual(clearFieldErrorsOnEdit(bothErrors, 'name', 'Arjun'), {
      focuses: 'Select at least one topic',
    });
  });

  it('returns ok:false when clipboard and execCommand fallback both fail so UI never falsely shows Copied', async () => {
    const failed = await copyEnquiryMessage('Hello', {
      clipboardWrite: async () => {
        throw new Error('denied');
      },
      fallbackCopy: () => false,
    });
    assert.equal(failed.ok, false);

    let captured = '';
    const succeeded = await copyEnquiryMessage('Hello Aravinthan', {
      clipboardWrite: async (text) => {
        captured = text;
      },
      fallbackCopy: () => false,
    });
    assert.equal(succeeded.ok, true);
    assert.equal(captured, 'Hello Aravinthan');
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
