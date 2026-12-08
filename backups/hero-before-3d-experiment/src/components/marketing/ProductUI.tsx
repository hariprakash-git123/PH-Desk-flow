import { useState, type ReactNode } from 'react';
import { m, useReducedMotion } from 'motion/react';
import { Check, ChevronRight, Circle, History, Laptop, Maximize2, Monitor, Pause, Plus, Search, Server, ShieldCheck, Square, User } from 'lucide-react';
import { cn } from '@/lib/format';
import { ease } from '@/motion/presets';

/**
 * Translucent Cloud White Liquid Glass recreations of PH Remote interfaces.
 * Device names and IDs are realistic examples; no customer data is fetched.
 */

export const demoComputers = [
  { name: 'Office PC', id: 'DEV-OFF-014', owner: 'Asha Rao', os: 'Windows 11 Pro', online: true, mode: 'Full control' },
  { name: 'Home Laptop', id: 'DEV-LAP-082', owner: 'Ben Ortiz', os: 'Windows 11 Home', online: true, mode: 'Attended' },
  { name: 'Server', id: 'DEV-SRV-003', owner: 'IT Ops', os: 'Windows Server 2022', online: true, mode: 'Unattended' },
  { name: 'Warehouse terminal', id: 'DEV-WHS-109', owner: 'Chen Li', os: 'Windows 11 Pro', online: false, mode: 'Offline' },
];

/* ------------------------------------------------------------------ Hero Floating Liquid Glass Dashboard */

const heroDevices = [
  {
    name: 'Office PC',
    code: 'WIN-OFF-014',
    os: 'Windows 11 Pro',
    owner: 'Asha Rao',
    access: 'Full control',
    latency: '14 ms · Direct',
    online: true,
    icon: Monitor,
  },
  {
    name: 'Home Laptop',
    code: 'WIN-LAP-082',
    os: 'Windows 11 Home',
    owner: 'Ben Ortiz',
    access: 'Attended',
    latency: '22 ms · Direct',
    online: true,
    icon: Laptop,
  },
  {
    name: 'Server',
    code: 'WIN-SRV-003',
    os: 'Windows Server',
    owner: 'Core Ops',
    access: 'Policy gated',
    latency: '9 ms · Direct',
    online: true,
    icon: Server,
  },
];

export function HeroDashboardPreview() {
  const [selected, setSelected] = useState(0);
  const active = heroDevices[selected]!;
  const reduce = useReducedMotion();

  return (
    <div className="relative mx-auto w-full max-w-[36rem]">
      {/* Subtle Burnt Copper reflection shape behind the frosted glass panel */}
      <div className="pointer-events-none absolute -right-4 -top-4 h-28 w-28 rounded-full bg-[#B96E43]/22" aria-hidden="true" />
      <div className="pointer-events-none absolute -inset-6 rounded-[32px] bg-[radial-gradient(circle_at_82%_16%,rgb(185_110_67/0.14),transparent_52%)]" aria-hidden="true" />

      {/* Outer translucent Liquid Glass container */}
      <m.div
        initial={reduce ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: ease.out, delay: 0.15 }}
        className="glass-panel relative overflow-hidden rounded-3xl p-4 sm:p-5"
      >
        {/* Header bar */}
        <div className="flex items-center justify-between gap-3 border-b border-line pb-3.5">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-accent/35 bg-accent-soft text-accent">
              <Monitor className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="font-heading text-xs font-bold text-fg-strong">My Computers</p>
              <p className="font-mono text-[10px] text-fg-muted">3 of 3 endpoints reachable</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 font-mono text-[10px] font-medium text-fg-strong shadow-xs">
            <span>3 Online</span>
            <span className="h-2 w-2 animate-pulse-dot rounded-full bg-success" aria-hidden="true" />
          </span>
        </div>

        {/* White Device Cards */}
        <div className="mt-4 space-y-2.5">
          {heroDevices.map((d, idx) => {
            const Icon = d.icon;
            const isSelected = idx === selected;
            return (
              <button
                key={d.code}
                type="button"
                onClick={() => setSelected(idx)}
                className={cn(
                  'flex w-full items-center gap-3.5 rounded-2xl border bg-surface/95 p-3.5 text-left shadow-xs transition-all duration-200',
                  isSelected
                    ? 'border-accent shadow-card ring-1 ring-accent/25'
                    : 'border-line hover:border-line-strong hover:bg-surface',
                )}
              >
                <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-xl border', isSelected ? 'border-accent/40 bg-accent-soft text-accent' : 'border-line bg-bg-subtle text-fg-strong')}>
                  <Icon className="h-4.5 w-4.5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="truncate font-heading text-sm font-bold text-fg-strong">{d.name}</span>
                    <span className="inline-flex items-center gap-1 font-mono text-[10.5px] font-medium text-success">
                      <span className="h-1.5 w-1.5 rounded-full bg-success" />
                      Online
                    </span>
                  </span>
                  <span className="mt-0.5 block truncate font-mono text-[11px] text-fg-muted">
                    {d.code} · {d.os} · {d.owner}
                  </span>
                </span>
                <ChevronRight className={cn('h-4 w-4 shrink-0 transition-transform', isSelected ? 'translate-x-0.5 text-accent' : 'text-fg-subtle')} aria-hidden="true" />
              </button>
            );
          })}
        </div>

        {/* Active session readiness bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface/90 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            <div className="font-mono text-[11px] text-fg-muted">
              <span className="font-semibold text-fg-strong">{active.name}</span> · {active.access}
            </div>
          </div>
          <span className="font-mono text-[11px] font-medium text-accent">{active.latency}</span>
        </div>
      </m.div>

      {/* Floating translucent status pill placed cleanly below card so metrics stay unobstructed */}
      <m.div
        animate={reduce ? undefined : { y: [0, -3, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        className="glass-panel mt-3 ml-auto flex w-fit items-center gap-2.5 rounded-2xl px-4 py-2"
      >
        <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
        <span className="font-mono text-[11px] font-medium text-fg-strong">
          PH Streamer verified · Owner approval active
        </span>
      </m.div>
    </div>
  );
}

/* ------------------------------------------------------------------ window chrome (translucent white Liquid Glass) */

export function AppWindow({ title, children, className, footer }: { title: string; children: ReactNode; className?: string; footer?: ReactNode }) {
  return (
    <div className={cn('ph-scene glass-panel @container overflow-hidden rounded-2xl border border-line bg-surface/90 text-fg-strong shadow-card', className)}>
      <div className="flex h-9 items-center gap-2 border-b border-line bg-bg-subtle/90 pl-3.5">
        <svg viewBox="0 0 32 32" className="h-4 w-4" aria-hidden="true">
          <rect width="32" height="32" rx="6" fill="#263238" />
          <g fill="#ffffff">
            <rect x="6" y="7" width="3" height="18" />
            <path fillRule="evenodd" d="M9 7h4.8v9.6H9zM9 9.6h2V14H9z" />
            <rect x="16.5" y="7" width="3" height="18" />
            <rect x="23" y="7" width="3" height="18" />
          </g>
          <rect x="19.5" y="14.4" width="3.5" height="3" fill="#d93829" />
        </svg>
        <span className="truncate font-heading text-xs font-semibold text-fg-strong">{title}</span>
        <span className="ml-auto flex h-full items-stretch" aria-hidden="true">
          <span className="grid w-8 place-items-center text-fg-subtle">
            <span className="h-px w-2.5 bg-current" />
          </span>
          <span className="grid w-8 place-items-center text-fg-subtle">
            <span className="h-2.5 w-2.5 border border-current" />
          </span>
          <span className="grid w-8 place-items-center text-fg-subtle">
            <span className="relative h-3 w-3 before:absolute before:left-1/2 before:top-0 before:h-full before:w-px before:rotate-45 before:bg-current after:absolute after:left-1/2 after:top-0 after:h-full after:w-px after:-rotate-45 after:bg-current" />
          </span>
        </span>
      </div>
      {children}
      {footer}
    </div>
  );
}

/* ------------------------------------------------------------------ PH Remote Business */

type BusinessNav = 'computers' | 'history' | 'account';

export function BusinessWindow({ nav = 'computers', children, className, statusRight }: { nav?: BusinessNav; children: ReactNode; className?: string; statusRight?: ReactNode }) {
  const items: Array<{ id: BusinessNav; label: string; icon: typeof Monitor }> = [
    { id: 'computers', label: 'My Computers', icon: Monitor },
    { id: 'history', label: 'Session History', icon: History },
    { id: 'account', label: 'My Account', icon: User },
  ];
  return (
    <AppWindow
      title="PH Remote Business"
      className={className}
      footer={
        <div className="flex h-7 items-center gap-3 border-t border-line bg-bg-subtle/90 px-3.5 font-mono text-[10px] text-fg-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-success" /> Service connected
          </span>
          {statusRight && <span className="ml-auto font-semibold text-accent">{statusRight}</span>}
        </div>
      }
    >
      <div className="grid bg-surface/75 @[460px]:grid-cols-[9.75rem_minmax(0,1fr)]">
        <nav className="hidden border-r border-line bg-bg-subtle/75 p-2.5 @[460px]:block" aria-label="PH Business navigation (illustration)">
          <p className="px-2 pb-1.5 pt-1 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-fg-subtle">Navigation</p>
          <ul className="space-y-1">
            {items.map((it) => (
              <li
                key={it.id}
                className={cn(
                  'flex items-center gap-2 rounded-lg px-2.5 py-1.5 font-heading text-[11px]',
                  nav === it.id ? 'border border-accent/35 bg-surface font-semibold text-fg-strong shadow-xs' : 'text-fg-muted',
                )}
              >
                <it.icon className={cn('h-3.5 w-3.5', nav === it.id && 'text-accent')} strokeWidth={1.75} aria-hidden="true" />
                {it.label}
              </li>
            ))}
          </ul>
          <p className="mt-4 flex items-center gap-1.5 rounded-lg border border-dashed border-line-strong bg-surface/80 px-2.5 py-1.5 text-[10.5px] text-fg-muted">
            <Plus className="h-3 w-3 text-accent" aria-hidden="true" /> Add a computer
          </p>
        </nav>
        <div className="min-w-0 bg-surface/65">{children}</div>
      </div>
    </AppWindow>
  );
}

/** "My Computers" list in translucent white Liquid Glass style. */
export function ComputersView({ selected, pressing, animateIn }: { selected?: number; pressing?: boolean; animateIn?: boolean }) {
  return (
    <div className="p-3.5">
      <div className="flex items-center justify-between gap-2">
        <p className="font-heading text-[13px] font-bold text-fg-strong">My Computers</p>
        <span className="rounded-full border border-line bg-surface px-2 py-0.5 font-mono text-[10px] text-fg-muted">3 of 4 online</span>
      </div>
      <div className="mt-2.5 flex items-center gap-2 rounded-lg border border-line bg-bg-subtle px-2.5 py-1.5 text-[10.5px] text-fg-muted">
        <Search className="h-3 w-3 text-fg-subtle" aria-hidden="true" /> Search by computer name or owner...
      </div>
      <m.ul className="mt-2.5 divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface" initial={animateIn ? 'hidden' : false} animate="shown" variants={{ hidden: {}, shown: { transition: { staggerChildren: 0.07 } } }}>
        {demoComputers.map((c, i) => (
          <m.li
            key={c.name}
            variants={{ hidden: { opacity: 0, x: -8 }, shown: { opacity: 1, x: 0 } }}
            className={cn('relative flex items-center gap-2.5 px-3 py-2.5 transition-colors', selected === i ? 'bg-accent-soft/45' : '', !c.online && 'opacity-55')}
          >
            {selected === i && <m.span layoutId="ui-row" className="absolute inset-y-0 left-0 w-[3px] bg-accent" />}
            <span className="relative grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-line bg-bg-subtle">
              <Monitor className="h-3.5 w-3.5 text-fg-strong" strokeWidth={1.75} aria-hidden="true" />
              <span className={cn('absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full border border-surface', c.online ? 'bg-success' : 'bg-fg-subtle')} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-heading text-[11.5px] font-semibold text-fg-strong">{c.name}</span>
              <span className="block truncate font-mono text-[9.5px] text-fg-muted">
                {c.id} · {c.owner}
              </span>
            </span>
            {c.online ? (
              <m.span
                className={cn('rounded-lg px-2.5 py-1 font-heading text-[10px] font-semibold', selected === i ? 'bg-accent text-fg-strong' : 'border border-line bg-bg-subtle text-fg-strong')}
                animate={pressing && selected === i ? { scale: [1, 0.92, 1] } : undefined}
                transition={{ duration: 0.4, delay: 0.9 }}
              >
                Connect
              </m.span>
            ) : (
              <span className="font-mono text-[10px] text-fg-subtle">Offline</span>
            )}
          </m.li>
        ))}
      </m.ul>
    </div>
  );
}

/** Simulated remote desktop screen preview using clean Cloud White + Soft Grey surfaces. */
export function RemoteScreen({ cursor = true, className }: { cursor?: boolean; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <div className={cn('relative aspect-[16/10] overflow-hidden rounded-xl border border-line bg-bg-subtle', className)}>
      <div className="absolute inset-0 bg-[linear-gradient(160deg,#ffffff_0%,#eef0ef_100%)]" />
      <div className="absolute left-[6%] top-[9%] w-[54%] rounded-lg border border-line bg-surface shadow-card">
        <div className="flex h-[9%] min-h-3 items-center justify-between border-b border-line px-2">
          <span className="h-1 w-8 rounded-full bg-line-strong" />
          <span className="flex gap-1">
            <span className="h-1 w-1 rounded-full bg-line-strong" />
            <span className="h-1 w-1 rounded-full bg-line-strong" />
          </span>
        </div>
        <div className="space-y-1.5 p-2.5">
          <div className="h-1.5 w-2/3 rounded-full bg-fg-strong/20" />
          <div className="h-1.5 w-1/2 rounded-full bg-line-strong" />
          <div className="mt-2 grid grid-cols-3 gap-1">
            <div className="h-5 rounded bg-accent/25" />
            <div className="h-5 rounded bg-surface-2" />
            <div className="h-5 rounded bg-surface-2" />
          </div>
          <div className="h-1.5 w-3/4 rounded-full bg-line" />
        </div>
      </div>
      <div className="absolute bottom-[16%] right-[6%] w-[38%] rounded-lg border border-line bg-surface shadow-card">
        <div className="flex h-3 items-center border-b border-line px-1.5">
          <span className="h-1 w-6 rounded-full bg-line-strong" />
        </div>
        <div className="space-y-1 p-2">
          <div className="h-1.5 w-full rounded-full bg-line" />
          <div className="h-1.5 w-4/5 rounded-full bg-line" />
          <div className="ml-auto mt-1 h-3 w-10 rounded bg-accent" />
        </div>
      </div>
      {cursor && (
        <m.div
          className="pointer-events-none absolute inset-0"
          initial={{ x: '58%', y: '44%' }}
          animate={reduce ? { x: '58%', y: '44%' } : { x: ['58%', '30%', '34%', '76%', '84%', '58%'], y: ['44%', '22%', '38%', '60%', '78%', '44%'] }}
          transition={{ duration: 10, ease: 'easeInOut', repeat: Infinity, times: [0, 0.2, 0.36, 0.6, 0.8, 1] }}
        >
          <svg className="h-4 w-4 drop-shadow" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 3l7 17 2.5-7L21 10.5z" fill="#ffffff" stroke="#263238" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
        </m.div>
      )}
      <div className="absolute inset-x-0 bottom-0 flex h-[9%] items-center justify-center gap-1.5 border-t border-line bg-surface/85 backdrop-blur-xs">
        {[0, 1, 2, 3, 4].map((i) => (
          <span key={i} className={cn('aspect-square h-[55%] rounded-[2px]', i === 1 ? 'bg-accent' : 'bg-line-strong')} />
        ))}
      </div>
    </div>
  );
}

/** Remote session view inside PH Business. */
export function RemoteView({ control = true, state = 'Connected', path = 'Direct' }: { control?: boolean; state?: 'Connecting' | 'Connected'; path?: 'Direct' | 'Relay' }) {
  return (
    <div className="p-3">
      <div className="mb-2.5 flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
        <span className="mr-auto truncate font-heading text-xs font-bold text-fg-strong">Office PC</span>
        <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5', state === 'Connected' ? 'bg-success-soft text-success' : 'bg-surface-2 text-fg-muted')}>
          <Circle className="h-1.5 w-1.5 fill-current" aria-hidden="true" /> {state}
        </span>
        <span className="rounded-full border border-line bg-surface px-2 py-0.5 text-fg-muted">{path}</span>
        <span className={cn('hidden items-center gap-1 rounded-full px-2 py-0.5 @[380px]:inline-flex', control ? 'border border-accent/35 bg-accent-soft text-accent-soft-fg' : 'border border-line text-fg-muted')}>
          {control ? <Check className="h-2.5 w-2.5 text-accent" aria-hidden="true" /> : <Pause className="h-2.5 w-2.5" aria-hidden="true" />}
          {control ? 'Control on' : 'Control paused'}
        </span>
        <span className="hidden items-center gap-1 rounded-full border border-line px-2 py-0.5 text-fg-muted @[520px]:inline-flex">
          <Maximize2 className="h-2.5 w-2.5" aria-hidden="true" /> Full screen
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-danger-soft px-2 py-0.5 text-danger">
          <Square className="h-2 w-2" aria-hidden="true" /> Disconnect
        </span>
      </div>
      <RemoteScreen />
    </div>
  );
}

export const demoHistory = [
  { computer: 'Office PC', tech: 'Asha Rao', started: '09:12', duration: '18m', outcome: 'Ended' },
  { computer: 'Server', tech: 'Chen Li', started: 'Yesterday', duration: '42m', outcome: 'Ended' },
  { computer: 'Home Laptop', tech: 'Asha Rao', started: 'Mon', duration: '7m', outcome: 'Ended' },
];

export function HistoryView({ highlightFirst, fresh }: { highlightFirst?: boolean; fresh?: boolean }) {
  return (
    <div className="p-3.5">
      <p className="font-heading text-[13px] font-bold text-fg-strong">Session History</p>
      <div className="mt-2 flex items-center gap-2 rounded-lg border border-line bg-bg-subtle px-2.5 py-1.5 text-[10.5px] text-fg-muted">
        <Search className="h-3 w-3 text-fg-subtle" aria-hidden="true" /> Filter by device, technician, or session ID...
      </div>
      <table className="mt-2.5 w-full overflow-hidden rounded-xl border border-line bg-surface text-left text-[10.5px]">
        <thead className="bg-bg-subtle font-mono text-[9px] uppercase tracking-[0.08em] text-fg-muted">
          <tr>
            <th className="px-2.5 py-2 font-medium">Target Computer</th>
            <th className="hidden px-2.5 py-2 font-medium @[420px]:table-cell">Technician</th>
            <th className="px-2.5 py-2 font-medium">Started At</th>
            <th className="px-2.5 py-2 font-medium">Duration</th>
            <th className="px-2.5 py-2 font-medium">Outcome</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {demoHistory.map((h, i) => (
            <m.tr
              key={h.computer + h.started}
              className={cn(highlightFirst && i === 0 && 'bg-accent-soft/45')}
              initial={fresh && i === 0 ? { opacity: 0, y: -10 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.5 }}
            >
              <td className="px-2.5 py-2 font-medium text-fg-strong">{h.computer}</td>
              <td className="hidden px-2.5 py-2 text-fg-muted @[420px]:table-cell">{h.tech}</td>
              <td className="px-2.5 py-2 font-mono text-fg-muted">{fresh && i === 0 ? 'Just now' : h.started}</td>
              <td className="px-2.5 py-2 font-mono text-fg-muted">{h.duration}</td>
              <td className="px-2.5 py-2 font-mono text-fg-muted">{h.outcome}</td>
            </m.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ------------------------------------------------------------------ PH Streamer */

export function StreamerWindow({ state = 'added', className }: { state?: 'enroll' | 'added'; className?: string }) {
  const added = state === 'added';
  return (
    <AppWindow title="PH Streamer" className={className}>
      <div className="bg-surface/80 p-4">
        <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-fg-subtle">This computer</p>
        <p className="mt-1 font-heading text-[15px] font-bold text-fg-strong">OFFICE-PC-014</p>
        <p className="text-[11px] text-fg-muted">Windows 11 Pro</p>
        <dl className="mt-3 divide-y divide-line border-y border-line text-[11px]">
          <div className="flex justify-between py-2">
            <dt className="text-fg-muted">Account</dt>
            <dd className={cn('font-mono font-medium', added ? 'text-success' : 'text-fg-muted')}>{added ? 'Enrolled' : 'Not added'}</dd>
          </div>
          <div className="flex justify-between py-2">
            <dt className="text-fg-muted">Agent</dt>
            <dd className="font-mono font-medium text-fg-strong">{added ? 'Running' : 'Stopped'}</dd>
          </div>
          <div className="flex justify-between py-2">
            <dt className="text-fg-muted">Service</dt>
            <dd className="font-mono font-medium text-fg-strong">{added ? 'Connected' : 'Not connected'}</dd>
          </div>
        </dl>
        {added ? (
          <div className="mt-3.5 flex h-[2.15rem] items-center justify-between text-[11px]">
            <span className="font-medium text-fg-strong">Start with Windows</span>
            <span className="relative h-4.5 w-8 rounded-full bg-accent">
              <span className="absolute right-0.5 top-0.5 h-3.5 w-3.5 rounded-full bg-white shadow-xs" />
            </span>
          </div>
        ) : (
          <m.p className="mt-3.5 flex h-[2.15rem] items-center justify-center rounded-lg border border-accent bg-accent-soft text-center font-heading text-[11.5px] font-semibold text-fg-strong" animate={{ scale: [1, 0.96, 1] }} transition={{ delay: 1, duration: 0.4 }}>
            Add This Computer
          </m.p>
        )}
        <p className="mt-3 font-mono text-[10px] text-fg-muted">Keep this computer reachable.</p>
      </div>
    </AppWindow>
  );
}

export function UICaption({ children = 'Simulated interface · example device names' }: { children?: ReactNode }) {
  return <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.08em] text-fg-subtle">{children}</p>;
}

const connectOptions = [
  { label: 'View screen', note: 'Always included.', state: 'on' as const },
  { label: 'Mouse control', note: 'Move pointer, click and scroll remotely.', state: 'on' as const },
  { label: 'Keyboard control', note: 'Type on the remote computer.', state: 'on' as const },
  { label: 'Clipboard', note: 'Not available yet: PH Streamer does not support it.', state: 'na' as const },
  { label: 'File transfer', note: 'Not available yet: PH Streamer does not support it.', state: 'na' as const },
];

export function ConnectDialog({ animate }: { animate?: boolean }) {
  return (
    <div className="glass-panel w-full max-w-[19rem] rounded-2xl border border-line bg-surface/95 p-4 text-fg-strong shadow-pop">
      <p className="font-heading text-[13px] font-bold text-fg-strong">Connect to computer</p>
      <p className="font-mono text-[10px] text-fg-muted">Office PC · WIN-OFF-014</p>
      <ul className="mt-3 space-y-2">
        {connectOptions.map((o, i) => (
          <li key={o.label} className={cn('flex gap-2.5', o.state === 'na' && 'opacity-50')}>
            <m.span
              className={cn('mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded border', o.state === 'on' ? 'border-accent bg-accent text-white' : 'border-line-strong bg-bg-subtle')}
              initial={animate && i > 0 && o.state === 'on' ? { scale: 0.4, opacity: 0 } : false}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.35 + i * 0.25, type: 'spring', stiffness: 420, damping: 26 }}
            >
              {o.state === 'on' && <Check className="h-2.5 w-2.5" strokeWidth={3} aria-hidden="true" />}
            </m.span>
            <span>
              <span className="block font-heading text-[11px] font-semibold text-fg-strong">{o.label}</span>
              <span className="block text-[9.5px] leading-snug text-fg-muted">{o.note}</span>
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-3.5 flex justify-end gap-2 text-[10.5px]">
        <span className="rounded-lg border border-line bg-bg-subtle px-3 py-1 font-medium text-fg-muted">Cancel</span>
        <m.span className="rounded-lg bg-accent px-3 py-1 font-heading font-semibold text-white" animate={animate ? { scale: [1, 0.92, 1] } : undefined} transition={{ delay: 1.5, duration: 0.35 }}>
          Connect
        </m.span>
      </div>
    </div>
  );
}

export function DeviceAccessView({ on = true, animate }: { on?: boolean; animate?: boolean }) {
  return (
    <div className="bg-surface/85 p-3.5 text-[11px]">
      <p className="font-heading text-[13px] font-bold text-fg-strong">Office PC</p>
      <p className="font-mono text-[10px] text-fg-muted">WIN-OFF-014 · Windows 11 Pro · Asha Rao</p>
      <div className="mt-3 rounded-xl border border-line bg-bg-subtle p-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-heading font-semibold text-fg-strong">One-click connections</p>
            <p className="mt-0.5 text-[10px] leading-snug text-fg-muted">
              {on ? 'On: permitted team members can connect.' : 'Turned off by the owner: nobody can connect.'}
            </p>
          </div>
          <m.span
            className="relative h-4.5 w-8 shrink-0 rounded-full"
            initial={animate ? { backgroundColor: '#cfd4d2' } : false}
            animate={{ backgroundColor: on ? '#d18b55' : '#cfd4d2' }}
            transition={{ delay: 0.5, duration: 0.25 }}
          >
            <m.span className="absolute top-0.5 h-3.5 w-3.5 rounded-full bg-white shadow-xs" initial={animate ? { left: 2 } : false} animate={{ left: on ? 16 : 2 }} transition={{ delay: 0.5, type: 'spring', stiffness: 420, damping: 30 }} />
          </m.span>
        </div>
        <p className="mt-2 border-t border-line pt-2 text-[9.5px] text-fg-muted">Only the owner of this computer can switch one-click connections on.</p>
      </div>
      <dl className="mt-2.5 divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface font-mono">
        <div className="flex justify-between px-3 py-2">
          <dt className="text-fg-muted">Your access</dt>
          <dd className="font-medium text-fg-strong">Full control</dd>
        </div>
        <div className="flex justify-between px-3 py-2">
          <dt className="text-fg-muted">Session policy</dt>
          <dd className="font-medium text-fg-strong">Attended</dd>
        </div>
      </dl>
    </div>
  );
}
