import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { renderJourneyPageHtml } from '../src/pages/journey.mjs';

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
});
