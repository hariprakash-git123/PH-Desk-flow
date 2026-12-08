import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { Activity, CreditCard, ExternalLink, LayoutDashboard, LogOut, Menu, MonitorSmartphone, Radio, Settings, Users, X, type LucideIcon } from 'lucide-react';
import { AnimatePresence, m } from 'motion/react';
import { useAuth, useRoles } from '@/auth/AuthProvider';
import { PageTransition } from '@/motion/Navigation';
import { ease, spring } from '@/motion/presets';
import { cn, initials, ROLE_LABEL } from '@/lib/format';
import { Logo, ThemeToggle } from '../layout/Brand';
import { useToast } from '../ui/Overlay';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
  show?: (r: ReturnType<typeof useRoles>) => boolean;
}

const nav: NavItem[] = [
  { to: '/app', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/app/devices', label: 'Devices', icon: MonitorSmartphone },
  { to: '/app/sessions', label: 'Sessions', icon: Radio },
  { to: '/app/activity', label: 'Activity', icon: Activity, show: (r) => r.isAdmin },
  { to: '/app/team', label: 'Team', icon: Users, show: (r) => r.canSeeTeam },
  { to: '/app/billing', label: 'Billing', icon: CreditCard },
  { to: '/app/settings', label: 'Settings', icon: Settings },
];

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const roles = useRoles();
  const { me } = useAuth();
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-5">
        <Logo to="/app" />
      </div>
      <div className="mx-4 mb-4 border-y border-line py-3">
        <p className="label text-fg-subtle">Organization</p>
        <p className="display mt-1 truncate text-[1.2rem] leading-snug text-fg-strong" title={me?.organization.name}>
          {me?.organization.name}
        </p>
        <p className="text-xs text-fg-muted">{me ? ROLE_LABEL[me.role] : ''}</p>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3" aria-label="Portal">
        {nav
          .filter((n) => !n.show || n.show(roles))
          .map((n, idx) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'group relative flex min-h-10 items-center gap-3 overflow-hidden rounded-xl px-3 font-heading text-sm font-semibold transition-colors duration-200',
                  isActive ? 'text-brand-fg' : 'text-fg-muted hover:bg-surface-2 hover:text-fg-strong',
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <m.span layoutId={onNavigate ? 'portal-nav-drawer' : 'portal-nav'} className="absolute inset-0 rounded-xl bg-brand" transition={spring.snappy}>
                      <span className="absolute inset-y-2 left-1 w-[3px] rounded-full bg-accent" />
                    </m.span>
                  )}
                  <n.icon className="relative h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span className="relative flex-1">{n.label}</span>
                  <span className={cn('relative font-mono text-[0.65rem]', isActive ? 'text-brand-fg/65' : 'text-fg-subtle')}>{String(idx + 1).padStart(2, '0')}</span>
                </>
              )}
            </NavLink>
          ))}
      </nav>
      <div className="border-t border-line p-3">
        <Link to="/downloads" className="flex min-h-10 items-center gap-3 rounded-xl px-3 font-mono text-[0.72rem] uppercase tracking-[0.08em] text-fg-muted hover:bg-surface-2 hover:text-fg-strong">
          <ExternalLink className="h-4 w-4" aria-hidden="true" /> Download apps
        </Link>
      </div>
    </div>
  );
}

function UserMenu() {
  const { me, logout } = useAuth();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);
  if (!me) return null;

  const signOut = async () => {
    setBusy(true);
    // On success the route guard redirects to /login as soon as auth state clears.
    await logout().catch(() => {
      toast.error('Sign-out could not reach the server', 'You were signed out on this device. Your session will expire on its own.');
    });
  };

  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="menu" className="group/user flex items-center gap-2.5 rounded-xl p-1 pr-2 transition-colors hover:bg-surface-2">
        <span className="grid h-8 w-8 place-items-center rounded-xl bg-brand font-mono text-[0.7rem] font-semibold text-brand-fg transition-colors duration-300 group-hover/user:bg-accent group-hover/user:text-accent-fg">{initials(me.user.name)}</span>
        <span className="hidden text-left sm:block">
          <span className="block max-w-40 truncate text-sm font-medium leading-tight">{me.user.name}</span>
          <span className="block max-w-40 truncate text-xs leading-tight text-fg-muted">{me.user.email}</span>
        </span>
      </button>
      <AnimatePresence>
      {open && (
        <m.div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-60 origin-top-right rounded-xl border border-line bg-surface p-1.5 shadow-pop"
          initial={{ opacity: 0, scale: 0.95, y: -4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: -4, transition: { duration: 0.12 } }}
          transition={{ duration: 0.2, ease: ease.out }}
        >
          <div className="px-3 py-2 sm:hidden">
            <p className="truncate text-sm font-medium">{me.user.name}</p>
            <p className="truncate text-xs text-fg-muted">{me.user.email}</p>
          </div>
          <Link role="menuitem" to="/app/settings" onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm hover:bg-surface-2">
            <Settings className="h-4 w-4 text-fg-subtle" aria-hidden="true" /> Settings
          </Link>
          <Link role="menuitem" to="/" className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm hover:bg-surface-2">
            <ExternalLink className="h-4 w-4 text-fg-subtle" aria-hidden="true" /> Website
          </Link>
          <div className="my-1 h-px bg-line" />
          <button role="menuitem" type="button" onClick={signOut} disabled={busy} className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm text-danger hover:bg-danger-soft disabled:opacity-50">
            <LogOut className="h-4 w-4" aria-hidden="true" /> {busy ? 'Signing out…' : 'Sign out'}
          </button>
        </m.div>
      )}
      </AnimatePresence>
    </div>
  );
}

export function PortalLayout() {
  const [drawer, setDrawer] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setDrawer(false), [pathname]);
  useEffect(() => {
    if (!drawer) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDrawer(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [drawer]);

  return (
    <div className="min-h-dvh bg-bg">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-surface focus:px-3 focus:py-2 focus:text-sm focus:shadow-pop">
        Skip to content
      </a>
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-line bg-bg-subtle lg:block">
        <SidebarNav />
      </aside>
      <AnimatePresence>
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Portal navigation">
          <m.div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={() => setDrawer(false)} aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <m.div
            className="absolute inset-y-0 left-0 w-72 max-w-[85vw] border-r border-line bg-bg-subtle shadow-pop"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%', transition: { duration: 0.22, ease: ease.inOut } }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
          >
            <button type="button" onClick={() => setDrawer(false)} className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-md hover:bg-surface-2" aria-label="Close navigation">
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            <SidebarNav onNavigate={() => setDrawer(false)} />
          </m.div>
        </div>
      )}
      </AnimatePresence>
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-bg/92 px-4 backdrop-blur-sm sm:px-6">
          <button type="button" onClick={() => setDrawer(true)} className="-ml-1 grid h-10 w-10 place-items-center rounded-md hover:bg-surface-2 lg:hidden" aria-label="Open navigation" aria-expanded={drawer}>
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <div className="lg:hidden">
            <Logo to="/app" />
          </div>
          <div className="ml-auto flex items-center gap-1.5">
            <ThemeToggle />
            <UserMenu />
          </div>
        </header>
        <main id="main" tabIndex={-1} className="mx-auto w-full max-w-7xl px-4 py-6 outline-none sm:px-6 sm:py-8 lg:px-8">
          <PageTransition>
            <Outlet />
          </PageTransition>
        </main>
      </div>
    </div>
  );
}

/** Page title row used by every portal page. */
export function PortalHeader({ title, description, actions, back }: { title: ReactNode; description?: ReactNode; actions?: ReactNode; back?: ReactNode }) {
  return (
    <div className="mb-6">
      {back && <div className="mb-3">{back}</div>}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="display break-words text-[clamp(1.75rem,3vw,2.35rem)] text-fg-strong">{title}</h1>
          {description && <p className="mt-1 text-sm text-fg-muted">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}