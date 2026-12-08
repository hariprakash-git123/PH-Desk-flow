import { useState } from 'react';
import { m } from 'motion/react';
import { Check, Minus } from 'lucide-react';
import { ease, viewportOnce } from '@/motion/presets';
import { prefersReducedMotion } from '@/motion/Reveal';

const accessRows: Array<{ what: string; view: boolean | string; full: boolean | string }> = [
  { what: 'See the remote screen', view: true, full: true },
  { what: 'Move the pointer, click and scroll', view: false, full: true },
  { what: 'Type on the remote computer', view: false, full: true },
  { what: 'Clipboard', view: 'Planned', full: 'Planned' },
  { what: 'File transfer', view: false, full: true },
];

function Mark({ v }: { v: boolean | string }) {
  if (v === true) return <Check className="h-4.5 w-4.5 text-accent-ink" strokeWidth={2.25} aria-label="Yes" />;
  if (v === false) return <Minus className="h-4 w-4 text-fg-subtle" aria-label="No" />;
  return <span className="rounded-full border border-line bg-surface-2 px-2 py-0.5 font-mono text-[10px] font-medium text-fg-muted">{v}</span>;
}

/** Permission matrix matching PH Business and PH Streamer agent checks. */
export function AccessTable() {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
      <table className="w-full text-left">
        <caption className="sr-only">What each access level allows</caption>
        <thead>
          <tr className="border-b border-line bg-bg-subtle">
            <th scope="col" className="px-5 py-3.5 font-heading text-xs font-semibold uppercase tracking-[0.06em] text-fg-muted">
              During a session
            </th>
            <th scope="col" className="w-28 px-3 py-3.5 text-center font-heading text-xs font-semibold uppercase tracking-[0.06em] text-fg-muted">
              View only
            </th>
            <th scope="col" className="w-28 px-3 py-3.5 text-center font-heading text-xs font-semibold uppercase tracking-[0.06em] text-fg-strong">
              Full control
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {accessRows.map((r) => (
            <tr key={r.what} className="transition-colors hover:bg-bg-subtle/60">
              <th scope="row" className="px-5 py-3.5 text-sm font-medium text-fg-strong">
                {r.what}
              </th>
              <td className="px-3 py-3.5">
                <span className="flex justify-center">
                  <Mark v={r.view} />
                </span>
              </td>
              <td className="px-3 py-3.5">
                <span className="flex justify-center">
                  <Mark v={r.full} />
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="border-t border-line bg-bg-subtle/60 px-5 py-3 font-mono text-[11px] text-fg-muted">
        Orbit verifies every incoming input event against the active session permissions.
      </p>
    </div>
  );
}

/** WebSocket signaling + direct WebRTC DTLS-SRTP connection diagram. */
export function ArchitectureDiagram() {
  const [reduce] = useState(prefersReducedMotion);
  const draw = (delay: number) =>
    reduce ? {} : { initial: { pathLength: 0 }, whileInView: { pathLength: 1 }, viewport: viewportOnce, transition: { delay, duration: 1, ease: ease.out } };

  return (
    <figure className="ph-scene rounded-2xl border border-line bg-surface p-5 shadow-card">
      <svg viewBox="0 0 640 300" className="h-auto w-full" role="img" aria-labelledby="arch-cap">
        <title id="arch-cap">
          Control and Orbit exchange signaling through the DeskFlow service; screen and input travel directly between them over WebRTC, or through a TURN relay when one is configured and needed.
        </title>
        {/* signaling */}
        <m.path d="M140 205 V120 H270" fill="none" stroke="var(--fg)" strokeWidth="1.5" strokeDasharray="5 5" {...draw(0.1)} />
        <m.path d="M500 205 V120 H370" fill="none" stroke="var(--fg)" strokeWidth="1.5" strokeDasharray="5 5" {...draw(0.3)} />
        {/* media, direct */}
        <m.path d="M210 238 H430" fill="none" stroke="var(--accent)" strokeWidth="3.5" {...draw(0.9)} />
        {/* relay fallback */}
        <m.path d="M210 262 C 270 292, 370 292, 430 262" fill="none" stroke="var(--fg-subtle)" strokeWidth="1.25" strokeDasharray="2 6" {...draw(1.4)} />
        <g fontFamily="var(--font-sans)" fill="var(--fg)">
          <rect x="270" y="88" width="100" height="64" rx="10" fill="var(--bg-subtle)" stroke="var(--line-strong)" strokeWidth="1.5" />
          <text x="320" y="114" textAnchor="middle" fontFamily="var(--font-heading)" fontSize="14" fontWeight="700">SERVICE</text>
          <text x="320" y="133" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="9.5" fill="var(--fg-muted)">API · signaling</text>

          <rect x="70" y="205" width="140" height="64" rx="10" fill="var(--surface)" stroke="var(--fg)" strokeWidth="1.5" />
          <text x="140" y="231" textAnchor="middle" fontFamily="var(--font-heading)" fontSize="14" fontWeight="700">CONTROL</text>
          <text x="140" y="250" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="9.5" fill="var(--fg-muted)">technician · viewer</text>

          <rect x="430" y="205" width="140" height="64" rx="10" fill="var(--surface)" stroke="var(--fg)" strokeWidth="1.5" />
          <text x="500" y="231" textAnchor="middle" fontFamily="var(--font-heading)" fontSize="14" fontWeight="700">ORBIT</text>
          <text x="500" y="250" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="9.5" fill="var(--fg-muted)">remote host · agent</text>

          <text x="320" y="228" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="9" fontWeight="600" fill="var(--accent-ink)" letterSpacing="0.8">
            SCREEN + INPUT · WEBRTC · DTLS-SRTP
          </text>
          <text x="320" y="295" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="8.5" fill="var(--fg-subtle)" letterSpacing="0.8">
            TURN RELAY · ONLY WHEN CONFIGURED
          </text>
          <text x="150" y="112" fontFamily="var(--font-mono)" fontSize="9" fill="var(--fg-muted)" letterSpacing="0.8">
            WEBSOCKET
          </text>
          <text x="410" y="112" fontFamily="var(--font-mono)" fontSize="9" fill="var(--fg-muted)" letterSpacing="0.8">
            WEBSOCKET
          </text>
          <text x="320" y="36" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="9" fill="var(--fg-subtle)" letterSpacing="0.8">
            NO INBOUND PORTS ON SUPPORTED COMPUTERS
          </text>
          <line x1="320" y1="46" x2="320" y2="88" stroke="var(--line-strong)" strokeWidth="1" />
        </g>
      </svg>
      <figcaption className="mt-4 grid gap-2 border-t border-line pt-3.5 font-mono text-[11px] uppercase tracking-[0.08em] text-fg-muted sm:grid-cols-3">
        <span className="flex items-center gap-2">
          <span className="w-6 border-t-[1.5px] border-dashed border-fg" aria-hidden="true" /> Signaling
        </span>
        <span className="flex items-center gap-2">
          <span className="h-1 w-6 rounded-full bg-accent" aria-hidden="true" /> Screen &amp; input
        </span>
        <span className="flex items-center gap-2">
          <span className="w-6 border-t border-dotted border-fg-subtle" aria-hidden="true" /> Relay fallback
        </span>
      </figcaption>
    </figure>
  );
}
