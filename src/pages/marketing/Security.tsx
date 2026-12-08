import type { ReactNode } from 'react';
import { Link } from 'react-router';
import type { Availability } from '@/config/site';
import { usePageMeta } from '@/hooks/usePageMeta';
import { Reveal, RevealCard, TextReveal } from '@/motion/Reveal';
import { AvailabilityBadge } from '@/components/ui/Badge';
import { Accordion } from '@/components/ui/Data';
import { ArchitectureDiagram } from '@/components/marketing/Diagrams';
import { FinalCta, PageHero, SectionHead } from '@/components/marketing/Marketing';
import { BusinessWindow, DeviceAccessView, UICaption } from '@/components/marketing/ProductUI';

interface Topic {
  id: string;
  label: string;
  title: string;
  intro: string;
  points: Array<{ text: string; status: Availability }>;
  visual?: ReactNode;
}

const topics: Topic[] = [
  {
    id: 'approval',
    label: 'Owner Approval',
    title: 'The computer owner holds the switch.',
    intro: 'Signing in alone does not allow remote access. Each connection must pass organization checks and the computer owner’s live availability setting.',
    points: [
      { text: 'Only signed-in organization members who own the device, are owners/admins, or hold a device grant can request a session.', status: 'available' },
      { text: 'Every enrolled computer has a one-click connections toggle. Turning it off blocks new requests and closes open sessions immediately.', status: 'available' },
      { text: 'Unattended access additionally requires both the computer’s unattended setting and the organization policy to permit it.', status: 'available' },
      { text: 'Interactive accept/reject dialog on the remote computer for every incoming request.', status: 'planned' },
    ],
    visual: (
      <>
        <BusinessWindow nav="computers">
          <DeviceAccessView on />
        </BusinessWindow>
        <UICaption />
      </>
    ),
  },
  {
    id: 'permissions',
    label: 'Device Access',
    title: 'Least privilege enforced on every input.',
    intro: 'Grants are configured per team member and per computer, and carried on every active session.',
    points: [
      { text: 'Owners and admins assign view-only or full control per computer and can revoke grants anytime.', status: 'available' },
      { text: 'Orbit inspects every input event against the active session permissions. View-only sessions cannot move pointer or keys.', status: 'available' },
      { text: 'File transfer is allowed only on full-control sessions where it is granted. Clipboard access remains disabled until implemented cleanly in both apps.', status: 'available' },
    ],
  },
  {
    id: 'accounts',
    label: 'Authentication',
    title: 'Short-lived tokens and hashed credentials.',
    intro: 'Account authentication avoids persistent secrets in browser storage.',
    points: [
      { text: 'Verified email required at sign-in; passwords (12–128 characters) are hashed with Argon2id.', status: 'available' },
      { text: 'Access tokens last 15 minutes in memory. Refresh tokens use HttpOnly SameSite=Strict cookies with rotation and reuse detection.', status: 'available' },
      { text: 'Sign-in, registration and enrollment routes are rate-limited against repeated failed attempts.', status: 'available' },
      { text: 'Multi-factor authentication (MFA) for user accounts.', status: 'planned' },
    ],
  },
  {
    id: 'devices',
    label: 'Device Identity',
    title: 'Every computer proves who it is.',
    intro: 'Devices authenticate cryptographically rather than relying on computer names or IP addresses.',
    points: [
      { text: 'Enrollment uses a one-time 10-minute token issued after sign-in. Orbit never saves account passwords.', status: 'available' },
      { text: 'Each enrolled computer holds its own Ed25519 key pair for challenge-response authentication scoped strictly to that device.', status: 'available' },
      { text: 'Enrollment adheres to organization role policy and subscription limits.', status: 'available' },
    ],
  },
  {
    id: 'transport',
    label: 'Connection Architecture',
    title: 'DTLS-SRTP media between computers.',
    intro: 'The central service handles authentication and signaling; video and input flow over WebRTC.',
    points: [
      { text: 'Signaling channels use single-use tickets bound to the session, requester and remote computer.', status: 'available' },
      { text: 'Screen video and input share one WebRTC peer connection encrypted with DTLS-SRTP.', status: 'available' },
      { text: 'No inbound ports are required on remote computers. Optional TURN relays forward only encrypted packets.', status: 'available' },
      { text: 'Managed TURN relay infrastructure for restrictive corporate firewalls.', status: 'partial' },
    ],
    visual: <ArchitectureDiagram />,
  },
  {
    id: 'ending',
    label: 'Session Security',
    title: 'Clean teardown and instant revocation.',
    intro: 'Stopping access cleanly releases input state and ends streams immediately.',
    points: [
      { text: 'The requester, device owner, or an organization admin can end an active session at any time from Control or the web portal.', status: 'available' },
      { text: 'Closing a session releases held keyboard state, halts screen capture, and closes the peer connection.', status: 'available' },
      { text: 'Removing a computer revokes its Ed25519 device identity immediately.', status: 'available' },
    ],
  },
  {
    id: 'records',
    label: 'Privacy & Records',
    title: 'Scoped visibility for your organization.',
    intro: 'Operational events remain isolated within each organization.',
    points: [
      { text: 'Sign-ins, session lifecycles, member invitations and device changes are recorded with timestamp and IP address.', status: 'available' },
      { text: 'Every data query is scoped strictly to the signed-in organization.', status: 'available' },
    ],
  },
];

const securityFaq = [
  {
    q: 'Does DeskFlow hold third-party compliance certifications?',
    a: 'No. DeskFlow does not claim SOC 2, ISO 27001, HIPAA, or similar third-party certifications. Security controls are documented directly from what is implemented today.',
  },
  {
    q: 'Can administrators see remote screens from the web browser?',
    a: 'No. The web portal manages devices, access grants, team members and session history. Screen streaming happens exclusively between Control and Orbit.',
  },
  {
    q: 'Are refresh tokens stored in localStorage?',
    a: 'No. Access tokens remain strictly in memory for 15 minutes, and refresh tokens use HttpOnly, SameSite=Strict cookies with rotation.',
  },
];

export default function Security() {
  usePageMeta({ title: 'Security', description: 'Verified authentication, device trust, WebRTC transport encryption, and permission enforcement in DeskFlow.' });
  return (
    <>
      <PageHero
        index="01"
        label="Security Overview"
        title="Verified security controls. Honest boundaries."
        intro="Every security mechanism listed here reflects what ships in Control, Orbit, and the API service today. Partial and planned features are marked explicitly."
      />

      <div className="container-page grid gap-12 py-16 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-14">
        <nav className="hidden lg:block" aria-label="On this page">
          <ol className="sticky top-24 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
            {topics.map((t, i) => (
              <li key={t.id}>
                <a href={`#${t.id}`} className="group flex items-center gap-3 px-4 py-3 font-heading text-xs font-semibold text-fg-muted transition-colors hover:bg-bg-subtle hover:text-fg-strong">
                  <span className="font-mono text-[11px] text-fg-subtle group-hover:text-accent-ink">{String(i + 1).padStart(2, '0')}</span>
                  {t.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="space-y-20">
          {topics.map((t, i) => (
            <section key={t.id} id={t.id} className="scroll-mt-24" aria-labelledby={`${t.id}-title`}>
              <Reveal as="p" className="eyebrow" variant="fade">
                <span className="index">{String(i + 1).padStart(2, '0')}</span>
                {t.label}
              </Reveal>
              <h2 id={`${t.id}-title`} className="display mt-2.5 max-w-3xl text-[clamp(1.75rem,3.2vw,2.5rem)] text-fg-strong">
                <TextReveal text={t.title} />
              </h2>
              <Reveal as="p" className="mt-3 max-w-2xl text-[0.98rem] leading-7 text-fg-muted" delay={0.08}>
                {t.intro}
              </Reveal>
              <div className={t.visual ? 'mt-8 grid gap-8 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]' : 'mt-8'}>
                <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface shadow-xs">
                  {t.points.map((p) => (
                    <RevealCard as="li" key={p.text} variant="fade" className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-4">
                      <span className="text-sm leading-6 text-fg">{p.text}</span>
                      <AvailabilityBadge status={p.status} />
                    </RevealCard>
                  ))}
                </ul>
                {t.visual && <Reveal variant="fade">{t.visual}</Reveal>}
              </div>
            </section>
          ))}

          <section className="rounded-3xl border border-line bg-bg-subtle p-7" aria-labelledby="disclosure-title">
            <p className="eyebrow">
              <span className="index">08</span> Responsible Disclosure
            </p>
            <h2 id="disclosure-title" className="display mt-2.5 text-2xl text-fg-strong">
              Found a vulnerability?
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-fg-muted">
              Report it privately through our{' '}
              <Link to="/contact?subject=security" className="link-underline font-semibold text-accent-ink">
                contact form
              </Link>{' '}
              using the subject “Security”. Please avoid testing against other organizations’ accounts or devices.
            </p>
          </section>

          <section aria-labelledby="sec-faq-title">
            <SectionHead id="sec-faq-title" label="Security FAQ" title="Questions on security & privacy" size="md" />
            <div className="mt-6">
              <Accordion items={securityFaq} />
            </div>
          </section>
        </div>
      </div>

      <FinalCta title="Test owner-approved controls firsthand." text="Create a free organization account, enroll a Windows computer, and inspect how permissions work." />
    </>
  );
}
