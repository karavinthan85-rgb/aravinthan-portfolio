import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  PROFILE,
  JOURNEY_CHAPTERS,
  COMPETITION_WINS,
  FLAGSHIP_EVENTS,
  PORTFOLIO_ITEMS,
  MENTORING_TRACKS,
  PHOTO_SLOTS_CATALOG,
} from '../src/data/portfolio.mjs';

describe('portfolio data fidelity', () => {
  it('preserves exact resume contact details', () => {
    assert.equal(PROFILE.phoneDisplay, '+91 89036 37971');
    assert.equal(PROFILE.whatsappDigits, '918903637971');
    assert.equal(PROFILE.email, 'karavinthan85@gmail.com');
    assert.equal(PROFILE.location, 'Chennai, Tamil Nadu');
    assert.match(PROFILE.linkedinUrl, /linkedin\.com\/in\/aravinthan-k-1262a928/);
  });

  it('includes all 7 timeline stages in order and frames filmmaking proudly without financial-constraint language', () => {
    assert.equal(JOURNEY_CHAPTERS.length, 7);
    assert.match(JOURNEY_CHAPTERS[0].period, /2015/);
    assert.match(JOURNEY_CHAPTERS[1].organization, /FIAT/);
    assert.match(JOURNEY_CHAPTERS[2].organization, /Riverside Public School/);
    assert.match(JOURNEY_CHAPTERS[3].role, /Mindbox/);

    const cinema = JOURNEY_CHAPTERS[4];
    assert.match(cinema.role, /Assistant Director/);
    const cinemaCopy = `${cinema.summary} ${cinema.learned}`.toLowerCase();
    assert.doesNotMatch(cinemaCopy, /financial|economical|money|constraint/);

    assert.match(JOURNEY_CHAPTERS[5].organization, /SRM Public School/);
    assert.equal(JOURNEY_CHAPTERS[6].isFuture, true);
  });

  it('contains exact counts of builds (6), courses (2), ventures (3), flagship events (3), and tracks (4)', () => {
    assert.equal(PORTFOLIO_ITEMS.filter((i) => i.category === 'build').length, 6);
    assert.equal(PORTFOLIO_ITEMS.filter((i) => i.category === 'course').length, 2);
    assert.equal(PORTFOLIO_ITEMS.filter((i) => i.category === 'venture').length, 3);
    assert.equal(FLAGSHIP_EVENTS.length, 3);
    assert.ok(COMPETITION_WINS.length >= 8);
    assert.equal(MENTORING_TRACKS.length, 4);
  });

  it('keeps all photo slot paths relative under photos/ with unique ids', () => {
    const ids = new Set(PHOTO_SLOTS_CATALOG.map((s) => s.id));
    assert.equal(ids.size, PHOTO_SLOTS_CATALOG.length);
    for (const slot of PHOTO_SLOTS_CATALOG) {
      assert.match(slot.path, /^photos\/[a-z0-9-]+\.jpg$/);
    }
  });

  it('uses resume-accurate event roles and consistent Grades 4–12 track labels', () => {
    const robolution = FLAGSHIP_EVENTS.find((e) => e.id === 'robolution-2024');
    assert.ok(robolution);
    assert.doesNotMatch(robolution.role, /founder/i);
    for (const track of MENTORING_TRACKS) {
      assert.match(track.grades, /Grades 4–12/);
    }
  });

  it('includes Formula Student Spain gallery with 4 photos under UG Automobile Engineering and registers all in PHOTO_SLOTS_CATALOG', () => {
    const ug = JOURNEY_CHAPTERS.find((c) => c.id === 'ug-automobile');
    assert.ok(ug);
    assert.equal(ug.galleryLabel, 'Participation in Formula Student Spain 2014');
    assert.equal(ug.gallery?.length, 4);
    assert.equal(ug.gallery[0].id, ug.photo.id);
    assert.deepEqual(
      ug.gallery.map((s) => s.path),
      [
        'photos/journey-1-ug.jpg',
        'photos/journey-1-ug-pit.jpg',
        'photos/journey-1-ug-grid.jpg',
        'photos/journey-1-ug-paddock.jpg',
      ],
    );
    assert.match(ug.summary, /Formula Student Spain/);
    const catalogIds = new Set(PHOTO_SLOTS_CATALOG.map((s) => s.id));
    for (const slot of ug.gallery) {
      assert.ok(catalogIds.has(slot.id), `Missing ${slot.id} in PHOTO_SLOTS_CATALOG`);
    }
  });

  it('includes Assistant Director cinema gallery with 3 photos under Chapter 05 and registers all in PHOTO_SLOTS_CATALOG', () => {
    const cinema = JOURNEY_CHAPTERS.find((c) => c.id === 'cinema-direction');
    assert.ok(cinema);
    assert.equal(cinema.galleryLabel, 'On Set as Assistant Director');
    assert.equal(cinema.gallery?.length, 3);
    assert.equal(cinema.gallery[0].id, cinema.photo.id);
    assert.deepEqual(
      cinema.gallery.map((s) => s.path),
      [
        'photos/journey-5-cinema.jpg',
        'photos/journey-5-cinema-nandhan.jpg',
        'photos/journey-5-cinema-hindi-film.jpg',
      ],
    );
    const catalogIds = new Set(PHOTO_SLOTS_CATALOG.map((s) => s.id));
    for (const slot of cinema.gallery) {
      assert.ok(catalogIds.has(slot.id), `Missing ${slot.id} in PHOTO_SLOTS_CATALOG`);
    }
  });
});
