export function manageScroll({ hash = '', doc = globalThis.document, win = globalThis.window } = {}) {
  const cleanHash = String(hash ?? '').replace(/^#/, '').trim();
  if (cleanHash && doc && typeof doc.getElementById === 'function') {
    const target = doc.getElementById(cleanHash);
    if (target && typeof target.scrollIntoView === 'function') {
      target.scrollIntoView({ behavior: 'smooth' });
      return;
    }
  }
  if (win && typeof win.scrollTo === 'function') {
    win.scrollTo({ top: 0, behavior: 'auto' });
  }
}
