import { PLAN_CURRENCY, limitLines, planComparisonRows, priceLabel, subscriptionPlans, type PlanId } from '@/config/plans';
import type { LucideIcon } from 'lucide-react';
import {
  Activity,
  BadgeCheck,
  Building2,
  FileStack,
  Headphones,
  History,
  KeyRound,
  Laptop,
  LifeBuoy,
  Lock,
  MonitorSmartphone,
  MousePointer2,
  Network,
  ScreenShare,
  Users,
  Wrench,
} from 'lucide-react';

/**
 * Everything the marketing site says about PH Remote lives here.
 * Every capability carries a status checked against the PH-REMOTE repository (backend routes, agent, docs).
 * Update the status when the product changes; pages render it, so the copy never claims more than the product does.
 */

export type Availability = 'available' | 'partial' | 'planned';

export interface Capability {
  id: string;
  icon: LucideIcon;
  title: string;
  summary: string;
  detail: string;
  status: Availability;
  statusNote?: string;
  group: 'access' | 'devices' | 'control' | 'records' | 'network' | 'roadmap';
}

export const capabilities: Capability[] = [
  {
    id: 'remote-desktop',
    group: 'access',
    icon: ScreenShare,
    title: 'Live remote screen',
    summary: 'The remote computer’s screen, streamed to Control as it happens.',
    detail: 'Orbit captures the Windows desktop and encodes it as H.264. The video travels over a WebRTC peer connection, directly between the two computers whenever the network allows.',
    status: 'available',
  },
  {
    id: 'remote-control',
    group: 'access',
    icon: MousePointer2,
    title: 'Mouse and keyboard, when allowed',
    summary: 'Take control only on sessions that permit input.',
    detail: 'Input travels on its own WebRTC data channel. The agent on the remote computer checks each message against the session’s permissions, so a view-only session simply cannot move the pointer.',
    status: 'available',
  },
  {
    id: 'device-management',
    group: 'devices',
    icon: MonitorSmartphone,
    title: 'Enrollment by sign-in',
    summary: 'A computer joins your organization when someone signs in to Orbit on it.',
    detail: 'The sign-in returns a one-time enrollment token valid for 10 minutes. The computer then generates its own Ed25519 key. Removing it later revokes that key immediately.',
    status: 'available',
  },
  {
    id: 'multi-device',
    group: 'devices',
    icon: Laptop,
    title: 'One inventory',
    summary: 'Every enrolled computer with its live status, owner and last check-in.',
    detail: 'Search and filter by name, status and operating system. Presence comes from heartbeats, so “online” means the computer reported in moments ago.',
    status: 'available',
  },
  {
    id: 'permissions',
    group: 'control',
    icon: KeyRound,
    title: 'Grants per computer',
    summary: 'View-only or full control, decided per person and per computer.',
    detail: 'Owners and admins grant access to individual team members and withdraw it at any time. Each session stores the permissions it was opened with.',
    status: 'available',
    statusNote: 'The clipboard permission exists in the data model and is refused until that feature ships.',
  },
  {
    id: 'authorization',
    group: 'control',
    icon: BadgeCheck,
    title: 'The owner decides',
    summary: 'A computer accepts connections only while its owner allows them.',
    detail: 'The computer’s owner switches one-click connections on or off. Switching them off blocks new sessions and ends open ones. Unattended access needs both the computer’s setting and your organization’s policy.',
    status: 'available',
    statusNote: 'An accept/reject prompt on the remote computer for each request is planned. Today, approval is the owner’s per-computer setting.',
  },
  {
    id: 'team',
    group: 'control',
    icon: Users,
    title: 'Four roles, clear limits',
    summary: 'Owner, admin, technician and user.',
    detail: 'Admins manage technicians and users. Only owners manage owners and admins. Nobody changes their own role, and an organization always keeps one owner.',
    status: 'available',
  },
  {
    id: 'monitoring',
    group: 'records',
    icon: Activity,
    title: 'Sessions you can watch',
    summary: 'Every session’s status, from connecting to ended.',
    detail: 'See who requested a session, for which computer, when it started and how long it lasted. Owners and admins can end any open session from the portal.',
    status: 'available',
  },
  {
    id: 'history',
    group: 'records',
    icon: History,
    title: 'An audit log you didn’t have to build',
    summary: 'Sign-ins, sessions, member and device changes — on record.',
    detail: 'Each event is stored against your organization with time and IP address, and owners and admins can review it at any time.',
    status: 'available',
  },
  {
    id: 'connectivity',
    group: 'network',
    icon: Network,
    title: 'Across networks',
    summary: 'WebRTC finds a path between the two computers.',
    detail: 'The service relays offer, answer and ICE candidates. Peers connect directly when they can; STUN and TURN are supported, with time-limited TURN credentials per session.',
    status: 'partial',
    statusNote: 'A managed TURN relay for networks that block direct paths is being provisioned on dedicated infrastructure.',
  },
  {
    id: 'file-transfer',
    group: 'control',
    icon: FileStack,
    title: 'File transfer',
    summary: 'Send and receive files with the remote computer during a session.',
    detail: 'Available on full-control sessions where file transfer is granted. Each transfer’s file name, size and status are kept in the transfer history; the service does not store file contents.',
    status: 'available',
  },
  {
    id: 'mfa',
    group: 'roadmap',
    icon: Lock,
    title: 'Multi-factor sign-in',
    summary: 'A second factor at sign-in.',
    detail: 'Today accounts use verified e-mail and Argon2id-hashed passwords of 12 characters or more.',
    status: 'planned',
  },
];

export const capability = (id: string) => capabilities.find((c) => c.id === id);

/* ------------------------------------------------------------------ Facts (real configuration values only) */

export const facts: Array<{ value: string; unit?: string; label: string }> = [
  { value: '0', label: 'Inbound ports opened on the computer you support' },
  { value: '15', unit: 'min', label: 'Lifetime of an access token before it is renewed' },
  { value: '10', unit: 'min', label: 'Validity of a one-time enrollment token' },
  { value: '12', unit: '+', label: 'Characters in every account password' },
];

/* ------------------------------------------------------------------ Products */

export interface Product {
  id: 'business' | 'streamer' | 'portal';
  code: string;
  name: string;
  role: string;
  audience: string;
  description: string;
  responsibilities: string[];
}

export const products: Product[] = [
  {
    id: 'business',
    code: 'A',
    name: 'Control',
    role: 'The technician’s desk',
    audience: 'For people who connect',
    description: 'A Windows desktop app. It lists the computers you may reach, starts sessions, shows the remote screen and sends input when the session allows it.',
    responsibilities: ['My Computers: search, status, owner', 'Connect, full screen, pause control, disconnect', 'Session history for your own sessions'],
  },
  {
    id: 'streamer',
    code: 'B',
    name: 'Orbit',
    role: 'On the computer you support',
    audience: 'Installed once per computer',
    description: 'A Windows app with a native agent. It adds the computer to your organization, keeps it reachable, captures the screen and enforces each session’s permissions locally.',
    responsibilities: ['“Add This Computer” with an account sign-in', 'Keeps a signaling connection and heartbeat', 'Checks every input message against the session'],
  },
  {
    id: 'portal',
    code: 'C',
    name: 'Web Portal',
    role: 'The administrator’s view',
    audience: 'Any browser',
    description: 'This website’s customer portal. Manage computers, access grants, people and plans, and review sessions and the audit log. It does not stream screens.',
    responsibilities: ['Device inventory and access grants', 'Sessions, lifecycle and audit log', 'Team roles, invitations and subscription'],
  },
];

/* ------------------------------------------------------------------ How a session works (7 steps) */

export const workflow: Array<{ n: string; title: string; text: string; note?: string }> = [
  { n: '01', title: 'Enroll the computer', text: 'Install Orbit, sign in, choose “Add This Computer”. It joins your organization with its own device key.' },
  { n: '02', title: 'Select it', text: 'In Control, pick an online computer you have access to. Offline computers can’t be selected.' },
  { n: '03', title: 'Request access', text: 'Control asks the service for a session with the permissions you need: screen, mouse, keyboard.' },
  {
    n: '04',
    title: 'Owner approval',
    text: 'The owner’s one-click connections setting must be on. The service also checks your role, your grant and your plan’s session limit.',
    note: 'A per-request accept/reject prompt on the remote computer is planned.',
  },
  { n: '05', title: 'Connect', text: 'A one-time ticket opens signaling. WebRTC connects the two computers and encrypts the stream with DTLS-SRTP.' },
  { n: '06', title: 'Work within the permissions', text: 'You see the screen. If the session allows it, you use mouse and keyboard — the remote agent re-checks every input.' },
  { n: '07', title: 'End it. It’s on record.', text: 'Either side disconnects. Both are notified, input is released, and the session and its events stay in history.' },
];

/* ------------------------------------------------------------------ Security controls (status-checked) */

export const securityControls: Array<{ area: string; control: string; status: Availability }> = [
  { area: 'Approval', control: 'Connections only while the computer’s owner allows them; switching off ends open sessions', status: 'available' },
  { area: 'Approval', control: 'Per-request accept/reject prompt on the remote computer', status: 'planned' },
  { area: 'Permissions', control: 'View-only or full-control grants per person and computer', status: 'available' },
  { area: 'Permissions', control: 'Every input message re-checked by the agent on the remote computer', status: 'available' },
  { area: 'Identity', control: 'Ed25519 key per computer, challenge-response authentication', status: 'available' },
  { area: 'Accounts', control: 'Verified e-mail, Argon2id passwords (12–128 characters), rate-limited sign-in', status: 'available' },
  { area: 'Accounts', control: '15-minute access tokens; rotating refresh tokens with reuse detection', status: 'available' },
  { area: 'Accounts', control: 'Multi-factor authentication', status: 'planned' },
  { area: 'Transport', control: 'Screen and input over WebRTC, encrypted with DTLS-SRTP', status: 'available' },
  { area: 'Transport', control: 'Managed TURN relay for restrictive networks', status: 'partial' },
  { area: 'Records', control: 'Organization-scoped audit log of sign-ins, sessions, members and devices', status: 'available' },
];

/* ------------------------------------------------------------------ Solutions */

export interface Solution {
  slug: string;
  icon: LucideIcon;
  title: string;
  kicker: string;
  short: string;
  intro: string;
  problem: string[];
  approach: Array<{ title: string; text: string }>;
}

export const solutions: Solution[] = [
  {
    slug: 'it-support',
    icon: Headphones,
    title: 'IT support teams',
    kicker: 'Help desk',
    short: 'Close tickets without a walk to the desk.',
    intro: 'A ticket that says “it doesn’t work” takes three calls to understand. A look at the screen takes seconds. DeskFlow gives your technicians that look — and the controls, when the session allows it.',
    problem: ['Users can’t describe what they see', 'Walking to a desk costs an hour', 'Nobody can later say who touched which computer'],
    approach: [
      { title: 'See it', text: 'Open the computer’s screen from Control and see the actual error.' },
      { title: 'Fix it', text: 'On sessions with input permission, use mouse and keyboard directly.' },
      { title: 'Show it', text: 'The session and its events are recorded for the ticket trail.' },
    ],
  },
  {
    slug: 'managed-service-providers',
    icon: Wrench,
    title: 'Managed service providers',
    kicker: 'MSPs',
    short: 'Many clients, clean boundaries between them.',
    intro: 'MSP technicians move between clients all day. DeskFlow keeps each client’s computers, sessions and records inside that client’s organization, and gives each technician only the computers they are granted.',
    problem: ['Hundreds of computers across many sites', 'Technicians should reach only their assignments', 'Clients ask for proof of what was done'],
    approach: [
      { title: 'Separate by design', text: 'Every query is scoped to the signed-in organization; another client’s computer answers “not found”.' },
      { title: 'Grant precisely', text: 'Give a technician view-only or full control on specific computers.' },
      { title: 'Agree on unattended', text: 'Unattended access needs the computer’s setting and the client’s policy.' },
    ],
  },
  {
    slug: 'internal-it',
    icon: Building2,
    title: 'Internal IT departments',
    kicker: 'Corporate IT',
    short: 'Delegation, least privilege and an audit trail.',
    intro: 'Larger IT teams need to delegate without handing out everything. Roles, per-computer grants and an organization policy let you decide who reaches what — and the audit log shows what happened.',
    problem: ['Admins and technicians need different powers', 'Auditors ask for evidence of remote access', 'Policy must apply to every computer'],
    approach: [
      { title: 'Least privilege', text: 'Grants are per computer; a view-only grant can never control input.' },
      { title: 'One policy', text: 'Decide who may enroll computers and whether unattended access is allowed.' },
      { title: 'Evidence on file', text: 'Sign-ins, sessions, member and device changes in one organization log.' },
    ],
  },
  {
    slug: 'business',
    icon: Users,
    title: 'Business organisations',
    kicker: 'Without an IT department',
    short: 'Remote help that installs in minutes.',
    intro: 'Not every company has an IT team. DeskFlow is built so that the person who knows computers best can help colleagues without configuring networks or servers.',
    problem: ['No time for complicated setup', 'The “IT person” has another job too', 'Costs need to stay predictable'],
    approach: [
      { title: 'Sign in to enroll', text: 'Install Orbit, sign in, “Add This Computer”. Done.' },
      { title: 'Start on the Free plan', text: 'New organizations begin on the Free plan with a small device allowance.' },
      { title: 'Plain roles', text: 'Owner, admin, technician, user — no policy language to learn.' },
    ],
  },
  {
    slug: 'remote-assistance',
    icon: LifeBuoy,
    title: 'Remote technical assistance',
    kicker: 'One-to-one help',
    short: 'Help a specific person on their own computer.',
    intro: 'Sometimes it is one person, one computer and one problem — a colleague working from home, a branch office, a desk on another floor. DeskFlow reaches it across networks without opening inbound ports.',
    problem: ['The computer sits behind someone else’s network', 'Its owner must stay in charge', 'The session has to end cleanly'],
    approach: [
      { title: 'Owner in charge', text: 'Only the owner can turn on one-click connections for their computer.' },
      { title: 'Network traversal', text: 'WebRTC finds a direct path when it can; TURN relays when configured.' },
      { title: 'Clean ending', text: 'Ending a session releases input, stops capture and closes the connection.' },
    ],
  },
];

/** Older solution URLs keep working. */
export const solutionAliases: Record<string, string> = {
  'remote-workforce': 'remote-assistance',
  'small-businesses': 'business',
  enterprise: 'internal-it',
};

/* ------------------------------------------------------------------ Navigation */

export interface NavLinkItem {
  label: string;
  to: string;
}

export const primaryNav: NavLinkItem[] = [
  { label: 'Product', to: '/product' },
  { label: 'Features', to: '/features' },
  { label: 'Solutions', to: '/solutions' },
  { label: 'Security', to: '/security' },
  { label: 'Pricing', to: '/pricing' },
  { label: 'Resources', to: '/resources' },
];

export const footerColumns: Array<{ title: string; links: NavLinkItem[] }> = [
  {
    title: 'Product',
    links: [
      { label: 'Overview', to: '/product' },
      { label: 'Features', to: '/features' },
      { label: 'Security', to: '/security' },
      { label: 'Pricing', to: '/pricing' },
      { label: 'Downloads', to: '/downloads' },
    ],
  },
  { title: 'Solutions', links: solutions.map((s) => ({ label: s.title, to: `/solutions/${s.slug}` })) },
  {
    title: 'Resources',
    links: [
      { label: 'Getting started', to: '/resources#getting-started' },
      { label: 'Requirements', to: '/resources#requirements' },
      { label: 'Glossary', to: '/resources#glossary' },
      { label: 'FAQ', to: '/resources#faq' },
      { label: 'Contact', to: '/contact' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'Sign in', to: '/login' },
      { label: 'Create account', to: '/register' },
      { label: 'Privacy', to: '/privacy' },
      { label: 'Terms', to: '/terms' },
      { label: 'Cookies', to: '/cookies' },
    ],
  },
];

/* ------------------------------------------------------------------ FAQ */

export const faq = [
  {
    q: 'What has to be installed, and where?',
    a: 'Orbit on every computer you want to reach. Control on the computers your technicians use. Administrators can do the rest in this website’s portal from any browser.',
  },
  {
    q: 'Can someone connect to my computer without my permission?',
    a: 'Only signed-in members of your organization who have access to the computer can request a session, and only while you — its owner — have one-click connections switched on. Switching them off ends open sessions immediately.',
  },
  {
    q: 'Is the screen encrypted in transit?',
    a: 'Yes. Screen video and input travel over a WebRTC peer connection encrypted with DTLS-SRTP between the two computers. A TURN relay, when one is used, forwards only encrypted packets. Account and API traffic uses HTTPS in production.',
  },
  {
    q: 'Which systems are supported?',
    a: 'Control and Orbit are Windows desktop apps. The portal works in any current browser. Apps for other operating systems are not available.',
  },
  {
    q: 'Can I control a computer from the browser?',
    a: 'No. Remote viewing and control run in Control. The portal manages computers, people, sessions and your plan.',
  },
  {
    q: 'How do I change my plan?',
    a: 'Plans are activated by the DeskFlow team for now. Send us a message with your organization name; self-service checkout will follow once payments are integrated.',
  },
];
export const homeFaq = faq;

/* ------------------------------------------------------------------ Glossary (Resources) */

export const glossary: Array<{ term: string; definition: string }> = [
  { term: 'Organization', definition: 'Your company’s space in DeskFlow. Computers, people, sessions and records always belong to exactly one organization.' },
  { term: 'Owner (of a computer)', definition: 'The person who enrolled it. Only the owner can switch on one-click connections or unattended access for it.' },
  { term: 'One-click connections', definition: 'The owner’s per-computer switch. Off: no new sessions, and open ones end.' },
  { term: 'Grant', definition: 'Access for one person to one computer: view-only or full control.' },
  { term: 'Session', definition: 'One remote connection from Control to one computer, from “connecting” to “ended”, with its permissions and events.' },
  { term: 'Unattended access', definition: 'Sessions without someone at the remote computer. Needs the computer’s setting and the organization’s policy.' },
];

/* ------------------------------------------------------------------ Pricing */

/**
 * PRICING — derived from the plan catalog in config/plans.ts (Phase 1 prototype; prices and limits not final).
 * `monthly`/`yearly` null renders `priceLabel` ("Coming soon" / "Contact sales"); 0 renders "Free".
 */
export const PRICING_CURRENCY = PLAN_CURRENCY;

export interface PricingTier {
  id: string;
  name: string;
  description: string;
  monthly: number | null;
  yearly: number | null;
  /** Shown when there is no amount yet. */
  priceLabel: string;
  highlight?: boolean;
  limits: string[];
  cta: { label: string; to: string };
  secondary?: { label: string; to: string };
}

const tierCta: Record<PlanId, Pick<PricingTier, 'cta' | 'secondary'>> = {
  free: { cta: { label: 'Create a free account', to: '/register' } },
  // Signed-out visitors are sent to sign in (or create an account) and then return to the checkout.
  pro: { cta: { label: 'Choose Pro', to: '/app/billing/checkout?plan=pro' } },
  enterprise: { cta: { label: 'Choose Enterprise', to: '/app/billing/checkout?plan=enterprise' }, secondary: { label: 'Talk to sales', to: '/contact?subject=pricing-enterprise' } },
};

export const pricingTiers: PricingTier[] = subscriptionPlans.map((p) => ({
  id: p.id,
  name: p.name,
  description: p.tagline,
  monthly: p.price.kind === 'free' ? 0 : p.price.kind === 'amount' ? p.price.monthly : null,
  yearly: p.price.kind === 'free' ? 0 : p.price.kind === 'amount' ? p.price.yearly : null,
  priceLabel: priceLabel(p),
  ...(p.highlight ? { highlight: true } : {}),
  limits: limitLines(p),
  ...tierCta[p.id],
}));

export const pricingComparison = planComparisonRows();

export const pricingFaq = [
  { q: 'Are these prices final?', a: 'No. Pro pricing is coming soon and Enterprise is priced with our sales team. Plan limits shown here are preview values and may change before launch.' },
  { q: 'Which plan does a new account get?', a: 'New organizations start on the Free plan. Owners and admins can compare Pro and Enterprise from Billing in the portal.' },
  { q: 'Can I upgrade myself?', a: 'Not yet for real: online payment isn’t connected. The portal includes a demo checkout to preview an upgrade. It never charges you and doesn’t change the limits the DeskFlow service applies.' },
  { q: 'Is there yearly billing?', a: 'The toggle is ready for when yearly prices are approved. Until then paid plans read “Coming soon” or “Contact sales” for both periods.' },
];

/* ------------------------------------------------------------------ Downloads Catalog */

export interface DownloadEntryMeta {
  id: 'business' | 'streamer';
  code: string;
  name: string;
  category: string;
  role: string;
  description: string;
  compatibility: string[];
  steps: string[];
  releaseNotesPlaceholder: string[];
}

/** Structured metadata for /downloads. Actual URLs, version, fileSize and SHA-256 come from config/env.ts. */
export const downloadsCatalog: DownloadEntryMeta[] = [
  {
    id: 'business',
    code: '01',
    name: 'Control',
    category: 'Windows Application',
    role: 'For technicians & support teams connecting to endpoints',
    description:
      'Desktop viewer application for listing permitted Windows computers, requesting remote sessions, viewing live H.264 streams, and sending authorized mouse and keyboard input.',
    compatibility: [
      'Windows 10 or Windows 11 (64-bit desktop)',
      'Microsoft Edge WebView2 Runtime (included with Windows 11)',
      'Outbound HTTPS / WebSocket access and WebRTC media connectivity',
      'Verified DeskFlow organization account',
    ],
    steps: [
      'Download and run the signed Control Windows installer once published.',
      'Launch Control and sign in with your DeskFlow organization account.',
      'Select an online computer under My Computers and click Connect.',
    ],
    releaseNotesPlaceholder: [
      'Initial signed Windows desktop package is being prepared for public release.',
      'Planned package contents: My Computers list, live remote screen, input controls, and Session History.',
    ],
  },
  {
    id: 'streamer',
    code: '02',
    name: 'Orbit',
    category: 'Windows Host Application',
    role: 'For every Windows computer you want to reach and support',
    description:
      'Lightweight Windows host agent that enrolls a computer into your organization, keeps it reachable, captures the desktop screen, and verifies every remote input command locally.',
    compatibility: [
      'Windows 10 or Windows 11 (64-bit desktop)',
      'Microsoft Edge WebView2 Runtime (included with Windows 11)',
      'Outbound internet access (no inbound firewall ports required)',
      'DeskFlow account permitted to enroll computers',
    ],
    steps: [
      'Download and run the signed Orbit Windows installer once published.',
      'Open Orbit, sign in, and choose “Add This Computer” to enroll.',
      'Enable One-Click Connections when ready to allow permitted remote sessions.',
    ],
    releaseNotesPlaceholder: [
      'Initial signed Windows host installer is being prepared for public release.',
      'Planned package contents: 10-minute enrollment token sign-in, Ed25519 device identity, and local permission checks.',
    ],
  },
];