import { DEFAULT_PLAN_ID, isPlanId, type PlanId } from '@/config/plans';

/**
 * PROTOTYPE-ONLY subscription state (Phase 1).
 *
 * Kept in this browser's localStorage, one record per organization. It is NOT billing data and NOT
 * authorization: anyone can edit localStorage, and the DeskFlow service keeps enforcing the plan it has on
 * record (GET /subscriptions/current). Nothing security-relevant may read this. Phase 2 replaces it with the
 * backend subscription once checkout is verified server-side.
 */

export const PROTOTYPE_STORAGE_KEY = 'ph-prototype-subscription';

export interface PrototypeSubscription {
  organizationId: string;
  planId: PlanId;
  status: 'active';
  /** ISO time the organization moved onto this plan (first seen, for the default plan). */
  since: string;
  /** How the plan was set: default for new accounts, or a completed demo checkout. */
  source: 'default' | 'demo-checkout';
  /** Demo checkout reference (DEMO-…), when there is one. */
  reference: string | null;
}

type Store = Record<string, PrototypeSubscription>;
type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

function isRecord(v: unknown, orgId: string): v is PrototypeSubscription {
  if (!v || typeof v !== 'object') return false;
  const r = v as Partial<PrototypeSubscription>;
  return (
    r.organizationId === orgId &&
    isPlanId(r.planId) &&
    r.status === 'active' &&
    typeof r.since === 'string' &&
    !Number.isNaN(Date.parse(r.since)) &&
    (r.source === 'default' || r.source === 'demo-checkout') &&
    (r.reference === null || typeof r.reference === 'string')
  );
}

export function createPrototypeSubscriptionStore(storage: () => StorageLike | null) {
  const listeners = new Set<() => void>();
  let cachedRaw: string | null | undefined;
  let cachedStore: Store = {};

  const readStore = (): Store => {
    let raw: string | null = null;
    try {
      raw = storage()?.getItem(PROTOTYPE_STORAGE_KEY) ?? null;
    } catch {
      raw = null;
    }
    if (raw === cachedRaw) return cachedStore;
    cachedRaw = raw;
    try {
      const parsed: unknown = raw ? JSON.parse(raw) : {};
      cachedStore = parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as Store) : {};
    } catch {
      cachedStore = {};
    }
    return cachedStore;
  };

  const writeStore = (next: Store) => {
    try {
      storage()?.setItem(PROTOTYPE_STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* storage full or blocked: the prototype simply won't persist */
    }
    listeners.forEach((l) => l());
  };

  /** The stored record, or null when this organization has none yet (or it is malformed). */
  const getStored = (orgId: string): PrototypeSubscription | null => {
    const r = readStore()[orgId];
    return isRecord(r, orgId) ? r : null;
  };

  /** New organizations get the default (Free) plan; the record is saved so its start date survives reloads. */
  const ensureDefault = (orgId: string, now = new Date()): PrototypeSubscription => {
    const existing = getStored(orgId);
    if (existing) return existing;
    const record: PrototypeSubscription = { organizationId: orgId, planId: DEFAULT_PLAN_ID, status: 'active', since: now.toISOString(), source: 'default', reference: null };
    writeStore({ ...readStore(), [orgId]: record });
    return record;
  };

  const setPlan = (orgId: string, planId: PlanId, reference: string | null, now = new Date()): PrototypeSubscription => {
    const record: PrototypeSubscription = { organizationId: orgId, planId, status: 'active', since: now.toISOString(), source: 'demo-checkout', reference };
    writeStore({ ...readStore(), [orgId]: record });
    return record;
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    const onStorage = (e: StorageEvent) => {
      if (e.key === PROTOTYPE_STORAGE_KEY) listener();
    };
    if (typeof window !== 'undefined') window.addEventListener('storage', onStorage);
    return () => {
      listeners.delete(listener);
      if (typeof window !== 'undefined') window.removeEventListener('storage', onStorage);
    };
  };

  return { getStored, ensureDefault, setPlan, subscribe };
}

export const prototypeSubscriptions = createPrototypeSubscriptionStore(() => (typeof window === 'undefined' ? null : window.localStorage));
