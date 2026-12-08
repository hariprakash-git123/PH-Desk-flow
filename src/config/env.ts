/**
 * Typed access to build-time configuration. Only VITE_* variables are bundled, and none of them are secrets.
 * Every optional value is normalized to `null` so components can render an honest "not configured" state.
 */
const raw = import.meta.env;

function optional(value: string | undefined): string | null {
  const v = value?.trim();
  return v ? v : null;
}

/** Accept only http(s) or root-relative URLs from configuration, so a typo cannot inject a javascript: link. */
function optionalUrl(value: string | undefined): string | null {
  const v = optional(value);
  if (!v) return null;
  if (v.startsWith('/') && !v.startsWith('//')) return v;
  try {
    const u = new URL(v);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : null;
  } catch {
    return null;
  }
}

export interface DownloadConfig {
  url: string | null;
  version: string | null;
  fileSize: string | null;
  sha256: string | null;
}

export const env = {
  apiBaseUrl: (optional(raw.VITE_API_BASE_URL) ?? '/api/v1').replace(/\/+$/, ''),
  siteUrl: optionalUrl(raw.VITE_SITE_URL)?.replace(/\/+$/, '') ?? null,
  ogImageUrl: optionalUrl(raw.VITE_OG_IMAGE_URL),
  contactEndpoint: optionalUrl(raw.VITE_CONTACT_ENDPOINT),
  contactEmail: optional(raw.VITE_CONTACT_EMAIL),
  companyLegalName: optional(raw.VITE_COMPANY_LEGAL_NAME),
  companyAddress: optional(raw.VITE_COMPANY_ADDRESS),
  downloads: {
    business: {
      url: optionalUrl(raw.VITE_BUSINESS_DOWNLOAD_URL),
      version: optional(raw.VITE_BUSINESS_VERSION),
      fileSize: optional(raw.VITE_BUSINESS_FILE_SIZE),
      sha256: optional(raw.VITE_BUSINESS_SHA256),
    } satisfies DownloadConfig,
    streamer: {
      url: optionalUrl(raw.VITE_STREAMER_DOWNLOAD_URL),
      version: optional(raw.VITE_STREAMER_VERSION),
      fileSize: optional(raw.VITE_STREAMER_FILE_SIZE),
      sha256: optional(raw.VITE_STREAMER_SHA256),
    } satisfies DownloadConfig,
  },
  isDev: raw.DEV,
} as const;
