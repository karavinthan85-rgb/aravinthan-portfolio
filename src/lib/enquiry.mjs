import { PROFILE } from '../data/portfolio.mjs';

export const VISITOR_TYPES = ['Parent', 'Student', 'Colleague / School'];
export const STUDENT_GRADES = ['Grades 4–5', 'Grades 6–8', 'Grades 9–12', 'College / Other'];

export function createDefaultEnquiryState() {
  return {
    name: '',
    visitorType: 'Parent',
    grade: 'Grades 6–8',
    focuses: ['Robotics Classes'],
    note: '',
  };
}

export function toggleFocusSelection(state, focus) {
  const exists = state.focuses.includes(focus);
  const focuses = exists
    ? state.focuses.filter((item) => item !== focus)
    : [...state.focuses, focus];
  return { ...state, focuses };
}

export function selectTrackFocus(state, focus) {
  if (state.focuses.includes(focus)) {
    return state;
  }
  return { ...state, focuses: [...state.focuses, focus] };
}

export function validateEnquiry(state) {
  const errors = {};
  if (!String(state.name ?? '').trim()) {
    errors.name = 'Please enter your name so Aravinthan knows who is reaching out.';
  }
  if (!Array.isArray(state.focuses) || state.focuses.length === 0) {
    errors.focuses = 'Select at least one topic you would like to enquire about.';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function formatEnquiryMessage(state) {
  const name = String(state.name ?? '').trim() || '[Your Name]';
  const visitorType = state.visitorType || 'Parent';
  const topics =
    Array.isArray(state.focuses) && state.focuses.length > 0
      ? state.focuses.join(', ')
      : '[Select a topic]';
  const lines = [
    'Hello Aravinthan,',
    '',
    `My name is ${name} (${visitorType}).`,
  ];

  if (visitorType !== 'Colleague / School' && state.grade) {
    lines.push(`Student Grade: ${state.grade}`);
  }

  lines.push(`Enquiry Focus: ${topics}`);

  const trimmedNote = String(state.note ?? '').trim();
  if (trimmedNote) {
    lines.push(`Notes / Project Idea: ${trimmedNote}`);
  }

  lines.push('', 'Looking forward to connecting!');
  return lines.join('\n');
}

export function buildWhatsAppUrl(state) {
  const text = formatEnquiryMessage(state);
  return `https://wa.me/${PROFILE.whatsappDigits}?text=${encodeURIComponent(text)}`;
}

export function buildMailtoUrl(state) {
  const name = String(state.name ?? '').trim() || 'Portfolio Visitor';
  const focusSummary =
    Array.isArray(state.focuses) && state.focuses.length > 0
      ? state.focuses[0]
      : 'Robotics & Mentoring';
  const subject = `Enquiry: ${focusSummary} — ${name}`;
  const body = formatEnquiryMessage(state);
  return `mailto:${PROFILE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
