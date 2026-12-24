import {
  PROFILE,
  MENTORING_TRACKS,
  HOW_IT_WORKS_STEPS,
  ENQUIRY_FOCUS_OPTIONS,
} from '../data/portfolio.mjs';
import {
  VISITOR_TYPES,
  STUDENT_GRADES,
  validateEnquiry,
  formatEnquiryMessage,
  buildWhatsAppUrl,
  buildMailtoUrl,
  toggleFocusSelection,
  selectTrackFocus,
} from '../lib/enquiry.mjs';
import { escapeHtml } from '../lib/html.mjs';
import { ICONS } from '../components/icons.mjs';

export function submitEnquiryAction({
  channel,
  state,
  openExternal = (url) => window.open(url, '_blank', 'noopener,noreferrer'),
  openMailto = (url) => {
    window.location.href = url;
  },
}) {
  const validation = validateEnquiry(state);
  if (!validation.valid) {
    return { ok: false, errors: validation.errors };
  }

  if (channel === 'whatsapp') {
    const url = buildWhatsAppUrl(state);
    openExternal(url);
    return { ok: true, errors: {}, url };
  }

  const url = buildMailtoUrl(state);
  openMailto(url);
  return { ok: true, errors: {}, url };
}

export function clearFieldErrorsOnEdit(errors = {}, field, value) {
  if (field === 'name' && String(value ?? '').trim().length > 0) {
    const next = { ...errors };
    delete next.name;
    return next;
  }
  return errors;
}

export async function copyEnquiryMessage(
  text,
  {
    clipboardWrite = typeof navigator !== 'undefined' && navigator.clipboard?.writeText
      ? (value) => navigator.clipboard.writeText(value)
      : null,
    fallbackCopy = (value) => {
      if (typeof document === 'undefined' || !document.body) return false;
      const temp = document.createElement('textarea');
      temp.value = value;
      temp.setAttribute('readonly', '');
      temp.style.position = 'fixed';
      temp.style.top = '-9999px';
      temp.style.left = '-9999px';
      document.body.appendChild(temp);
      temp.select();
      let copied = false;
      try {
        copied = document.execCommand('copy');
      } catch {
        copied = false;
      }
      temp.remove();
      return Boolean(copied);
    },
  } = {},
) {
  if (typeof clipboardWrite === 'function') {
    try {
      await clipboardWrite(text);
      return { ok: true };
    } catch {
      // Fall through to execCommand fallback
    }
  }
  try {
    return { ok: Boolean(fallbackCopy(text)) };
  } catch {
    return { ok: false };
  }
}

export function renderClassesPageHtml({ formState, errors = {}, copied = false }) {
  const showGrade = formState.visitorType !== 'Colleague / School';
  const previewText = formatEnquiryMessage(formState);

  return `
    <section class="section-tight bg-blueprint-grid" style="border-bottom:1px solid var(--border);">
      <div class="container">
        <span class="eyebrow">${ICONS.graduation(15)} Students, Parents &amp; Schools</span>
        <h1 class="page-title">Robotics Classes &amp; Project Mentoring</h1>
        <p class="lead">
          Structured, hands-on mentoring for Grades 4–12 in robotics, Autodesk Fusion 360, VR simulation, and competition preparation—built on 300+ students trained and WRO &amp; H2GP coaching experience.
        </p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div style="display:flex;flex-wrap:wrap;align-items:end;justify-content:space-between;gap:1rem;">
          <div>
            <h2 class="section-title">Learning &amp; Mentoring Tracks</h2>
            <p style="color:var(--ink-muted);margin-top:0.35rem;">Pick any track to pre-fill your enquiry below.</p>
          </div>
          <span class="badge badge-teal">Grades 4–12 · Chennai</span>
        </div>

        <div class="grid-2" style="margin-top:1.5rem;">
          ${MENTORING_TRACKS.map(
            (track) => `
              <article class="card card-interactive" style="display:flex;flex-direction:column;justify-content:space-between;gap:1.1rem;">
                <div>
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:0.75rem;flex-wrap:wrap;">
                    <span class="badge badge-amber">${escapeHtml(track.grades)}</span>
                    <span class="mono" style="font-size:0.76rem;color:var(--ink-subtle);">${escapeHtml(track.enquiryFocus)}</span>
                  </div>
                  <h3 style="font-size:1.3rem;margin-top:0.85rem;">${escapeHtml(track.title)}</h3>
                  <p style="color:var(--ink-muted);margin-top:0.55rem;font-size:0.95rem;">${escapeHtml(track.summary)}</p>
                  <div class="badge-row" style="margin-top:1rem;">
                    ${track.topics.map((t) => `<span class="badge">${escapeHtml(t)}</span>`).join('')}
                  </div>
                </div>
                <div>
                  <button
                    type="button"
                    class="btn btn-secondary btn-sm"
                    data-select-track="${escapeHtml(track.enquiryFocus)}"
                  >
                    Enquire about this track ${ICONS.arrowRight(15)}
                  </button>
                </div>
              </article>
            `,
          ).join('')}
        </div>
      </div>
    </section>

    <section class="section-tight section-warm">
      <div class="container">
        <h2 class="section-title">How Mentoring Works</h2>
        <div class="grid-3" style="margin-top:1.35rem;">
          ${HOW_IT_WORKS_STEPS.map(
            (item) => `
              <div class="card">
                <div class="pipeline-num">STEP 0${item.step}</div>
                <h3 style="font-size:1.1rem;margin-top:0.45rem;">${escapeHtml(item.title)}</h3>
                <p style="color:var(--ink-muted);margin-top:0.45rem;font-size:0.92rem;">${escapeHtml(item.detail)}</p>
              </div>
            `,
          ).join('')}
        </div>
      </div>
    </section>

    <section class="section" id="enquiry" style="scroll-margin-top:88px;">
      <div class="container">
        <span class="eyebrow eyebrow-amber">${ICONS.message(15)} Direct Enquiry — Zero Forms Lost</span>
        <h2 class="section-title" style="margin-top:0.75rem;">Send a Robotics Class or Project Mentoring Enquiry</h2>
        <p style="color:var(--ink-muted);margin-top:0.45rem;max-width:62ch;">
          Fill in a few quick details to generate a ready-to-send message—then send it straight to Aravinthan on WhatsApp or Email.
        </p>

        <div class="enquiry-layout" style="margin-top:1.75rem;">
          <div class="card">
            <div class="form-group">
              <label class="form-label" for="enquiry-name">Your Name *</label>
              <input
                id="enquiry-name"
                type="text"
                class="form-input"
                placeholder="e.g., Priya (Parent of Arjun) or Karthik"
                value="${escapeHtml(formState.name)}"
                data-enquiry-name
              />
              ${errors.name ? `<div class="form-error" data-error-field="name" role="alert">${escapeHtml(errors.name)}</div>` : ''}
            </div>

            <div class="form-group">
              <span class="form-label">I am a...</span>
              <div class="filter-bar" role="group" aria-label="Visitor type">
                ${VISITOR_TYPES.map(
                  (type) => `
                    <button
                      type="button"
                      class="filter-pill"
                      data-visitor-type="${escapeHtml(type)}"
                      aria-pressed="${formState.visitorType === type ? 'true' : 'false'}"
                    >
                      ${escapeHtml(type)}
                    </button>
                  `,
                ).join('')}
              </div>
            </div>

            ${
              showGrade
                ? `
              <div class="form-group">
                <span class="form-label">Student Grade</span>
                <div class="filter-bar" role="group" aria-label="Student grade">
                  ${STUDENT_GRADES.map(
                    (grade) => `
                      <button
                        type="button"
                        class="filter-pill"
                        data-student-grade="${escapeHtml(grade)}"
                        aria-pressed="${formState.grade === grade ? 'true' : 'false'}"
                      >
                        ${escapeHtml(grade)}
                      </button>
                    `,
                  ).join('')}
                </div>
              </div>
            `
                : ''
            }

            <div class="form-group">
              <span class="form-label">What are you enquiring about? *</span>
              <div class="filter-bar" role="group" aria-label="Enquiry focus">
                ${ENQUIRY_FOCUS_OPTIONS.map((focus) => {
                  const selected = formState.focuses.includes(focus);
                  return `
                    <button
                      type="button"
                      class="filter-pill"
                      data-focus-option="${escapeHtml(focus)}"
                      aria-pressed="${selected ? 'true' : 'false'}"
                    >
                      ${escapeHtml(focus)}
                    </button>
                  `;
                }).join('')}
              </div>
              ${errors.focuses ? `<div class="form-error" data-error-field="focuses" role="alert">${escapeHtml(errors.focuses)}</div>` : ''}
            </div>

            <div class="form-group" style="margin-bottom:0.5rem;">
              <label class="form-label" for="enquiry-note">Short Note or Project Idea (optional)</label>
              <textarea
                id="enquiry-note"
                rows="3"
                class="form-textarea"
                placeholder="Share your student's interests, competition timeline (WRO / H2GP / school fair), or preferred days..."
                data-enquiry-note
              >${escapeHtml(formState.note)}</textarea>
            </div>

            <div style="display:flex;flex-wrap:wrap;gap:0.75rem;margin-top:1.35rem;">
              <button type="button" class="btn btn-whatsapp" data-send-whatsapp>
                ${ICONS.message(18)} Send on WhatsApp
              </button>
              <button type="button" class="btn btn-primary" data-send-email>
                ${ICONS.mail(18)} Send via Email
              </button>
              <button type="button" class="btn btn-secondary" data-copy-message>
                ${ICONS.copy(17)} <span data-copy-label>${copied ? 'Copied!' : 'Copy Message'}</span>
              </button>
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:1.25rem;">
            <div class="card">
              <div class="mono" style="font-size:0.75rem;font-weight:600;color:var(--teal-dark);text-transform:uppercase;letter-spacing:0.06em;">
                Live Message Preview
              </div>
              <pre class="preview-box" style="margin-top:0.75rem;margin-bottom:0;" data-testid="enquiry-preview">${escapeHtml(previewText)}</pre>
            </div>

            <div class="card">
              <h3 style="font-size:1.1rem;">Direct Contact</h3>
              <p style="font-size:0.88rem;color:var(--ink-muted);margin-top:0.35rem;">
                Prefer reaching out directly? Use any channel below.
              </p>
              <div class="contact-list">
                <a class="contact-row" href="https://wa.me/${escapeHtml(PROFILE.whatsappDigits)}" target="_blank" rel="noopener noreferrer">
                  ${ICONS.phone(18)} <span>${escapeHtml(PROFILE.phoneDisplay)} (WhatsApp / Call)</span>
                </a>
                <a class="contact-row" href="mailto:${escapeHtml(PROFILE.email)}">
                  ${ICONS.mail(18)} <span>${escapeHtml(PROFILE.email)}</span>
                </a>
                <a class="contact-row" href="${escapeHtml(PROFILE.linkedinUrl)}" target="_blank" rel="noopener noreferrer">
                  ${ICONS.external(18)} <span>LinkedIn Profile</span>
                </a>
                <div class="contact-row" style="cursor:default;">
                  ${ICONS.mapPin(18)} <span>${escapeHtml(PROFILE.location)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `.trim();
}

export function bindClassesPageEvents(root, { getState, setState, rerender }) {
  const updatePreviewOnly = (field, value) => {
    const current = getState();
    const nextFormState = { ...current.formState, [field]: value };
    const nextErrors = clearFieldErrorsOnEdit(current.errors, field, value);
    setState({ formState: nextFormState, errors: nextErrors, copied: false });

    const preview = root.querySelector('[data-testid="enquiry-preview"]');
    if (preview) {
      preview.textContent = formatEnquiryMessage(nextFormState);
    }
    if (!nextErrors.name) {
      root.querySelector('[data-error-field="name"]')?.remove();
    }
    const copyLabel = root.querySelector('[data-copy-label]');
    if (copyLabel) {
      copyLabel.textContent = 'Copy Message';
    }
  };

  const nameInput = root.querySelector('[data-enquiry-name]');
  if (nameInput) {
    nameInput.addEventListener('input', (e) => updatePreviewOnly('name', e.target.value));
  }

  const noteInput = root.querySelector('[data-enquiry-note]');
  if (noteInput) {
    noteInput.addEventListener('input', (e) => updatePreviewOnly('note', e.target.value));
  }

  root.querySelectorAll('[data-visitor-type]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const current = getState();
      const val = btn.getAttribute('data-visitor-type');
      setState({
        ...current,
        formState: { ...current.formState, visitorType: val },
        copied: false,
      });
      rerender(`[data-visitor-type="${CSS.escape(val)}"]`);
    });
  });

  root.querySelectorAll('[data-student-grade]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const current = getState();
      const val = btn.getAttribute('data-student-grade');
      setState({
        ...current,
        formState: { ...current.formState, grade: val },
        copied: false,
      });
      rerender(`[data-student-grade="${CSS.escape(val)}"]`);
    });
  });

  root.querySelectorAll('[data-focus-option]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const current = getState();
      const focus = btn.getAttribute('data-focus-option');
      const nextErrors = { ...current.errors };
      delete nextErrors.focuses;
      setState({
        ...current,
        formState: toggleFocusSelection(current.formState, focus),
        errors: nextErrors,
        copied: false,
      });
      rerender(`[data-focus-option="${CSS.escape(focus)}"]`);
    });
  });

  root.querySelectorAll('[data-select-track]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const current = getState();
      const focus = btn.getAttribute('data-select-track');
      const nextErrors = { ...current.errors };
      delete nextErrors.focuses;
      setState({
        ...current,
        formState: selectTrackFocus(current.formState, focus),
        errors: nextErrors,
        copied: false,
      });
      rerender('#enquiry-name');
      const section = document.getElementById('enquiry');
      section?.scrollIntoView?.({ behavior: 'smooth' });
    });
  });

  const waBtn = root.querySelector('[data-send-whatsapp]');
  if (waBtn) {
    waBtn.addEventListener('click', () => {
      const current = getState();
      const result = submitEnquiryAction({ channel: 'whatsapp', state: current.formState });
      if (!result.ok) {
        setState({ ...current, errors: result.errors });
        rerender(result.errors.name ? '#enquiry-name' : '[data-send-whatsapp]');
      }
    });
  }

  const emailBtn = root.querySelector('[data-send-email]');
  if (emailBtn) {
    emailBtn.addEventListener('click', () => {
      const current = getState();
      const result = submitEnquiryAction({ channel: 'email', state: current.formState });
      if (!result.ok) {
        setState({ ...current, errors: result.errors });
        rerender(result.errors.name ? '#enquiry-name' : '[data-send-email]');
      }
    });
  }

  const copyBtn = root.querySelector('[data-copy-message]');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const text = formatEnquiryMessage(getState().formState);
      const res = await copyEnquiryMessage(text);
      if (res.ok) {
        const latest = getState();
        setState({ ...latest, copied: true });
        rerender('[data-copy-message]');
      }
    });
  }
}
