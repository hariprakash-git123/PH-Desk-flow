import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { FileWarning } from 'lucide-react';
import { env } from '@/config/env';
import { usePageMeta } from '@/hooks/usePageMeta';

/**
 * DRAFT LEGAL CONTENT — requires review by the company's legal counsel before publication.
 * Company identity and addresses come from VITE_COMPANY_* settings; until they are set the page shows a visible
 * placeholder instead of inventing details.
 */

const LAST_UPDATED = 'Draft — not yet in effect';

function Company() {
  return env.companyLegalName ? <>{env.companyLegalName}</> : <mark className="rounded bg-warning-soft px-1 text-warning">[Company legal name]</mark>;
}
function Address() {
  return env.companyAddress ? <>{env.companyAddress}</> : <mark className="rounded bg-warning-soft px-1 text-warning">[Registered address]</mark>;
}
function ContactLine() {
  return env.contactEmail ? <a href={`mailto:${env.contactEmail}`}>{env.contactEmail}</a> : <Link to="/contact">our contact form</Link>;
}

function LegalPage({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  usePageMeta({ title, description });
  return (
    <div className="container-page py-14 sm:py-20">
      <div className="mx-auto max-w-3xl">
        <p className="eyebrow">
          <span className="index">Legal</span>
          {LAST_UPDATED}
        </p>
        <h1 className="display mt-3 text-[clamp(2rem,4vw,3rem)] text-fg-strong">{title}</h1>
        <div className="mt-6 flex gap-3 rounded-2xl border border-warning/30 bg-warning-soft px-4 py-3 text-sm" role="note">
          <FileWarning className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
          <p className="text-fg">
            <strong>Draft for legal review.</strong> <span className="text-fg-muted">This document is a working draft and is not yet a binding policy. Highlighted placeholders must be completed by the company.</span>
          </p>
        </div>
        <article className="prose-legal mt-8">{children}</article>
        <nav className="mt-14 flex flex-wrap gap-4 border-t border-line pt-6 text-sm" aria-label="Legal documents">
          <Link to="/privacy" className="text-fg-muted hover:text-fg">Privacy Policy</Link>
          <Link to="/terms" className="text-fg-muted hover:text-fg">Terms of Service</Link>
          <Link to="/cookies" className="text-fg-muted hover:text-fg">Cookie Policy</Link>
        </nav>
      </div>
    </div>
  );
}

export function Privacy() {
  return (
    <LegalPage title="Privacy Policy" description="Draft privacy policy for the DeskFlow website, portal and apps.">
      <p>
        This policy explains how <Company /> (“DeskFlow”, “we”) handles personal data when you use the DeskFlow website, web portal, Control and Orbit.
      </p>
      <h2>1. Data we process</h2>
      <h3>Account data</h3>
      <ul>
        <li>Name, e-mail address and organization name you provide at registration or when invited.</li>
        <li>A password hash (Argon2id). We never store your password in readable form.</li>
        <li>Role and membership in your organization.</li>
      </ul>
      <h3>Device data</h3>
      <ul>
        <li>Computer name, operating system and version, Orbit agent version, public key of the device, online status and last-seen time.</li>
      </ul>
      <h3>Session and audit data</h3>
      <ul>
        <li>Who requested a remote session, for which computer, its permissions, status, start and end time, and lifecycle events.</li>
        <li>Security-relevant actions (sign-ins, member and device changes) with time and IP address, kept in your organization’s audit log.</li>
      </ul>
      <h3>Screen content</h3>
      <p>
        Screen video and input travel directly between the two computers over an encrypted WebRTC connection. A TURN relay, when used, forwards only encrypted packets. <mark className="rounded bg-warning-soft px-1 text-warning">[Legal to confirm: statement on recording/retention of screen content.]</mark>
      </p>
      <h3>Contact form</h3>
      <p>Name, e-mail, company, subject and message you send us.</p>
      <h2>2. Why we process it</h2>
      <ul>
        <li>To provide the service you or your organization signed up for.</li>
        <li>To secure the service, prevent abuse and keep audit records.</li>
        <li>To answer your enquiries.</li>
      </ul>
      <p>
        <mark className="rounded bg-warning-soft px-1 text-warning">[Legal to complete: legal bases under applicable law, retention periods, international transfers and sub-processors.]</mark>
      </p>
      <h2>3. Your rights</h2>
      <p>
        Depending on where you live you may have rights to access, correct, delete or export your data, and to object to processing. Contact us through <ContactLine />.
      </p>
      <h2>4. Contact</h2>
      <p>
        <Company />, <Address />.
      </p>
    </LegalPage>
  );
}

export function Terms() {
  return (
    <LegalPage title="Terms of Service" description="Draft terms of service for DeskFlow.">
      <p>
        These terms govern your use of DeskFlow provided by <Company />. By creating an account you agree to them on behalf of yourself or the organization you represent.
      </p>
      <h2>1. The service</h2>
      <p>DeskFlow lets authorized members of an organization view and, where permitted, control registered computers, and manage devices, people and sessions.</p>
      <h2>2. Acceptable use</h2>
      <ul>
        <li>You may connect only to computers you own or are authorized to access.</li>
        <li>You must not use DeskFlow to access a computer without the knowledge and authorization of its owner or the organization responsible for it.</li>
        <li>You must not attempt to bypass access controls, rate limits or security measures, or interfere with other customers.</li>
      </ul>
      <h2>3. Accounts and organizations</h2>
      <p>You are responsible for your credentials and for the actions of members you invite. Organization owners and admins control membership and access.</p>
      <h2>4. Plans</h2>
      <p>
        New organizations start on the Free plan, with limits shown in the portal. Paid plans are activated by DeskFlow. <mark className="rounded bg-warning-soft px-1 text-warning">[Legal to complete: fees, billing, renewal, cancellation and refunds.]</mark>
      </p>
      <h2>5. Availability and changes</h2>
      <p>
        <mark className="rounded bg-warning-soft px-1 text-warning">[Legal to complete: service levels (if any), maintenance, changes to the service and to these terms.]</mark>
      </p>
      <h2>6. Liability</h2>
      <p>
        <mark className="rounded bg-warning-soft px-1 text-warning">[Legal to complete: warranties, limitation of liability, indemnity, governing law and jurisdiction.]</mark>
      </p>
      <h2>7. Contact</h2>
      <p>
        <Company />, <Address />. Questions: <ContactLine />.
      </p>
    </LegalPage>
  );
}

const cookies: Array<{ name: string; type: string; purpose: string; duration: string }> = [
  { name: 'ph_rt', type: 'Cookie (HttpOnly, set by the DeskFlow API)', purpose: 'Keeps you signed in. Unreadable by scripts; sent only to /api/v1/auth.', duration: 'Until sign-out or the refresh session expires' },
  { name: 'ph_csrf', type: 'Cookie (set by the DeskFlow API)', purpose: 'Protects sign-in renewal and sign-out against cross-site request forgery.', duration: 'Same as ph_rt' },
  { name: 'ph_browser_session', type: 'Cookie (set by this website)', purpose: 'Remembers that this browser session signed in, so “Remember me” can be honoured.', duration: 'Until the browser is closed' },
  { name: 'ph-theme', type: 'Local storage', purpose: 'Your light/dark theme preference.', duration: 'Until cleared' },
  { name: 'ph-remember', type: 'Local storage', purpose: 'Whether you chose “Remember me” at sign-in (yes/no only).', duration: 'Until cleared' },
];

export function Cookies() {
  return (
    <LegalPage title="Cookie Policy" description="The cookies and local storage DeskFlow uses.">
      <p>DeskFlow uses only what is needed to run the website and keep you signed in. We do not use advertising or analytics cookies.</p>
      <h2>What we store</h2>
      <div className="not-prose my-4 overflow-x-auto border-y-2 border-fg">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="font-mono text-[0.68rem] uppercase tracking-[0.1em] text-fg-subtle">
            <tr>
              <th scope="col" className="px-4 py-2.5 font-medium">Name</th>
              <th scope="col" className="px-4 py-2.5 font-medium">Type</th>
              <th scope="col" className="px-4 py-2.5 font-medium">Purpose</th>
              <th scope="col" className="px-4 py-2.5 font-medium">Duration</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {cookies.map((c) => (
              <tr key={c.name}>
                <td className="px-4 py-3 font-mono text-xs text-fg">{c.name}</td>
                <td className="px-4 py-3 text-fg-muted">{c.type}</td>
                <td className="px-4 py-3 text-fg-muted">{c.purpose}</td>
                <td className="px-4 py-3 text-fg-muted">{c.duration}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>Passwords and access tokens are never stored in cookies or local storage by this website.</p>
      <h2>Managing cookies</h2>
      <p>These items are strictly necessary for signing in. Blocking them in your browser will prevent you from using the portal.</p>
      <p>
        <mark className="rounded bg-warning-soft px-1 text-warning">[Legal to confirm whether a consent banner is required in your jurisdictions; none is needed for strictly necessary storage in most.]</mark>
      </p>
    </LegalPage>
  );
}
