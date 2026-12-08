import type { DeviceStatus, OrgRole, OsType, SessionStatus } from './api/types';

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

const dateTime = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });
const dateOnly = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });
const relative = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });

function parse(value: string | null | undefined): Date | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function formatDateTime(value: string | null | undefined, empty = '—'): string {
  const d = parse(value);
  return d ? dateTime.format(d) : empty;
}

export function formatDate(value: string | null | undefined, empty = '—'): string {
  const d = parse(value);
  return d ? dateOnly.format(d) : empty;
}

export function formatRelative(value: string | null | undefined, empty = 'Never'): string {
  const d = parse(value);
  if (!d) return empty;
  const seconds = Math.round((d.getTime() - Date.now()) / 1000);
  const abs = Math.abs(seconds);
  if (abs < 45) return 'just now';
  if (abs < 3600) return relative.format(Math.round(seconds / 60), 'minute');
  if (abs < 86400) return relative.format(Math.round(seconds / 3600), 'hour');
  if (abs < 86400 * 30) return relative.format(Math.round(seconds / 86400), 'day');
  return dateOnly.format(d);
}

/** Duration between two instants; open sessions measure to now. */
export function formatDuration(start: string | null | undefined, end: string | null | undefined): string {
  const s = parse(start);
  if (!s) return '—';
  const e = parse(end) ?? new Date();
  let secs = Math.max(0, Math.round((e.getTime() - s.getTime()) / 1000));
  const h = Math.floor(secs / 3600);
  secs -= h * 3600;
  const m = Math.floor(secs / 60);
  const sec = secs - m * 60;
  if (h) return `${h}h ${m}m`;
  if (m) return `${m}m ${sec}s`;
  return `${sec}s`;
}

export const OS_LABEL: Record<OsType, string> = { windows: 'Windows', macos: 'macOS', linux: 'Linux' };

export const DEVICE_STATUS_LABEL: Record<DeviceStatus, string> = {
  online: 'Online',
  offline: 'Offline',
  pending: 'Pending',
  disabled: 'Disabled',
  revoked: 'Removed',
};

export const SESSION_STATUS_LABEL: Record<SessionStatus, string> = {
  connecting: 'Connecting',
  active: 'Active',
  rejected: 'Rejected',
  ended: 'Ended',
  expired: 'Expired',
  failed: 'Failed',
};

export const ROLE_LABEL: Record<OrgRole, string> = { owner: 'Owner', admin: 'Admin', technician: 'Technician', user: 'User' };

export const isOpenSession = (status: SessionStatus) => status === 'connecting' || status === 'active';

/** "session.terminate" → "Session terminate"; keeps unknown actions readable without inventing labels. */
const ACTION_LABEL: Record<string, string> = {
  'auth.login': 'Signed in',
  'auth.logout': 'Signed out',
  'session.create': 'Requested a remote session',
  'session.terminate': 'Ended a remote session',
  'session.superseded': 'Session replaced by a new connection',
  'session.signaling_ticket': 'Opened a viewer connection',
  'session.created': 'Session created',
  'session.terminated': 'Session terminated',
  'member.invite': 'Invited a team member',
  'member.role_change': 'Changed a member role',
  'member.remove': 'Removed a team member',
  'user.update': 'Updated a profile',
  'user.disable': 'Disabled a user',
  'organization.update': 'Renamed the organization',
  'organization.create': 'Created an organization',
  'subscription.cancel': 'Cancelled a subscription',
  'device.auth_failed': 'Device authentication failed',
};
export function actionLabel(action: string): string {
  if (ACTION_LABEL[action]) return ACTION_LABEL[action];
  const text = action.replace(/[._]/g, ' ').trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1]?.[0] ?? '' : '')).toUpperCase() || '?';
}
