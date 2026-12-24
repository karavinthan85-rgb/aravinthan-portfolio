import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { filterPortfolioItems, renderProjectsPageHtml } from '../src/pages/projects.mjs';

describe('ProjectsPage', () => {
  it('filters between All (11), Engineering Builds (6), Courses Built (2), and Ventures (3)', () => {
    assert.equal(filterPortfolioItems('all').length, 11);
    assert.equal(filterPortfolioItems('build').length, 6);
    assert.equal(filterPortfolioItems('course').length, 2);
    assert.equal(filterPortfolioItems('venture').length, 3);

    const allHtml = renderProjectsPageHtml({ activeTab: 'all', baseUrl: '/' });
    assert.equal((allHtml.match(/data-testid="portfolio-card"/g) ?? []).length, 11);
    assert.match(allHtml, /role="tablist"/);

    const buildHtml = renderProjectsPageHtml({ activeTab: 'build', baseUrl: '/' });
    assert.equal((buildHtml.match(/data-testid="portfolio-card"/g) ?? []).length, 6);
    assert.match(buildHtml, /Dynamic Lane Management System/);

    const courseHtml = renderProjectsPageHtml({ activeTab: 'course', baseUrl: '/' });
    assert.equal((courseHtml.match(/data-testid="portfolio-card"/g) ?? []).length, 2);
    assert.match(courseHtml, /Autodesk Fusion 360/);

    const ventureHtml = renderProjectsPageHtml({ activeTab: 'venture', baseUrl: '/' });
    assert.equal((ventureHtml.match(/data-testid="portfolio-card"/g) ?? []).length, 3);
    assert.match(ventureHtml, /ReLift/);
  });
});
