/**
 * Response shapes of the PH Remote backend (PH-Backend, Express, /api/v1), mirrored from its route handlers.
 * Keep in sync with PH-Backend/src/modules/** — see docs/API_INTEGRATION.md for the source of each type.
 * Dates arrive as ISO strings.
 */

export type OrgRole = 'owner' | 'admin' | 'technician' | 'user';
export type PlatformRole = 'super_admin' | 'support_admin';
export type UserStatus = 'pending' | 'active' | 'suspended' | 'deleted';
export type OsType = 'windows' | 'linux' | 'macos';
export type DeviceStatus = 'pending' | 'online' | 'offline' | 'disabled' | 'revoked';
export type DeviceAccess = 'owner' | 'admin' | 'view_only' | 'full_control';
export type AccessMode = 'view_only' | 'full_control';
export type SessionType = 'attended' | 'unattended';
/** One-click connect: authorized sessions start in "connecting". "rejected" remains only on historical rows. */
export type SessionStatus = 'connecting' | 'active' | 'rejected' | 'ended' | 'expired' | 'failed';
export type SubscriptionStatus = 'trialing' | 'active' | 'past_due' | 'cancelled' | 'expired';

/** POST /auth/login and POST /auth/refresh */
export interface AuthSession {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  user: { id: string; name: string; email: string };
  organization: { id: string; name: string };
  role: OrgRole;
  platformRole: PlatformRole | null;
}

/** GET /auth/me */
export interface Me {
  user: { id: string; name: string; email: string; emailVerifiedAt: string | null; mfaEnabled: boolean };
  organization: { id: string; name: string };
  role: OrgRole;
  platformRole: PlatformRole | null;
  memberships: Array<{ organizationId: string; name: string; role: OrgRole }>;
}

/** 202 answers of register / forgot-password */
export interface Accepted {
  accepted: true;
  message: string;
}

/** GET /devices, GET /devices/:id, PATCH /devices/:id */
export interface Device {
  id: string;
  deviceName: string;
  osType: OsType;
  osVersion: string | null;
  agentVersion: string | null;
  status: DeviceStatus;
  unattendedEnabled: boolean;
  /** One-click connect. Only the owner can turn it on; turning it off blocks new sessions and ends open ones. */
  autoAcceptEnabled: boolean;
  lastSeen: string | null;
  createdAt: string;
  ownerId: string;
  ownerName: string;
  access: DeviceAccess;
}

export interface DeviceListQuery {
  q?: string;
  status?: DeviceStatus;
  os?: OsType;
  includeRevoked?: boolean;
}

export interface DeviceUpdate {
  deviceName?: string;
  unattendedEnabled?: boolean;
  autoAcceptEnabled?: boolean;
}

/** GET /devices/:id/permissions */
export interface DevicePermission {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  accessMode: AccessMode;
  grantedBy: string | null;
  createdAt: string;
}

/** Row of the sessions table (GET /sessions/:id). */
export interface Session {
  id: string;
  organizationId: string;
  hostDeviceId: string;
  requesterId: string | null;
  sessionType: SessionType;
  status: SessionStatus;
  startedAt: string | null;
  endedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Item of GET /sessions (adds names for history lists). */
export interface SessionListItem extends Session {
  deviceId: string;
  deviceName: string | null;
  requesterName: string | null;
}

export interface SessionPage {
  items: SessionListItem[];
  page: number;
  pageSize: number;
}

/** GET /sessions/:id/events (newest first, max 200) */
export interface SessionEvent {
  id: string;
  organizationId: string;
  sessionId: string;
  actorId: string | null;
  eventType: string;
  metadataJson: Record<string, unknown> | null;
  createdAt: string;
}

/** GET /audit-logs (owner/admin). Pagination cursor arrives in meta.nextBefore. */
export interface AuditLog {
  id: string;
  organizationId: string | null;
  actorId: string | null;
  action: string;
  resourceType: string | null;
  resourceId: string | null;
  ipAddress: string | null;
  metadataJson: Record<string, unknown> | null;
  createdAt: string;
}

/** GET /organizations/current/members */
export interface Member {
  userId: string;
  name: string;
  email: string;
  role: OrgRole;
  status: UserStatus;
}

export interface InviteInput {
  name: string;
  email: string;
  role: Exclude<OrgRole, 'owner'>;
}

export type EffectiveSubscription =
  | { state: 'none' }
  | { state: 'active'; id: string; plan: string; planName: string; status: SubscriptionStatus; expiresAt: string | null; limits: Record<string, number> }
  | { state: 'inactive'; id: string; plan: string; status: SubscriptionStatus; expiresAt: string | null };

/** GET /subscriptions/current */
export interface SubscriptionOverview {
  subscription: EffectiveSubscription;
  usage: { devices: number; openSessions: number };
  policy: { enrollment: 'members' | 'admins'; allowUnattended: boolean };
}

/** GET /subscriptions (history rows) */
export interface SubscriptionRecord {
  id: string;
  organizationId: string;
  plan: string;
  status: SubscriptionStatus;
  startsAt: string;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
}

/** GET /downloads (signed-in customers) */
export interface Downloads {
  streamer: { platform: 'windows'; url: string; version: string | null; sha256: string | null } | null;
  enrollment: { method: string; description: string };
}
