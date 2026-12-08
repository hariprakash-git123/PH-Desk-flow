import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { useAuth } from '@/auth/AuthProvider';
import { DEFAULT_PLAN_ID, planById, type PlanId } from '@/config/plans';
import { prototypeSubscriptions, type PrototypeSubscription } from '@/lib/subscription/prototype-store';

/**
 * The signed-in organization's PROTOTYPE subscription (see lib/subscription/prototype-store.ts).
 * Display only — never use it to allow or refuse anything.
 */
export function usePrototypeSubscription() {
  const { me } = useAuth();
  const orgId = me?.organization.id ?? null;
  const stored = useSyncExternalStore(
    prototypeSubscriptions.subscribe,
    () => (orgId ? prototypeSubscriptions.getStored(orgId) : null),
    () => null,
  );

  // A new organization starts on the default plan; saving it keeps the start date stable across reloads.
  useEffect(() => {
    if (orgId && !stored) prototypeSubscriptions.ensureDefault(orgId);
  }, [orgId, stored]);

  const setPlan = useCallback((planId: PlanId, reference: string | null) => (orgId ? prototypeSubscriptions.setPlan(orgId, planId, reference) : null), [orgId]);

  const subscription: PrototypeSubscription | null = stored;
  return { subscription, plan: planById(subscription?.planId ?? DEFAULT_PLAN_ID), ready: !!subscription, setPlan };
}
