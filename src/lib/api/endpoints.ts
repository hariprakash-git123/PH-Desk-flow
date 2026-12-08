import { env } from '@/config/env';
import { ApiError, request, requestWithMeta } from './client';
import type {
  Accepted,
  AuditLog,
  AuthSession,
  Device,
  DeviceListQuery,
  DevicePermission,
  DeviceUpdate,
  Downloads,
  AccessMode,
  InviteInput,
  Me,
  Member,
  OrgRole,
  Session,
  SessionEvent,
  SessionPage,
  SubscriptionOverview,
  SubscriptionRecord,
} from './types';

/**
 * Every PH Remote endpoint the website uses, in one place. Each function maps 1:1 to a route that exists in
 * PH-Backend today (see docs/API_INTEGRATION.md). Nothing here simulates a response.
 */

export const authApi = {
  login: (input: { email: string; password: string }) =>
    request<AuthSession>('/auth/login', { method: 'POST', body: input, auth: false }),
  register: (input: { name: string; email: string; password: string; organizationName?: string }) =>
    request<Accepted>('/auth/register', { method: 'POST', body: input, auth: false }),
  verifyEmail: (token: string) => request<{ verified: true }>('/auth/verify-email', { method: 'POST', body: { token }, auth: false }),
  forgotPassword: (email: string) => request<Accepted>('/auth/forgot-password', { method: 'POST', body: { email }, auth: false }),
  resetPassword: (token: string, password: string) =>
    request<{ reset: true }>('/auth/reset-password', { method: 'POST', body: { token, password }, auth: false }),
  /** Cookie + CSRF. Never retried through the 401 handler (auth: false). */
  refresh: () => request<AuthSession>('/auth/refresh', { method: 'POST', auth: false }),
  logout: () => request<{ loggedOut: true }>('/auth/logout', { method: 'POST', auth: false }),
  logoutAll: () => request<{ loggedOut: true }>('/auth/logout-all', { method: 'POST' }),
  me: () => request<Me>('/auth/me'),
};

export const devicesApi = {
  list: (q: DeviceListQuery = {}, signal?: AbortSignal) =>
    request<Device[]>('/devices', {
      query: { q: q.q, status: q.status, os: q.os, includeRevoked: q.includeRevoked ? 'true' : undefined },
      signal,
    }),
  get: (id: string, signal?: AbortSignal) => request<Device>(`/devices/${encodeURIComponent(id)}`, { signal }),
  update: (id: string, patch: DeviceUpdate) => request<Device>(`/devices/${encodeURIComponent(id)}`, { method: 'PATCH', body: patch }),
  /** Revokes the computer: its credentials stop working and it leaves the list. */
  remove: (id: string) => request<{ removed: true }>(`/devices/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  permissions: (id: string, signal?: AbortSignal) => request<DevicePermission[]>(`/devices/${encodeURIComponent(id)}/permissions`, { signal }),
  grant: (id: string, input: { userId: string; accessMode: AccessMode }) =>
    request<{ id: string }>(`/devices/${encodeURIComponent(id)}/permissions`, { method: 'POST', body: input }),
  revokeGrant: (id: string, permissionId: string) =>
    request<{ revoked: true }>(`/devices/${encodeURIComponent(id)}/permissions/${encodeURIComponent(permissionId)}`, { method: 'DELETE' }),
};

export const sessionsApi = {
  list: (page = 1, pageSize = 25, signal?: AbortSignal) => request<SessionPage>('/sessions', { query: { page, pageSize }, signal }),
  get: (id: string, signal?: AbortSignal) => request<Session>(`/sessions/${encodeURIComponent(id)}`, { signal }),
  events: (id: string, signal?: AbortSignal) => request<SessionEvent[]>(`/sessions/${encodeURIComponent(id)}/events`, { signal }),
  terminate: (id: string) => request<{ id: string; status: 'ended' }>(`/sessions/${encodeURIComponent(id)}/terminate`, { method: 'POST' }),
  // Starting a session (POST /sessions) and the viewer ticket are intentionally not exposed: the website has no
  // WebRTC viewer. Remote control happens in PH Business. See docs/API_INTEGRATION.md → "Remote sessions".
};

export const auditApi = {
  list: async (opts: { limit?: number; before?: string; action?: string } = {}, signal?: AbortSignal) => {
    const { data, meta } = await requestWithMeta<AuditLog[]>('/audit-logs', { query: { limit: opts.limit ?? 50, before: opts.before, action: opts.action }, signal });
    return { items: data, nextBefore: typeof meta?.nextBefore === 'string' ? meta.nextBefore : null };
  },
};

export const teamApi = {
  members: (signal?: AbortSignal) => request<Member[]>('/organizations/current/members', { signal }),
  invite: (input: InviteInput) => request<unknown>('/organizations/current/members', { method: 'POST', body: input }),
  changeRole: (userId: string, role: OrgRole) =>
    request<{ userId: string; role: OrgRole }>(`/organizations/current/members/${encodeURIComponent(userId)}`, { method: 'PATCH', body: { role } }),
  remove: (userId: string) => request<{ removed: true }>(`/organizations/current/members/${encodeURIComponent(userId)}`, { method: 'DELETE' }),
};

export const accountApi = {
  updateName: (userId: string, name: string) =>
    request<{ id: string; name: string; email: string }>(`/users/${encodeURIComponent(userId)}`, { method: 'PATCH', body: { name } }),
  renameOrganization: (orgId: string, name: string) =>
    request<{ id: string; name: string }>(`/organizations/${encodeURIComponent(orgId)}`, { method: 'PATCH', body: { name } }),
};

export const billingApi = {
  current: (signal?: AbortSignal) => request<SubscriptionOverview>('/subscriptions/current', { signal }),
  history: (signal?: AbortSignal) => request<SubscriptionRecord[]>('/subscriptions', { signal }),
};

export const downloadsApi = {
  get: (signal?: AbortSignal) => request<Downloads>('/downloads', { signal }),
};

/**
 * Contact form. The PH Remote backend has no contact endpoint; the website posts to VITE_CONTACT_ENDPOINT when
 * one is configured and reports success ONLY on a 2xx answer.
 */
export interface ContactInput {
  name: string;
  email: string;
  company: string;
  subject: string;
  message: string;
}
export const contactApi = {
  isConfigured: () => env.contactEndpoint !== null,
  send: async (input: ContactInput): Promise<void> => {
    if (!env.contactEndpoint) throw new ApiError(0, 'NOT_CONFIGURED', 'The contact form is not connected to a mail service yet.');
    let res: Response;
    try {
      res = await fetch(env.contactEndpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify(input),
      });
    } catch {
      throw new ApiError(0, 'NETWORK_ERROR', 'Your message could not be sent because the service is unreachable. Please try again.');
    }
    if (!res.ok) {
      const body = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
      throw new ApiError(res.status, 'CONTACT_FAILED', body?.error?.message ?? `Your message was not sent (error ${res.status}). Please try again.`);
    }
  },
};
