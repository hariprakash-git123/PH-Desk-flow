import { env } from '@/config/env';

/**
 * Central HTTP client for the PH Remote API.
 *
 * Session model (matches PH-Backend/src/modules/auth/auth.routes.ts):
 *  - Access token (15 min) is returned in JSON and kept ONLY in memory here. It is never written to storage.
 *  - Refresh token is an HttpOnly, SameSite=Strict cookie on /api/v1/auth that JavaScript cannot read.
 *  - Cookie-authenticated calls (refresh, logout) need the double-submit CSRF header X-CSRF-Token, copied
 *    from the readable `ph_csrf` cookie. That cookie is host-only, so the API must be same-origin.
 *  - A 401 on an authenticated call triggers one shared refresh attempt; if it fails the session is over.
 */

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly requestId: string | undefined;
  constructor(status: number, code: string, message: string, requestId?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.requestId = requestId;
  }
  get isNetwork() {
    return this.code === 'NETWORK_ERROR';
  }
}

interface Envelope<T> {
  ok?: boolean;
  data?: T;
  meta?: Record<string, unknown>;
  error?: { code?: string; message?: string; requestId?: string };
}

export interface ApiResult<T> {
  data: T;
  meta: Record<string, unknown> | undefined;
}

type RefreshHandler = () => Promise<string | null>;

let accessToken: string | null = null;
let refreshHandler: RefreshHandler | null = null;
let sessionExpiredHandler: (() => void) | null = null;

export const tokenStore = {
  get: () => accessToken,
  set: (token: string | null) => {
    accessToken = token;
  },
};

/** Registered by AuthProvider so the client can renew the access token and report an ended session. */
export function configureAuthHandlers(handlers: { refresh: RefreshHandler; onSessionExpired: () => void }) {
  refreshHandler = handlers.refresh;
  sessionExpiredHandler = handlers.onSessionExpired;
}

export function readCsrfCookie(): string | null {
  if (typeof document === 'undefined') return null;
  const entry = document.cookie.split('; ').find((c) => c.startsWith('ph_csrf='));
  return entry ? decodeURIComponent(entry.slice('ph_csrf='.length)) : null;
}

const MUTATING = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined | null>;
  signal?: AbortSignal;
  /** Attach the in-memory access token and retry once after a refresh on 401. Default true. */
  auth?: boolean;
}

function buildUrl(path: string, query?: RequestOptions['query']) {
  const url = `${env.apiBaseUrl}${path.startsWith('/') ? path : `/${path}`}`;
  if (!query) return url;
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) if (v !== undefined && v !== null && v !== '') params.set(k, String(v));
  const qs = params.toString();
  return qs ? `${url}?${qs}` : url;
}

async function send<T>(path: string, opts: RequestOptions, token: string | null): Promise<ApiResult<T>> {
  const method = opts.method ?? 'GET';
  const headers = new Headers({ accept: 'application/json' });
  if (opts.body !== undefined) headers.set('content-type', 'application/json');
  if (token) headers.set('authorization', `Bearer ${token}`);
  if (MUTATING.has(method)) {
    const csrf = readCsrfCookie();
    if (csrf) headers.set('x-csrf-token', csrf);
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path, opts.query), {
      method,
      headers,
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
      credentials: 'same-origin',
      signal: opts.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    throw new ApiError(0, 'NETWORK_ERROR', 'The DeskFlow service could not be reached. Check your connection and try again.');
  }

  const body = (await response.json().catch(() => null)) as Envelope<T> | null;
  if (!response.ok || body?.ok === false) {
    const fallback =
      response.status === 502 || response.status === 503 || response.status === 504
        ? 'The DeskFlow service is temporarily unavailable. Please try again shortly.'
        : `Request failed (${response.status}).`;
    throw new ApiError(response.status, body?.error?.code ?? 'REQUEST_FAILED', body?.error?.message ?? fallback, body?.error?.requestId);
  }
  if (!body || !('data' in body)) {
    throw new ApiError(response.status, 'INVALID_RESPONSE', 'The service returned an unexpected response.');
  }
  return { data: body.data as T, meta: body.meta };
}

let refreshing: Promise<string | null> | null = null;
function refreshOnce(): Promise<string | null> {
  if (!refreshHandler) return Promise.resolve(null);
  refreshing ??= refreshHandler().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

export async function requestWithMeta<T>(path: string, opts: RequestOptions = {}): Promise<ApiResult<T>> {
  const useAuth = opts.auth !== false;
  try {
    return await send<T>(path, opts, useAuth ? accessToken : null);
  } catch (err) {
    if (!(useAuth && err instanceof ApiError && err.status === 401)) throw err;
    const renewed = await refreshOnce();
    if (!renewed) {
      sessionExpiredHandler?.();
      throw new ApiError(401, 'SESSION_EXPIRED', 'Your session has ended. Please sign in again.');
    }
    return send<T>(path, opts, renewed);
  }
}

export async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  return (await requestWithMeta<T>(path, opts)).data;
}

/** Human-friendly message for any thrown value. */
export function errorMessage(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (err instanceof ApiError) return err.message;
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}
