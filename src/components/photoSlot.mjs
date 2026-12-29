import { resolveAssetUrl } from '../lib/assets.mjs';
import { escapeHtml } from '../lib/html.mjs';
import { ICONS } from './icons.mjs';

const THEME_VISUALS = {
  portrait: { icon: () => ICONS.bot(28), kicker: 'Robotics & STEM Mentor', grid: 'bg-blueprint-grid' },
  engineering: { icon: () => ICONS.wrench(26), kicker: 'Engineering Foundation', grid: 'bg-blueprint-grid' },
  sales: { icon: () => ICONS.users(26), kicker: 'People & Communication', grid: 'bg-blueprint-grid' },
  maker: { icon: () => ICONS.layers(26), kicker: '3D Design & Making', grid: 'bg-blueprint-grid' },
  edtech: { icon: () => ICONS.graduation(26), kicker: 'STEM & EdTech', grid: 'bg-blueprint-grid' },
  cinema: { icon: () => ICONS.film(26), kicker: 'Storytelling & Direction', grid: 'bg-cinema-grid' },
  robotics: { icon: () => ICONS.cpu(26), kicker: 'Robotics Lab & Builds', grid: 'bg-blueprint-grid' },
  event: { icon: () => ICONS.trophy(26), kicker: 'Flagship Innovation Event', grid: 'bg-cinema-grid' },
  project: { icon: () => ICONS.cpu(26), kicker: 'Engineering Prototype', grid: 'bg-blueprint-grid' },
  course: { icon: () => ICONS.sparkles(26), kicker: 'Custom STEM Curriculum', grid: 'bg-blueprint-grid' },
  venture: { icon: () => ICONS.rocket(26), kicker: 'Innovation Initiative', grid: 'bg-blueprint-grid' },
};

const ASPECT_CLASSES = {
  portrait: 'aspect-portrait',
  landscape: 'aspect-landscape',
  wide: 'aspect-wide',
  square: 'aspect-square',
};

export function renderPhotoSlotFallbackHtml(slot) {
  const visual = THEME_VISUALS[slot.theme] ?? THEME_VISUALS.robotics;
  return `
    <div class="photo-slot-fallback theme-${escapeHtml(slot.theme)} ${visual.grid}" role="group" aria-label="${escapeHtml(slot.alt)}">
      <div class="photo-slot-icon">${visual.icon()}</div>
      <div class="photo-slot-kicker">${escapeHtml(visual.kicker)}</div>
      <div class="photo-slot-caption">${escapeHtml(slot.caption)}</div>
    </div>
  `.trim();
}

export function renderPhotoSlotHtml(slot, options = {}) {
  const aspectClass = ASPECT_CLASSES[slot.recommendedAspect] ?? 'aspect-landscape';
  const extraClass = options.className ? ` ${escapeHtml(options.className)}` : '';
  const resolvedSrc = resolveAssetUrl(slot.path, options.baseUrl);
  const loadingAttr = options.priority ? 'eager' : 'lazy';

  if (!resolvedSrc) {
    return `<div class="photo-slot ${aspectClass}${extraClass}" data-photo-slot="${escapeHtml(slot.id)}">${renderPhotoSlotFallbackHtml(slot)}</div>`;
  }

  return `
    <div class="photo-slot ${aspectClass}${extraClass}" data-photo-slot="${escapeHtml(slot.id)}">
      <img
        class="photo-slot-img"
        src="${escapeHtml(resolvedSrc)}"
        alt="${escapeHtml(slot.alt)}"
        loading="${loadingAttr}"
        decoding="async"
      />
    </div>
  `.trim();
}

export function handlePhotoSlotError(container, slot) {
  if (!container) return;
  container.innerHTML = renderPhotoSlotFallbackHtml(slot);
}

export function renderPhotoThumbFallbackHtml(slot) {
  const visual = THEME_VISUALS[slot.theme] ?? THEME_VISUALS.robotics;
  return `<span class="photo-thumb-fallback theme-${escapeHtml(slot.theme)}" aria-hidden="true">${visual.icon()}</span>`;
}

export function handlePhotoThumbError(container, slot) {
  if (!container) return;
  container.innerHTML = renderPhotoThumbFallbackHtml(slot);
}

export function attachPhotoSlotFallbacks(root, slotsById) {
  if (!root || typeof root.querySelectorAll !== 'function') return;
  const images = root.querySelectorAll('[data-photo-slot] img.photo-slot-img');
  images.forEach((img) => {
    const container = img.closest('[data-photo-slot]');
    const slotId = container?.getAttribute('data-photo-slot');
    const slot = slotId ? slotsById.get(slotId) : null;
    if (!slot) return;

    const triggerFallback = () => handlePhotoSlotError(container, slot);
    if (img.complete && img.naturalWidth === 0) {
      triggerFallback();
    } else {
      img.addEventListener('error', triggerFallback, { once: true });
    }
  });

  const thumbImages = root.querySelectorAll('[data-photo-thumb-slot] img.photo-thumb-img');
  thumbImages.forEach((img) => {
    const container = img.closest('[data-photo-thumb-slot]');
    const slotId = container?.getAttribute('data-photo-thumb-slot');
    const slot = slotId ? slotsById.get(slotId) : null;
    if (!slot) return;

    const triggerFallback = () => handlePhotoThumbError(container, slot);
    if (img.complete && img.naturalWidth === 0) {
      triggerFallback();
    } else {
      img.addEventListener('error', triggerFallback, { once: true });
    }
  });
}

export function resolveGalleryIndex(index, length) {
  if (!Number.isInteger(length) || length <= 0) return 0;
  const numeric = Number(index);
  if (!Number.isFinite(numeric)) return 0;
  const truncated = Math.trunc(numeric);
  return ((truncated % length) + length) % length;
}

export function renderPhotoGalleryHtml(
  photos,
  { chapterId = '', label = '', activeIndex = 0, baseUrl } = {},
) {
  if (!Array.isArray(photos) || photos.length === 0) return '';
  if (photos.length === 1) {
    return renderPhotoSlotHtml(photos[0], { baseUrl });
  }

  const safeIndex = resolveGalleryIndex(activeIndex, photos.length);
  const activePhoto = photos[safeIndex];
  const groupLabel = label || 'Photo gallery';

  return `
    <div class="photo-gallery" data-photo-gallery="${escapeHtml(chapterId)}">
      <button
        type="button"
        class="photo-gallery-trigger"
        data-gallery-open="${escapeHtml(chapterId)}"
        data-gallery-index="${safeIndex}"
        aria-label="${escapeHtml(`View full-size photo: ${activePhoto.caption}`)}"
      >
        ${renderPhotoSlotHtml(activePhoto, { baseUrl })}
        <span class="photo-gallery-badge mono" aria-hidden="true">
          ${ICONS.expand(14)} ${safeIndex + 1} / ${photos.length}
        </span>
      </button>

      <div class="photo-gallery-meta">
        ${label ? `<div class="photo-gallery-label mono">${escapeHtml(label)}</div>` : ''}
        <div class="photo-gallery-caption">${escapeHtml(activePhoto.caption)}</div>
      </div>

      <div class="photo-gallery-thumbs" role="group" aria-label="${escapeHtml(groupLabel)}">
        ${photos
          .map((photo, idx) => {
            const thumbSrc = resolveAssetUrl(photo.path, baseUrl);
            const isActive = idx === safeIndex;
            const thumbInner = thumbSrc
              ? `<img
                  class="photo-thumb-img"
                  src="${escapeHtml(thumbSrc)}"
                  alt="${escapeHtml(photo.alt)}"
                  loading="lazy"
                  decoding="async"
                />`
              : renderPhotoThumbFallbackHtml(photo);
            return `
              <button
                type="button"
                class="photo-thumb"
                data-photo-thumb-slot="${escapeHtml(photo.id)}"
                data-gallery-chapter="${escapeHtml(chapterId)}"
                data-gallery-thumb="${idx}"
                aria-pressed="${isActive ? 'true' : 'false'}"
                aria-label="${escapeHtml(`Show photo ${idx + 1} of ${photos.length}: ${photo.caption}`)}"
              >
                ${thumbInner}
              </button>
            `.trim();
          })
          .join('')}
      </div>
    </div>
  `.trim();
}
