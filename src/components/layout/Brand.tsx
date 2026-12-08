import { Link } from 'react-router';
import { Monitor, Moon, Sun } from 'lucide-react';
import { AnimatePresence, m } from 'motion/react';
import { cn } from '@/lib/format';
import { useTheme, type ThemePreference } from '@/theme/ThemeProvider';
import {
  MARK_BEZEL, MARK_BUTTONS, MARK_CABLE_IN, MARK_LINE, MARK_MONITOR, MARK_MOUSE, MARK_OFFSET, MARK_STAND, MARK_STROKE, MARK_TILE, MARK_WHEEL,
} from './logo-geometry';

/**
 * The DeskFlow mark: the one logo component used everywhere (header, footer, loaders, product illustrations).
 * Geometry and colours come from logo-geometry.ts, which public/favicon.svg also matches.
 */
export function LogoMark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('h-8 w-8 shrink-0', className)} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <rect width="32" height="32" rx="7" fill={MARK_TILE} />
      {/* hairline edge so the tile stays distinct on the dark theme */}
      <rect x="0.5" y="0.5" width="31" height="31" rx="6.5" fill="none" className="stroke-transparent dark:stroke-white/15" />
      <g transform={MARK_OFFSET} fill="none" stroke={MARK_LINE} strokeWidth={MARK_STROKE} strokeLinecap="round" strokeLinejoin="round">
        <path d={MARK_MONITOR} />
        <path d={MARK_BEZEL} />
        <path d={MARK_STAND} />
        <rect {...MARK_MOUSE} fill={MARK_TILE} />
        <path d={MARK_BUTTONS} strokeLinecap="butt" />
        <path d={MARK_CABLE_IN} />
        <rect {...MARK_WHEEL} fill={MARK_TILE} />
      </g>
    </svg>
  );
}

/** Mark + DeskFlow wordmark rendered in Plus Jakarta Sans. */
export function Logo({ to = '/', className, inverse, compact }: { to?: string; className?: string; inverse?: boolean; compact?: boolean }) {
  return (
    <Link to={to} className={cn('group/logo inline-flex items-center gap-2.5', className)} aria-label="DeskFlow home">
      <LogoMark />
      {!compact && (
        <span className={cn('whitespace-nowrap font-heading text-[1.15rem] font-bold tracking-[-0.02em]', inverse ? 'text-brand-fg' : 'text-fg-strong')}>
          DeskFlow
        </span>
      )}
    </Link>
  );
}

export function ThemeToggle({ className }: { className?: string }) {
  const { resolved, toggle } = useTheme();
  const dark = resolved === 'dark';
  return (
    <button
      type="button"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        toggle({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
      }}
      className={cn('relative grid h-9 w-9 place-items-center overflow-hidden rounded-lg text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg-strong', className)}
      aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={dark ? 'Cloud White theme' : 'Charcoal theme'}
    >
      <AnimatePresence mode="wait" initial={false}>
        <m.span key={resolved} className="grid place-items-center" initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }} transition={{ duration: 0.18 }}>
          {dark ? <Sun className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" /> : <Moon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />}
        </m.span>
      </AnimatePresence>
    </button>
  );
}

/** Three-way selector used in portal settings. */
export function ThemeSelector() {
  const { preference, setPreference } = useTheme();
  const options: Array<{ value: ThemePreference; label: string; icon: typeof Sun }> = [
    { value: 'light', label: 'Cloud White', icon: Sun },
    { value: 'dark', label: 'Charcoal', icon: Moon },
    { value: 'system', label: 'System', icon: Monitor },
  ];
  return (
    <div role="radiogroup" aria-label="Theme" className="grid grid-cols-3 overflow-hidden rounded-xl border border-line bg-surface sm:max-w-md">
      {options.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={preference === value}
          onClick={() => setPreference(value)}
          className={cn(
            'flex flex-col items-center gap-2 border-l border-line px-3 py-4 text-xs font-semibold transition-colors first:border-l-0',
            preference === value ? 'bg-brand text-brand-fg' : 'bg-surface text-fg-muted hover:bg-surface-2 hover:text-fg-strong',
          )}
        >
          <Icon className={cn('h-4 w-4', preference === value && 'text-accent')} strokeWidth={1.75} aria-hidden="true" />
          {label}
        </button>
      ))}
    </div>
  );
}
