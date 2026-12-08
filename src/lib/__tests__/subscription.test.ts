import { describe, expect, it } from 'vitest';
import { DEFAULT_PLAN_ID, fileTransferText, isPlanId, limitLines, planById, planComparisonRows, priceLabel, subscriptionPlans } from '@/config/plans';
import { pricingComparison, pricingTiers } from '@/config/site';
import { createDemoPaymentProvider } from '@/lib/subscription/demo-payment';
import { createPrototypeSubscriptionStore, PROTOTYPE_STORAGE_KEY } from '@/lib/subscription/prototype-store';

function memoryStorage() {
  const data = new Map<string, string>();
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), data };
}

describe('plan catalog', () => {
  it('has Free, Pro and Enterprise with Free as the default', () => {
    expect(subscriptionPlans.map((p) => p.id)).toEqual(['free', 'pro', 'enterprise']);
    expect(DEFAULT_PLAN_ID).toBe('free');
    expect(isPlanId('pro')).toBe(true);
    expect(isPlanId('team')).toBe(false);
    expect(isPlanId(undefined)).toBe(false);
  });

  it('never shows an invented paid price', () => {
    expect(priceLabel(planById('free'))).toBe('Free');
    expect(priceLabel(planById('pro'))).toBe('Coming soon');
    expect(priceLabel(planById('enterprise'))).toBe('Contact sales');
  });

  it('describes allowances, including custom ones', () => {
    expect(fileTransferText(planById('free').limits)).toBe('Up to 100 MB per file · 1 GB per month');
    expect(fileTransferText(planById('pro').limits)).toBe('Up to 2 GB per file · 50 GB per month');
    expect(fileTransferText(planById('enterprise').limits)).toBe('Custom allowance');
    expect(limitLines(planById('free'))[0]).toBe('Up to 3 computers');
  });

  it('feeds the public pricing tiers and comparison table', () => {
    expect(pricingTiers.map((t) => t.id)).toEqual(['free', 'pro', 'enterprise']);
    expect(pricingTiers[0]).toMatchObject({ monthly: 0, priceLabel: 'Free', cta: { to: '/register' } });
    expect(pricingTiers[1]).toMatchObject({ monthly: null, priceLabel: 'Coming soon', cta: { to: '/app/billing/checkout?plan=pro' } });
    expect(pricingTiers[2]?.cta.to).toBe('/app/billing/checkout?plan=enterprise');
    expect(pricingComparison).toEqual(planComparisonRows());
    for (const row of pricingComparison) expect(Object.keys(row.values).sort()).toEqual(['enterprise', 'free', 'pro']);
  });
});

describe('prototype subscription store', () => {
  it('gives a new organization the Free plan and keeps it across reads', () => {
    const storage = memoryStorage();
    const store = createPrototypeSubscriptionStore(() => storage);
    expect(store.getStored('org-1')).toBeNull();
    const first = store.ensureDefault('org-1', new Date('2026-12-08T10:00:00Z'));
    expect(first).toMatchObject({ planId: 'free', source: 'default', status: 'active', reference: null });
    // a "reload": a fresh store over the same storage
    const reloaded = createPrototypeSubscriptionStore(() => storage);
    expect(reloaded.getStored('org-1')).toEqual(first);
    expect(reloaded.ensureDefault('org-1')).toEqual(first);
  });

  it('records a demo checkout per organization and notifies subscribers', () => {
    const storage = memoryStorage();
    const store = createPrototypeSubscriptionStore(() => storage);
    let calls = 0;
    const off = store.subscribe(() => calls++);
    store.ensureDefault('org-1');
    store.setPlan('org-1', 'pro', 'DEMO-ABCDEFGH');
    expect(store.getStored('org-1')).toMatchObject({ planId: 'pro', source: 'demo-checkout', reference: 'DEMO-ABCDEFGH' });
    expect(store.getStored('org-2')).toBeNull();
    expect(calls).toBe(2);
    off();
    store.setPlan('org-1', 'enterprise', null);
    expect(calls).toBe(2);
  });

  it('ignores malformed or tampered records instead of trusting them', () => {
    const storage = memoryStorage();
    storage.setItem(PROTOTYPE_STORAGE_KEY, JSON.stringify({ 'org-1': { organizationId: 'org-1', planId: 'ultimate', status: 'active', since: 'x', source: 'default', reference: null } }));
    const store = createPrototypeSubscriptionStore(() => storage);
    expect(store.getStored('org-1')).toBeNull();
    storage.setItem(PROTOTYPE_STORAGE_KEY, '{not json');
    expect(createPrototypeSubscriptionStore(() => storage).getStored('org-1')).toBeNull();
  });

  it('works without storage (private mode) without throwing', () => {
    const store = createPrototypeSubscriptionStore(() => null);
    expect(store.ensureDefault('org-1').planId).toBe('free');
  });
});

describe('demo payment provider', () => {
  it('confirms with a DEMO reference and no payment details', async () => {
    const provider = createDemoPaymentProvider(5);
    const result = await provider.confirm('pro');
    expect(result.reference).toMatch(/^DEMO-[A-Z2-9]{8}$/);
    expect(result).toMatchObject({ planId: 'pro', amountLabel: 'Coming soon' });
    expect(provider.confirm.length).toBeLessThanOrEqual(2);
  });

  it('can be cancelled', async () => {
    const provider = createDemoPaymentProvider(1000);
    const controller = new AbortController();
    const pending = provider.confirm('enterprise', { signal: controller.signal });
    controller.abort();
    await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
  });
});
