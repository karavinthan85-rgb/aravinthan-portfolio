import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  filterAchievements,
  renderAchievementsPageHtml,
} from '../src/pages/achievements.mjs';

describe('AchievementsPage', () => {
  it('renders all 3 flagship events, competitions, and the 6-step coaching pipeline by default', () => {
    const html = renderAchievementsPageHtml({
      season: 'ALL',
      category: 'ALL',
      baseUrl: '/',
      useHash: false,
      basePath: '/',
    });
    assert.match(html, /Innovatem 2026/);
    assert.match(html, /Robofusion 2025/);
    assert.match(html, /Robolution 2024/);
    assert.match(html, /WRO National Championship/);
    const steps = html.match(/data-testid="pipeline-step"/g) ?? [];
    assert.equal(steps.length, 6);
  });

  it('shows a friendly empty state with Reset filters when 2025–2026 + Events Organized yields zero matches', () => {
    const filtered = filterAchievements({ season: '2025–2026', category: 'EVENTS' });
    assert.equal(filtered.wins.length, 0);
    assert.equal(filtered.events.length, 0);

    const html = renderAchievementsPageHtml({
      season: '2025–2026',
      category: 'EVENTS',
      baseUrl: '/',
    });
    assert.match(html, /No items match this filter/i);
    assert.match(html, /Reset filters/i);
  });
});
