import { Component, useEffect, useRef, useState, type ErrorInfo, type ReactNode } from 'react';
import { isRouteErrorResponse, Link, Navigate, Outlet, useLocation, useNavigationType, useRouteError } from 'react-router';
import { AlertTriangle } from 'lucide-react';
import { useAuth } from '@/auth/AuthProvider';
import { BackToTop, PageTransition, ScrollProgress } from '@/motion/Navigation';
import { PageLoader } from '../ui/Feedback';
import { PageTransitionLoader } from '../ui/PageTransitionLoader';
import { buttonClass } from '../ui/Button';
import { Footer } from './Footer';
import { Logo, ThemeToggle } from './Brand';
import { Navbar } from './Navbar';
import { safeNext } from '@/lib/redirect';

/** Scrolls to #hash targets after navigation (e.g. /#faq from another page). */
function HashScroller() {
  const { hash, pathname } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const t = window.setTimeout(() => document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
    return () => window.clearTimeout(t);
  }, [hash, pathname]);
  return null;
}

export function MarketingLayout() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const prevPathname = useRef(pathname);
  const visitedPaths = useRef<Set<string>>(new Set([pathname]));
  const [navLoading, setNavLoading] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [cycleKey, setCycleKey] = useState(0);

  // Trigger ONLY on first forward entry to a page; skip browser back/forward (POP) and already-visited pages.
  useEffect(() => {
    if (pathname === prevPathname.current) return;
    prevPathname.current = pathname;

    const alreadyVisited = visitedPaths.current.has(pathname);
    visitedPaths.current.add(pathname);
    if (alreadyVisited || navigationType === 'POP') {
      setNavLoading(false);
      setExiting(false);
      return;
    }

    const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setCycleKey((k) => k + 1);
    setExiting(false);
    setNavLoading(true);

    const holdMs = reduce ? 120 : 1780;
    const fadeMs = reduce ? 80 : 220;
    const tHold = window.setTimeout(() => setExiting(true), holdMs);
    const tDone = window.setTimeout(() => setNavLoading(false), holdMs + fadeMs);

    return () => {
      window.clearTimeout(tHold);
      window.clearTimeout(tDone);
    };
  }, [pathname, navigationType]);

  return (
    <div className="flex min-h-dvh flex-col">
      <PageTransitionLoader visible={navLoading} exiting={exiting} cycleKey={cycleKey} />
      <ScrollProgress />
      <Navbar />
      <HashScroller />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <PageTransition>
          <Outlet />
        </PageTransition>
      </main>
      <Footer />
      <BackToTop />
    </div>
  );
}

/** Split-screen layout for sign-in, registration and token flows: ink statement panel + paper form. */
const authLines: Record<string, { title: string; text: string }> = {
  '/login': { title: 'Back to the desk you support from.', text: 'Sign in to manage computers, access grants, people and session records. Live screen control runs in Control.' },
  '/register': { title: 'One account. Every Windows desk you support.', text: 'Create your organization on the Free plan. Enroll computers by signing in to Orbit.' },
  '/verify-email': { title: 'One click to activate your account.', text: 'Verifying your address activates your account. The link is single-use and valid for 24 hours.' },
  '/forgot-password': { title: 'Reset access cleanly.', text: 'We will e-mail a single-use link valid for 30 minutes. Resetting signs out all active sessions.' },
  '/reset-password': { title: 'Set a new password.', text: 'Choose at least 12 characters. A passphrase you do not reuse elsewhere works best.' },
};

export function AuthLayout() {
  const { pathname } = useLocation();
  const line = authLines[pathname] ?? authLines['/login']!;
  return (
    <div className="grid min-h-dvh bg-bg lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
      <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-line bg-bg-subtle p-10 text-fg lg:flex xl:p-14">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-accent/10 blur-3xl" aria-hidden="true" />
        <Logo />
        <div className="relative">
          <p className="eyebrow">DeskFlow / Account</p>
          <h1 className="display mt-4 max-w-[16ch] text-[clamp(2rem,3.2vw,3rem)] leading-[1.1] text-fg-strong">{line.title}</h1>
          <p className="mt-5 max-w-md text-[0.95rem] leading-7 text-fg-muted">{line.text}</p>
        </div>
        <ul className="relative grid grid-cols-3 gap-4 border-t border-line pt-6">
          <li className="glass-panel rounded-xl p-3.5">
            <span className="display block text-2xl text-fg-strong">15<span className="ml-0.5 text-sm font-medium text-accent-ink">m</span></span>
            <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.08em] text-fg-muted">Access tokens</span>
          </li>
          <li className="glass-panel rounded-xl p-3.5">
            <span className="display block text-2xl text-fg-strong">12+</span>
            <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.08em] text-fg-muted">Char passwords</span>
          </li>
          <li className="glass-panel rounded-xl p-3.5">
            <span className="display block text-2xl text-fg-strong">0</span>
            <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.08em] text-fg-muted">Passwords stored</span>
          </li>
        </ul>
      </aside>
      <div className="flex min-h-dvh flex-col bg-bg">
        <header className="flex h-16 items-center justify-between border-b border-line px-5 sm:px-8">
          <span className="lg:invisible">
            <Logo />
          </span>
          <ThemeToggle />
        </header>
        <main id="main" className="flex flex-1 items-start justify-center px-5 py-10 sm:items-center sm:px-8">
          <div className="w-full max-w-[27rem] rounded-2xl border border-line bg-surface p-6 shadow-card sm:p-8">
            <PageTransition>
              <Outlet />
            </PageTransition>
          </div>
        </main>
        <footer className="flex flex-wrap justify-center gap-x-6 gap-y-1 border-t border-line px-5 py-4 font-mono text-[11px] uppercase tracking-[0.1em] text-fg-subtle">
          <Link to="/" className="hover:text-fg-strong">Website</Link>
          <Link to="/privacy" className="hover:text-fg-strong">Privacy</Link>
          <Link to="/terms" className="hover:text-fg-strong">Terms</Link>
          <Link to="/contact" className="hover:text-fg-strong">Help</Link>
        </footer>
      </div>
    </div>
  );
}

/** Protects /app/*: waits for session restore, then redirects anonymous visitors to /login?next=… */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { status, expired, signedOut } = useAuth();
  const location = useLocation();
  if (status === 'initializing') return <PageLoader label="Restoring your session" fullScreen />;
  if (status === 'anonymous' && signedOut) return <Navigate to="/login" replace />;
  if (status === 'anonymous') {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?next=${next}${expired ? '&reason=expired' : ''}`} replace />;
  }
  return <>{children}</>;
}

/** Keeps signed-in users away from /login and /register, honouring a safe ?next= target (same rule as Login). */
export function RedirectIfAuthenticated({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  const location = useLocation();
  if (status === 'initializing') return <PageLoader fullScreen />;
  if (status === 'authenticated') return <Navigate to={safeNext(new URLSearchParams(location.search).get('next'))} replace />;
  return <>{children}</>;
}

function ErrorScreen({ title, message, action }: { title: string; message: string; action?: ReactNode }) {
  return (
    <div className="grid min-h-dvh place-items-center bg-bg px-6">
      <div className="max-w-md text-center">
        <AlertTriangle className="mx-auto mb-5 h-6 w-6 text-danger" aria-hidden="true" />
        <h1 className="display text-[2.4rem] text-fg-strong">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-fg-muted">{message}</p>
        <div className="mt-6 flex justify-center gap-2">{action}</div>
      </div>
    </div>
  );
}

/** errorElement for the router: chunk load failures, render errors and thrown responses. */
export function RouteError() {
  const error = useRouteError();
  if (isRouteErrorResponse(error) && error.status === 404) {
    return <ErrorScreen title="Page not found" message="The page you were looking for doesn’t exist." action={<Link className={buttonClass()} to="/">Go home</Link>} />;
  }
  const chunk = error instanceof Error && /dynamically imported module|Loading chunk|Importing a module script failed/i.test(error.message);
  return (
    <ErrorScreen
      title={chunk ? 'A new version is available' : 'Something went wrong'}
      message={chunk ? 'The website was updated while you had it open. Reload to continue.' : 'An unexpected error occurred while showing this page. Reloading usually helps.'}
      action={
        <>
          <button type="button" className={buttonClass()} onClick={() => window.location.reload()}>
            Reload
          </button>
          <Link className={buttonClass('secondary')} to="/">
            Home
          </Link>
        </>
      }
    />
  );
}

/** Last-resort boundary around the whole app (providers included). */
export class AppErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) console.error(error, info.componentStack);
  }
  override render() {
    if (this.state.failed) {
      return (
        <ErrorScreen
          title="Something went wrong"
          message="DeskFlow hit an unexpected error. Reload the page to continue."
          action={
            <button type="button" className={buttonClass()} onClick={() => window.location.reload()}>
              Reload
            </button>
          }
        />
      );
    }
    return this.props.children;
  }
}