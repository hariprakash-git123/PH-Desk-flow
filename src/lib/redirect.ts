/** Allow only same-site, absolute paths as post-login destinations (no open redirects). */
export function safeNext(raw: string | null, fallback = '/app', origin: string = window.location.origin): string {
  if (!raw) return fallback;
  try {
    const decoded = decodeURIComponent(raw);
    if (!decoded.startsWith('/') || decoded.startsWith('//') || decoded.startsWith('/\\')) return fallback;
    const url = new URL(decoded, origin);
    if (url.origin !== origin) return fallback;
    return url.pathname + url.search + url.hash;
  } catch {
    return fallback;
  }
}

