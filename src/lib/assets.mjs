/**
 * Resolves a relative asset path (e.g. "photos/portrait.jpg") against the configured
 * deployment base path (e.g. "/", "/aravinthan-portfolio/", or "./").
 */
export function resolveAssetUrl(relativePath, baseUrl = getRuntimeBaseUrl()) {
  const cleanedPath = String(relativePath ?? '').trim().replace(/^\/+/, '');
  if (!cleanedPath) {
    return '';
  }

  const rawBase = String(baseUrl ?? '/').trim() || '/';
  const normalizedBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  return `${normalizedBase}${cleanedPath}`;
}

export function getRuntimeBaseUrl() {
  if (typeof window !== 'undefined' && typeof window.__APP_BASE_PATH__ === 'string') {
    return window.__APP_BASE_PATH__;
  }
  return '/';
}
