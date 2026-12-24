import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  createDefaultEnquiryState,
  validateEnquiry,
  formatEnquiryMessage,
  buildWhatsAppUrl,
  buildMailtoUrl,
  toggleFocusSelection,
  selectTrackFocus,
} from '../src/lib/enquiry.mjs';

const validState = {
  name: 'Priya & Arjun',
  visitorType: 'Parent',
  grade: 'Grades 6–8',
  focuses: ['Robotics Classes', 'Project Mentoring'],
  note: 'Interested in Arduino & WRO prep?\nBudget #1 + weekend slots.',
};

describe('enquiry helpers', () => {
  it('flags missing name and empty focus list', () => {
    const res = validateEnquiry({ ...validState, name: '   ', focuses: [] });
    assert.equal(res.valid, false);
    assert.match(res.errors.name, /Please enter your name/i);
    assert.match(res.errors.focuses, /Select at least one topic/i);
  });

  it('passes validation when name and at least one focus are present', () => {
    const res = validateEnquiry(validState);
    assert.equal(res.valid, true);
    assert.deepEqual(res.errors, {});
  });

  it('omits student grade line for Colleague / School visitors', () => {
    const msg = formatEnquiryMessage({ ...validState, visitorType: 'Colleague / School' });
    assert.doesNotMatch(msg, /Student Grade:/i);
    assert.ok(msg.includes('Colleague / School'));
  });

  it('URL-encodes special characters (&, ?, #, +, newlines) in WhatsApp and mailto links', () => {
    const wa = buildWhatsAppUrl(validState);
    assert.ok(wa.startsWith('https://wa.me/918903637971?text='));
    const decodedWa = decodeURIComponent(wa.split('?text=')[1]);
    assert.ok(decodedWa.includes('Priya & Arjun'));
    assert.ok(decodedWa.includes('Arduino & WRO prep?'));
    assert.ok(decodedWa.includes('Budget #1 + weekend slots.'));

    const mail = buildMailtoUrl(validState);
    assert.ok(mail.startsWith('mailto:karavinthan85@gmail.com?subject='));
    const params = new URLSearchParams(mail.split('?')[1]);
    assert.ok(params.get('body').includes('Budget #1 + weekend slots.'));
    assert.ok(params.get('subject').includes('Priya & Arjun'));
  });

  it('toggles focus options and pre-selects a track focus without duplicates', () => {
    const initial = createDefaultEnquiryState();
    assert.deepEqual(initial.focuses, ['Robotics Classes']);
    const added = selectTrackFocus(initial, '3D Design (Fusion 360)');
    assert.deepEqual(added.focuses, ['Robotics Classes', '3D Design (Fusion 360)']);
    const deduped = selectTrackFocus(added, '3D Design (Fusion 360)');
    assert.deepEqual(deduped.focuses, ['Robotics Classes', '3D Design (Fusion 360)']);
    const removed = toggleFocusSelection(deduped, 'Robotics Classes');
    assert.deepEqual(removed.focuses, ['3D Design (Fusion 360)']);
  });
});
