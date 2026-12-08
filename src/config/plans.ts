/**
 * SUBSCRIPTION PLAN CATALOG — Phase 1 prototype.
 *
 * Single source for plan names, prices, limits and features. Pricing and Home (through `pricingTiers` in
 * site.ts) and the portal's plan picker, demo checkout and billing page all read from here.
 *
 * Nothing here is final: paid prices are not set, and every limit is a preview value. In Phase 2 replace these
 * entries with the backend catalog (GET /api/v1/subscriptions/plans → key, name, limitsJson) and keep the
 * shape below so the UI does not change.
 */

export type PlanId = 'free' | 'pro' | 'enterprise';

/** A numeric allowance, or 'custom' when it is agreed per customer. */
export type Allowance = number | 'custom';

export interface PlanLimits {
  /** Enrolled computers per organization. */
  devices: Allowance;
  /** Remote sessions open at the same time. */
  concurrentSessions: Allowance;
  /** Largest single file that can be transferred during a session, in MB. */
  fileTransferMaxFileMb: Allowance;
  /** File transfer volume per organization per month, in GB. */
  fileTransferMonthlyGb: Allowance;
}

export type PlanPrice =
  | { kind: 'free' }
  | { kind: 'coming-soon' }
  | { kind: 'contact-sales' }
  /** For when prices are approved: amounts in the major unit of PLAN_CURRENCY. */
  | { kind: 'amount'; monthly: number; yearly: number | null };

export interface SubscriptionPlan {
  id: PlanId;
  name: string;
  tagline: string;
  price: PlanPrice;
  highlight?: boolean;
  limits: PlanLimits;
  /** Bullet list shown on plan cards. */
  features: string[];
}

export const PLAN_CURRENCY = 'USD';
export const DEFAULT_PLAN_ID: PlanId = 'free';

export const subscriptionPlans: SubscriptionPlan[] = [
  {
    id: 'free',
    name: 'Free',
    tagline: 'Basic remote access for a few computers.',
    price: { kind: 'free' },
    limits: { devices: 3, concurrentSessions: 1, fileTransferMaxFileMb: 100, fileTransferMonthlyGb: 1 },
    features: ['Live remote screen', 'Mouse and keyboard on permitted sessions', 'Limited file transfer', 'Web portal: computers, sessions, team'],
  },
  {
    id: 'pro',
    name: 'Pro',
    tagline: 'More computers and room for everyday support work.',
    price: { kind: 'coming-soon' },
    highlight: true,
    limits: { devices: 25, concurrentSessions: 5, fileTransferMaxFileMb: 2048, fileTransferMonthlyGb: 50 },
    features: ['Everything in Free', 'Unattended access (policy controlled)', 'Larger file transfers', 'Organization audit log'],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    tagline: 'Custom limits and agreements for larger organizations.',
    price: { kind: 'contact-sales' },
    limits: { devices: 'custom', concurrentSessions: 'custom', fileTransferMaxFileMb: 'custom', fileTransferMonthlyGb: 'custom' },
    features: ['Everything in Pro', 'Custom computer, session and transfer limits', 'Team roles and enrollment policy', 'Agreements with the DeskFlow team'],
  },
];

/** Capabilities compared on the Pricing page (true = included). Limits are added from `limits` above. */
export const planCapabilities: Array<{ feature: string; plans: Record<PlanId, boolean> }> = [
  { feature: 'Live remote screen (H.264 over WebRTC)', plans: { free: true, pro: true, enterprise: true } },
  { feature: 'Mouse and keyboard on permitted sessions', plans: { free: true, pro: true, enterprise: true } },
  { feature: 'Web portal: computers, sessions, team', plans: { free: true, pro: true, enterprise: true } },
  { feature: 'Per-computer grants', plans: { free: true, pro: true, enterprise: true } },
  { feature: 'File transfer', plans: { free: true, pro: true, enterprise: true } },
  { feature: 'Unattended access (policy controlled)', plans: { free: false, pro: true, enterprise: true } },
  { feature: 'Organization audit log', plans: { free: false, pro: true, enterprise: true } },
  { feature: 'Custom limits and agreements', plans: { free: false, pro: false, enterprise: true } },
];

export function isPlanId(value: unknown): value is PlanId {
  return typeof value === 'string' && subscriptionPlans.some((p) => p.id === value);
}

export function planById(id: PlanId): SubscriptionPlan {
  return subscriptionPlans.find((p) => p.id === id) ?? subscriptionPlans[0]!;
}

/** Plan order, used to word a change as an upgrade or a downgrade. */
export function planRank(id: PlanId): number {
  return subscriptionPlans.findIndex((p) => p.id === id);
}

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: PLAN_CURRENCY, maximumFractionDigits: 0 });

/** Short price text: "Free", "Coming soon", "Contact sales" or "$12 / mo". */
export function priceLabel(plan: SubscriptionPlan): string {
  switch (plan.price.kind) {
    case 'free':
      return 'Free';
    case 'coming-soon':
      return 'Coming soon';
    case 'contact-sales':
      return 'Contact sales';
    case 'amount':
      return `${money.format(plan.price.monthly)} / mo`;
  }
}

function sizeFromMb(mb: number): string {
  return mb >= 1024 ? `${+(mb / 1024).toFixed(1)} GB` : `${mb} MB`;
}

/** Human text for each allowance. */
export const allowanceText = {
  devices: (v: Allowance) => (v === 'custom' ? 'Custom' : `${v} computer${v === 1 ? '' : 's'}`),
  concurrentSessions: (v: Allowance) => (v === 'custom' ? 'Custom' : `${v} at a time`),
  fileTransferMaxFileMb: (v: Allowance) => (v === 'custom' ? 'Custom' : `Up to ${sizeFromMb(v)} per file`),
  fileTransferMonthlyGb: (v: Allowance) => (v === 'custom' ? 'Custom' : `${v} GB per month`),
};

/** File transfer allowance in one line, e.g. "Up to 100 MB per file · 1 GB per month". */
export function fileTransferText(limits: PlanLimits): string {
  if (limits.fileTransferMaxFileMb === 'custom' && limits.fileTransferMonthlyGb === 'custom') return 'Custom allowance';
  return `${allowanceText.fileTransferMaxFileMb(limits.fileTransferMaxFileMb)} · ${allowanceText.fileTransferMonthlyGb(limits.fileTransferMonthlyGb)}`;
}

/** Limit bullets for plan cards. */
export function limitLines(plan: SubscriptionPlan): string[] {
  const l = plan.limits;
  if (l.devices === 'custom') return ['Custom computer and session limits', 'Custom file transfer allowance'];
  return [`Up to ${allowanceText.devices(l.devices)}`, `${l.concurrentSessions} session${l.concurrentSessions === 1 ? '' : 's'} at a time`, `File transfer: ${fileTransferText(l)}`];
}

/** Rows for the Pricing comparison table, keyed by plan id. */
export function planComparisonRows(): Array<{ feature: string; values: Record<string, boolean | string> }> {
  const by = (fn: (p: SubscriptionPlan) => string) => Object.fromEntries(subscriptionPlans.map((p) => [p.id, fn(p)]));
  return [
    ...planCapabilities.map((c) => ({ feature: c.feature, values: { ...c.plans } as Record<string, boolean | string> })),
    { feature: 'Computers', values: by((p) => (p.limits.devices === 'custom' ? 'Custom' : String(p.limits.devices))) },
    { feature: 'Sessions at a time', values: by((p) => (p.limits.concurrentSessions === 'custom' ? 'Custom' : String(p.limits.concurrentSessions))) },
    { feature: 'Largest file per transfer', values: by((p) => (p.limits.fileTransferMaxFileMb === 'custom' ? 'Custom' : sizeFromMb(p.limits.fileTransferMaxFileMb))) },
    { feature: 'File transfer per month', values: by((p) => (p.limits.fileTransferMonthlyGb === 'custom' ? 'Custom' : `${p.limits.fileTransferMonthlyGb} GB`)) },
  ];
}
