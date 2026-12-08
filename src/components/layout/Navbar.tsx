import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { AnimatePresence, m } from 'motion/react';
import { ArrowRight, ArrowUpRight, ChevronDown, Download, Menu, X } from 'lucide-react';
import { useAuth } from '@/auth/AuthProvider';
import { solutions } from '@/config/site';
import { cn } from '@/lib/format';
import { ease, spring } from '@/motion/presets';
import { ButtonLink } from '../ui/Button';
import { Logo, LogoMark } from './Brand';

type DropdownKey = 'product' | 'solutions' | null;

const productSubLinks = [
  { to: '/product', label: 'Product Overview', description: 'Control, Orbit & Web Portal' },
  { to: '/features', label: 'Capabilities & Status', description: 'Live availability across every control' },
];

const directLinks = [
  { label: 'Security', to: '/security' },
  { label: 'Pricing', to: '/pricing' },
  { label: 'Resources', to: '/resources' },
  { label: 'Contact', to: '/contact' },
];

function isPathActive(pathname: string, to: string) {
  return pathname === to || pathname.startsWith(`${to}/`);
}

function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { status } = useAuth();
  const { pathname } = useLocation();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    panelRef.current?.querySelector<HTMLElement>('button')?.focus();
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const mobileLinks = [
    { label: 'Product', to: '/product', sub: 'Control, Orbit & Web Portal' },
    { label: 'Solutions', to: '/solutions', sub: 'IT Support, MSPs, Businesses & Remote Staff' },
    { label: 'Security', to: '/security', sub: 'Verified controls & transport encryption' },
    { label: 'Pricing', to: '/pricing', sub: 'Free, Pro and Enterprise plans' },
    { label: 'Resources', to: '/resources', sub: 'Getting started, requirements & FAQ' },
    { label: 'Contact', to: '/contact', sub: 'Reach our team directly' },
  ];

  const downloadsActive = isPathActive(pathname, '/downloads') || isPathActive(pathname, '/download');

  return (
    <AnimatePresence>
      {open && (
        <m.div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="fixed inset-0 z-50 flex flex-col bg-bg text-fg lg:hidden"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12, transition: { duration: 0.2 } }}
          transition={{ duration: 0.25, ease: ease.out }}
        >
          <div className="container-page flex h-16 items-center justify-between border-b border-line">
            <span className="inline-flex items-center gap-2.5">
              <LogoMark />
              <span className="font-heading text-lg font-bold tracking-tight text-fg-strong">DeskFlow</span>
            </span>
            <button type="button" onClick={onClose} className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-surface-2 text-fg-strong" aria-label="Close menu">
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <nav className="container-page flex-1 overflow-y-auto py-5" aria-label="Mobile">
            <ul className="divide-y divide-line">
              {mobileLinks.map((item) => {
                const active = isPathActive(pathname, item.to);
                return (
                  <li key={item.to}>
                    <Link to={item.to} onClick={onClose} className="flex items-center justify-between gap-4 py-3.5" aria-current={active ? 'page' : undefined}>
                      <div>
                        <span className={cn('block font-heading text-lg font-semibold', active ? 'text-accent-ink' : 'text-fg-strong')}>{item.label}</span>
                        <span className="block text-xs text-fg-muted">{item.sub}</span>
                      </div>
                      <ArrowRight className={cn('h-4 w-4 shrink-0', active ? 'text-accent' : 'text-fg-subtle')} aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-4 text-xs font-medium text-fg-muted">
              <Link to="/features" onClick={onClose} className="rounded-full border border-line bg-bg-subtle px-3 py-1.5 hover:text-fg-strong">
                Capabilities
              </Link>
              <Link
                to="/downloads"
                onClick={onClose}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg bg-brand px-3.5 py-1.5 font-heading font-semibold text-brand-fg shadow-xs transition-colors hover:bg-accent-hover dark:bg-surface-3 dark:text-fg-strong dark:hover:bg-accent dark:hover:text-white',
                  downloadsActive && 'ring-2 ring-accent/45',
                )}
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Downloads
              </Link>
            </div>
          </nav>
          <div className="container-page grid gap-2.5 border-t border-line bg-bg-subtle py-4 sm:grid-cols-2">
            {status === 'authenticated' ? (
              <ButtonLink to="/app" size="lg" onClick={onClose} rightIcon={<ArrowUpRight className="h-4 w-4" aria-hidden="true" />}>
                Open Portal
              </ButtonLink>
            ) : (
              <>
                <ButtonLink to="/register" size="lg" onClick={onClose}>
                  Get Started
                </ButtonLink>
                <ButtonLink to="/login" size="lg" variant="secondary" onClick={onClose}>
                  Login
                </ButtonLink>
              </>
            )}
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
}

export function Navbar() {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [dropdown, setDropdown] = useState<DropdownKey>(null);
  const { status } = useAuth();
  const { pathname } = useLocation();
  const navRef = useRef<HTMLElement>(null);
  const lastY = useRef(0);

  const close = useCallback(() => {
    setMenu(false);
    setDropdown(null);
  }, []);

  useEffect(() => {
    setMenu(false);
    setDropdown(null);
    setHidden(false);
  }, [pathname]);

  // Hide navbar smoothly when scrolling down, reappear on scroll up.
  useEffect(() => {
    lastY.current = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 8);
      if (dropdown || menu) {
        setHidden(false);
        lastY.current = y;
        return;
      }
      if (y <= 96) {
        setHidden(false);
      } else if (y > lastY.current + 10) {
        setHidden(true);
      } else if (y < lastY.current - 8) {
        setHidden(false);
      }
      lastY.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [dropdown, menu]);

  useEffect(() => {
    if (!dropdown) return;
    const onDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setDropdown(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDropdown(null);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [dropdown]);

  const productActive = isPathActive(pathname, '/product') || isPathActive(pathname, '/features');
  const solutionsActive = isPathActive(pathname, '/solutions');
  const downloadsActive = isPathActive(pathname, '/downloads') || isPathActive(pathname, '/download');

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-40 border-b backdrop-blur-xl backdrop-saturate-150 transition-[transform,background-color,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform',
          hidden ? '-translate-y-full' : 'translate-y-0',
          scrolled
            ? 'border-line bg-white/78 shadow-[0_10px_28px_-14px_rgb(34_45_50_/_0.14)] dark:bg-bg/80'
            : 'border-line/70 bg-white/95 dark:bg-bg/95',
        )}
      >
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-brand focus:px-3 focus:py-2 focus:text-sm focus:text-brand-fg">
          Skip to content
        </a>
        <div className="container-page flex h-16 items-center gap-6 lg:gap-4 xl:gap-6">
          <Logo />

          <nav ref={navRef} className="hidden items-center gap-0 lg:flex xl:gap-1" aria-label="Main">
            {/* Product dropdown */}
            <div className="relative" onMouseEnter={() => setDropdown('product')} onMouseLeave={() => setDropdown((d) => (d === 'product' ? null : d))}>
              <button
                type="button"
                aria-expanded={dropdown === 'product'}
                aria-haspopup="true"
                onClick={() => setDropdown((d) => (d === 'product' ? null : 'product'))}
                className={cn(
                  'relative inline-flex h-16 items-center gap-1 px-2 text-[0.88rem] font-semibold transition-colors xl:px-3',
                  productActive || dropdown === 'product' ? 'text-accent-ink' : 'text-fg-muted hover:text-accent-ink',
                )}
              >
                Product
                <ChevronDown className={cn('h-3.5 w-3.5 transition-transform duration-200', dropdown === 'product' && 'rotate-180 text-accent')} aria-hidden="true" />
                {productActive && <m.span layoutId="nav-underline" className="absolute inset-x-2 bottom-0 h-[2px] bg-accent xl:inset-x-3" transition={spring.snappy} />}
              </button>
              <AnimatePresence>
                {dropdown === 'product' && (
                  <m.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.16 }}
                    className="glass-panel absolute left-0 top-full mt-1 w-72 rounded-2xl p-2"
                  >
                    {productSubLinks.map((sub) => (
                      <Link
                        key={sub.to}
                        to={sub.to}
                        onClick={() => setDropdown(null)}
                        className={cn(
                          'block rounded-xl px-3.5 py-2.5 transition-colors hover:bg-bg-subtle',
                          isPathActive(pathname, sub.to) && 'bg-accent-soft/70',
                        )}
                      >
                        <span className="block font-heading text-sm font-semibold text-fg-strong">{sub.label}</span>
                        <span className="mt-0.5 block text-xs text-fg-muted">{sub.description}</span>
                      </Link>
                    ))}
                  </m.div>
                )}
              </AnimatePresence>
            </div>

            {/* Solutions dropdown */}
            <div className="relative" onMouseEnter={() => setDropdown('solutions')} onMouseLeave={() => setDropdown((d) => (d === 'solutions' ? null : d))}>
              <button
                type="button"
                aria-expanded={dropdown === 'solutions'}
                aria-haspopup="true"
                onClick={() => setDropdown((d) => (d === 'solutions' ? null : 'solutions'))}
                className={cn(
                  'relative inline-flex h-16 items-center gap-1 px-2 text-[0.88rem] font-semibold transition-colors xl:px-3',
                  solutionsActive || dropdown === 'solutions' ? 'text-accent-ink' : 'text-fg-muted hover:text-accent-ink',
                )}
              >
                Solutions
                <ChevronDown className={cn('h-3.5 w-3.5 transition-transform duration-200', dropdown === 'solutions' && 'rotate-180 text-accent')} aria-hidden="true" />
                {solutionsActive && <m.span layoutId="nav-underline" className="absolute inset-x-2 bottom-0 h-[2px] bg-accent xl:inset-x-3" transition={spring.snappy} />}
              </button>
              <AnimatePresence>
                {dropdown === 'solutions' && (
                  <m.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.16 }}
                    className="glass-panel absolute left-0 top-full mt-1 w-80 rounded-2xl p-2"
                  >
                    <Link to="/solutions" onClick={() => setDropdown(null)} className="mb-1 flex items-center justify-between rounded-xl border-b border-line px-3.5 py-2 text-xs font-semibold text-accent-ink hover:bg-bg-subtle">
                      <span>All Solutions</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                    {solutions.map((s) => (
                      <Link
                        key={s.slug}
                        to={`/solutions/${s.slug}`}
                        onClick={() => setDropdown(null)}
                        className={cn(
                          'flex items-start gap-2.5 rounded-xl px-3.5 py-2 transition-colors hover:bg-bg-subtle',
                          pathname === `/solutions/${s.slug}` && 'bg-accent-soft/70',
                        )}
                      >
                        <s.icon className="mt-0.5 h-4 w-4 shrink-0 text-accent-ink" aria-hidden="true" />
                        <span>
                          <span className="block font-heading text-sm font-semibold text-fg-strong">{s.title}</span>
                          <span className="block text-xs text-fg-muted">{s.kicker}</span>
                        </span>
                      </Link>
                    ))}
                  </m.div>
                )}
              </AnimatePresence>
            </div>

            {directLinks.map((item) => {
              const active = isPathActive(pathname, item.to);
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'relative inline-flex h-16 items-center px-2 text-[0.88rem] font-semibold transition-colors xl:px-3',
                    active ? 'text-accent-ink' : 'text-fg-muted hover:text-accent-ink',
                  )}
                >
                  {item.label}
                  {active && <m.span layoutId="nav-underline" className="absolute inset-x-2 bottom-0 h-[2px] bg-accent xl:inset-x-3" transition={spring.snappy} />}
                </NavLink>
              );
            })}

            <NavLink
              to="/downloads"
              aria-current={downloadsActive ? 'page' : undefined}
              className={cn(
                'ml-1 inline-flex h-8.5 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 font-heading xl:ml-2 xl:px-3.5 text-[0.84rem] font-semibold shadow-xs transition-[background-color,box-shadow,transform] duration-200 active:scale-[0.98]',
                'bg-brand text-brand-fg hover:bg-accent-hover dark:bg-surface-3 dark:text-fg-strong dark:hover:bg-accent dark:hover:text-white',
                downloadsActive && 'ring-2 ring-accent/50',
              )}
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Downloads
            </NavLink>
          </nav>

          <div className="ml-auto flex items-center gap-2">
            {status === 'authenticated' ? (
              <span className="hidden sm:block">
                <ButtonLink to="/app" size="sm" variant="ink" rightIcon={<ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />}>
                  Portal
                </ButtonLink>
              </span>
            ) : (
              <>
                <Link to="/login" className="hidden rounded-lg px-3 py-2 font-heading text-[0.88rem] font-semibold text-fg-muted transition-colors hover:bg-accent-soft/70 hover:text-accent-ink sm:inline-block">
                  Login
                </Link>
                <span className="hidden sm:block">
                  <ButtonLink to="/register" size="sm" variant="primary">
                    Get Started
                  </ButtonLink>
                </span>
              </>
            )}
            <button
              type="button"
              onClick={() => setMenu(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-surface-2 text-fg-strong lg:hidden"
              aria-label="Open menu"
              aria-expanded={menu}
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>
      <MobileMenu open={menu} onClose={close} />
    </>
  );
}
