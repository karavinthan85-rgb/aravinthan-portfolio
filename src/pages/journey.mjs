import {
  JOURNEY_CHAPTERS,
  EDUCATION,
  SKILL_GROUPS,
} from '../data/portfolio.mjs';
import { escapeHtml } from '../lib/html.mjs';
import { resolveAssetUrl } from '../lib/assets.mjs';
import { ICONS } from '../components/icons.mjs';
import {
  renderPhotoSlotHtml,
  renderPhotoSlotFallbackHtml,
  renderPhotoGalleryHtml,
  resolveGalleryIndex,
} from '../components/photoSlot.mjs';
import { formatRouteHref } from '../components/layout.mjs';

export function renderJourneyPageHtml({
  baseUrl,
  useHash = false,
  basePath = '/',
  selectedPhotoByChapter = {},
} = {}) {
  const routingOpts = { useHash, basePath };

  return `
    <section class="section-tight bg-blueprint-grid" style="border-bottom:1px solid var(--border);">
      <div class="container">
        <span class="eyebrow eyebrow-amber">${ICONS.compass(15)} 2015 → Present → 2027+</span>
        <h1 class="page-title">My Learning Journey as a Robotics Trainer</h1>
        <p class="lead">
          Every stage—from Automobile Engineering and FIAT car sales to 3D printing labs, Tamil cinema direction, and leading school robotics—layered a new skill that shapes how I mentor students today.
        </p>

        <div class="jump-bar" aria-label="Jump to career chapter">
          ${JOURNEY_CHAPTERS.map(
            (chapter, index) => `
              <button
                type="button"
                class="jump-pill"
                data-testid="chapter-jump"
                data-jump-target="chapter-${escapeHtml(chapter.id)}"
              >
                0${index + 1} · ${escapeHtml(chapter.shortLabel)}
              </button>
            `,
          ).join('')}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="timeline-list">
          ${JOURNEY_CHAPTERS.map((chapter, index) => {
            const isCinema = chapter.id === 'cinema-direction';
            const cardClasses = [
              'card',
              'chapter-card',
              isCinema ? 'chapter-cinema' : '',
              chapter.isFuture ? 'chapter-future' : '',
            ]
              .filter(Boolean)
              .join(' ');

            const mediaHtml =
              chapter.gallery && chapter.gallery.length > 1
                ? renderPhotoGalleryHtml(chapter.gallery, {
                    chapterId: chapter.id,
                    label: chapter.galleryLabel,
                    activeIndex: selectedPhotoByChapter[chapter.id] ?? 0,
                    baseUrl,
                  })
                : renderPhotoSlotHtml(chapter.photo, { baseUrl });

            return `
              <article id="chapter-${escapeHtml(chapter.id)}" class="${cardClasses}">
                <div>
                  <div class="chapter-header">
                    <span class="chapter-num">${chapter.isFuture ? 'NEXT HORIZON' : `CHAPTER 0${index + 1}`}</span>
                    <span class="badge ${isCinema ? 'badge-amber' : 'badge-teal'} mono">${escapeHtml(chapter.period)}</span>
                    ${isCinema ? `<span class="badge badge-amber">${ICONS.film(14)} Storytelling &amp; Direction</span>` : ''}
                  </div>

                  <h2 style="font-size:1.5rem;margin-top:0.85rem;">${escapeHtml(chapter.role)}</h2>
                  <p style="font-weight:600;color:var(--teal-dark);margin-top:0.25rem;font-size:0.96rem;">
                    ${escapeHtml(chapter.organization)}
                  </p>

                  <p style="color:var(--ink-muted);margin-top:0.85rem;">
                    ${escapeHtml(chapter.summary)}
                  </p>

                  <div class="chapter-learned">
                    <strong>What this stage taught me:</strong> ${escapeHtml(chapter.learned)}
                  </div>

                  <div style="margin-top:1.1rem;">
                    <div class="mono" style="font-size:0.74rem;font-weight:600;color:var(--ink-subtle);text-transform:uppercase;letter-spacing:0.06em;margin-bottom:0.5rem;">
                      Skills Unlocked
                    </div>
                    <div class="badge-row">
                      ${chapter.skillsUnlocked
                        .map((skill) => `<span class="badge ${isCinema ? 'badge-amber' : 'badge-cobalt'}">${escapeHtml(skill)}</span>`)
                        .join('')}
                    </div>
                  </div>
                </div>

                <div>
                  ${mediaHtml}
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </div>
    </section>

    <section class="section section-warm">
      <div class="container">
        <h2 class="section-title">Education &amp; Cumulative Skill Matrix</h2>
        <p style="color:var(--ink-muted);margin-top:0.4rem;max-width:60ch;">
          Academic foundation and technical toolkit built across engineering, classroom labs, and emerging-technology programs.
        </p>

        <div class="grid-2" style="margin-top:1.5rem;">
          ${EDUCATION.map(
            (edu) => `
              <article class="card">
                <span class="badge badge-teal mono">${escapeHtml(edu.period)}</span>
                <h3 style="font-size:1.18rem;margin-top:0.75rem;">${escapeHtml(edu.degree)}</h3>
                <p style="font-weight:600;color:var(--ink-muted);margin-top:0.35rem;font-size:0.93rem;">
                  ${escapeHtml(edu.institution)}
                </p>
                ${edu.focus ? `<p style="color:var(--ink-subtle);margin-top:0.5rem;font-size:0.88rem;">${escapeHtml(edu.focus)}</p>` : ''}
              </article>
            `,
          ).join('')}
        </div>

        <div class="grid-3" style="margin-top:1.5rem;">
          ${SKILL_GROUPS.map(
            (group) => `
              <article class="card" data-testid="skill-group">
                <h3 style="font-size:1.08rem;">${escapeHtml(group.category)}</h3>
                <div class="badge-row" style="margin-top:0.85rem;">
                  ${group.skills.map((skill) => `<span class="badge">${escapeHtml(skill)}</span>`).join('')}
                </div>
              </article>
            `,
          ).join('')}
        </div>

        <div class="callout-band" style="margin-top:2.25rem;">
          <div>
            <h3 style="font-size:1.4rem;">Want to Learn Together or Collaborate?</h3>
            <p style="margin-top:0.4rem;">
              Explore student competition outcomes or enquire directly about robotics classes and project mentoring.
            </p>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:0.75rem;">
            <a
              href="${escapeHtml(formatRouteHref('/achievements', routingOpts))}"
              data-route="/achievements"
              class="btn btn-secondary"
            >
              See Wins &amp; Events
            </a>
            <a
              href="${escapeHtml(formatRouteHref('/classes#enquiry', routingOpts))}"
              data-route="/classes#enquiry"
              class="btn btn-amber"
            >
              Enquire Now ${ICONS.arrowRight(16)}
            </a>
          </div>
        </div>
      </div>
    </section>

    <dialog class="lightbox-dialog" data-lightbox-dialog aria-label="Photo gallery viewer">
      <div class="lightbox-body">
        <div class="lightbox-header">
          <span class="mono lightbox-counter" data-lightbox-counter></span>
          <button type="button" class="btn btn-secondary lightbox-close-btn" data-lightbox-close aria-label="Close photo viewer">
            ${ICONS.close(18)} Close
          </button>
        </div>
        <img class="lightbox-img" data-lightbox-img alt="" />
        <div class="lightbox-fallback" data-lightbox-fallback hidden></div>
        <div class="lightbox-footer">
          <p class="lightbox-caption" data-lightbox-caption></p>
          <div class="lightbox-controls">
            <button type="button" class="btn btn-secondary" data-lightbox-prev aria-label="Previous photo">
              ${ICONS.chevronLeft(18)} Prev
            </button>
            <button type="button" class="btn btn-secondary" data-lightbox-next aria-label="Next photo">
              Next ${ICONS.chevronRight(18)}
            </button>
          </div>
        </div>
      </div>
    </dialog>
  `.trim();
}

export function bindJourneyPageEvents(
  root,
  { getState, setState, rerender, baseUrl = '/' } = {},
) {
  root.querySelectorAll('[data-jump-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-jump-target');
      const target = targetId ? document.getElementById(targetId) : null;
      target?.scrollIntoView?.({ behavior: 'smooth' });
    });
  });

  root.querySelectorAll('[data-gallery-thumb]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const chapterId = btn.getAttribute('data-gallery-chapter');
      const index = Number(btn.getAttribute('data-gallery-thumb'));
      if (!chapterId || !setState || !rerender) return;
      const current = getState ? getState() : { selectedPhotoByChapter: {} };
      setState({
        ...current,
        selectedPhotoByChapter: {
          ...(current.selectedPhotoByChapter ?? {}),
          [chapterId]: index,
        },
      });
      rerender(`[data-gallery-chapter="${chapterId}"][data-gallery-thumb="${index}"]`);
    });
  });

  const dialog = root.querySelector?.('[data-lightbox-dialog]');
  if (!dialog) return;

  const imgEl = dialog.querySelector('[data-lightbox-img]');
  const fallbackEl = dialog.querySelector('[data-lightbox-fallback]');
  const captionEl = dialog.querySelector('[data-lightbox-caption]');
  const counterEl = dialog.querySelector('[data-lightbox-counter]');
  const prevBtn = dialog.querySelector('[data-lightbox-prev]');
  const nextBtn = dialog.querySelector('[data-lightbox-next]');
  const closeBtn = dialog.querySelector('[data-lightbox-close]');

  let activePhotos = [];
  let activeIndex = 0;
  let lastTrigger = null;

  const showLightboxFallback = (photo) => {
    if (imgEl) imgEl.hidden = true;
    if (fallbackEl) {
      fallbackEl.hidden = false;
      fallbackEl.innerHTML = renderPhotoSlotFallbackHtml(photo);
    }
  };

  const syncLightbox = () => {
    if (!activePhotos.length) return;
    activeIndex = resolveGalleryIndex(activeIndex, activePhotos.length);
    const photo = activePhotos[activeIndex];
    const resolvedSrc = resolveAssetUrl(photo.path, baseUrl);
    if (!resolvedSrc) {
      imgEl?.removeAttribute?.('src');
      showLightboxFallback(photo);
    } else {
      if (fallbackEl) {
        fallbackEl.hidden = true;
        fallbackEl.innerHTML = '';
      }
      if (imgEl) {
        imgEl.hidden = false;
        imgEl.setAttribute('src', resolvedSrc);
        imgEl.setAttribute('alt', photo.alt);
      }
    }
    if (captionEl) captionEl.textContent = photo.caption;
    if (counterEl) counterEl.textContent = `${activeIndex + 1} / ${activePhotos.length}`;
  };

  const closeLightbox = () => {
    if (typeof dialog.close === 'function') {
      dialog.close();
    } else {
      dialog.open = false;
      dialog.removeAttribute?.('open');
      lastTrigger?.focus?.();
    }
  };

  imgEl?.addEventListener('error', () => {
    if (!dialog.open || !activePhotos.length) return;
    const photo = activePhotos[activeIndex];
    if (photo) showLightboxFallback(photo);
  });

  dialog.addEventListener('close', () => {
    lastTrigger?.focus?.();
  });

  root.querySelectorAll('[data-gallery-open]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const chapterId = btn.getAttribute('data-gallery-open');
      const chapter = JOURNEY_CHAPTERS.find((c) => c.id === chapterId);
      if (!chapter?.gallery?.length) return;
      lastTrigger = btn;
      activePhotos = chapter.gallery;
      const fromAttr = Number(btn.getAttribute('data-gallery-index'));
      activeIndex = resolveGalleryIndex(fromAttr, activePhotos.length);
      syncLightbox();
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        dialog.open = true;
        dialog.setAttribute?.('open', '');
      }
    });
  });

  prevBtn?.addEventListener('click', () => {
    activeIndex = resolveGalleryIndex(activeIndex - 1, activePhotos.length);
    syncLightbox();
  });

  nextBtn?.addEventListener('click', () => {
    activeIndex = resolveGalleryIndex(activeIndex + 1, activePhotos.length);
    syncLightbox();
  });

  closeBtn?.addEventListener('click', closeLightbox);

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) {
      closeLightbox();
    }
  });

  dialog.addEventListener('keydown', (event) => {
    if (!dialog.open) return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault?.();
      activeIndex = resolveGalleryIndex(activeIndex - 1, activePhotos.length);
      syncLightbox();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault?.();
      activeIndex = resolveGalleryIndex(activeIndex + 1, activePhotos.length);
      syncLightbox();
    } else if (event.key === 'Escape' && typeof dialog.showModal !== 'function') {
      event.preventDefault?.();
      closeLightbox();
    }
  });
}
