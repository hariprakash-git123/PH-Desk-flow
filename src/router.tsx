import { useEffect, useState, type ComponentType } from 'react';
import { createBrowserRouter, Navigate, Outlet, ScrollRestoration, type RouteObject } from 'react-router';
import { useAuth } from '@/auth/AuthProvider';
import { AuthLayout, MarketingLayout, RedirectIfAuthenticated, RequireAuth, RouteError } from '@/components/layout/Layouts';
import { BrandedLoader } from '@/components/ui/BrandedLoader';
import { PageLoader } from '@/components/ui/Feedback';
import { NavigationProgress } from '@/motion/Navigation';
import Home from '@/pages/marketing/Home';

/**
 * Central route table. Every page except Home is code-split; the portal shell is protected by RequireAuth.
 * Documented in docs/ROUTES.md.
 */

type Loader = () => Promise<Record<string, unknown>>;
function page(load: Loader, exportName = 'default'): Pick<RouteObject, 'lazy'> {
  return {
    lazy: async () => {
      const mod = await load();
      return { Component: mod[exportName] as ComponentType };
    },
  };
}

const marketing: RouteObject[] = [
  { index: true, Component: Home },
  { path: 'product', ...page(() => import('@/pages/marketing/Product')) },
  { path: 'features', ...page(() => import('@/pages/marketing/Features')) },
  { path: 'resources', ...page(() => import('@/pages/marketing/Resources')) },
  { path: 'solutions', ...page(() => import('@/pages/marketing/Solutions'), 'SolutionsIndex') },
  { path: 'solutions/:slug', ...page(() => import('@/pages/marketing/Solutions'), 'SolutionDetail') },
  { path: 'pricing', ...page(() => import('@/pages/marketing/Pricing')) },
  { path: 'downloads', ...page(() => import('@/pages/marketing/Download')) },
  { path: 'download', element: <Navigate to="/downloads" replace /> },
  { path: 'security', ...page(() => import('@/pages/marketing/Security')) },
  { path: 'contact', ...page(() => import('@/pages/marketing/Contact')) },
  { path: 'privacy', ...page(() => import('@/pages/legal/Legal'), 'Privacy') },
  { path: 'terms', ...page(() => import('@/pages/legal/Legal'), 'Terms') },
  { path: 'cookies', ...page(() => import('@/pages/legal/Legal'), 'Cookies') },
  { path: '*', ...page(() => import('@/pages/marketing/NotFound')) },
];

const guestOnly = (C: ComponentType): ComponentType =>
  function GuestOnly() {
    return (
      <RedirectIfAuthenticated>
        <C />
      </RedirectIfAuthenticated>
    );
  };

const auth: RouteObject[] = [
  {
    path: 'login',
    lazy: async () => ({ Component: guestOnly((await import('@/pages/auth/Login')).default) }),
  },
  {
    path: 'register',
    lazy: async () => ({ Component: guestOnly((await import('@/pages/auth/Register')).default) }),
  },
  { path: 'verify-email', ...page(() => import('@/pages/auth/TokenFlows'), 'VerifyEmail') },
  { path: 'forgot-password', ...page(() => import('@/pages/auth/TokenFlows'), 'ForgotPassword') },
  { path: 'reset-password', ...page(() => import('@/pages/auth/TokenFlows'), 'ResetPassword') },
];

const portal: RouteObject[] = [
  { index: true, ...page(() => import('@/pages/portal/Dashboard')) },
  { path: 'devices', ...page(() => import('@/pages/portal/Devices')) },
  { path: 'devices/:id', ...page(() => import('@/pages/portal/DeviceDetail')) },
  { path: 'sessions', ...page(() => import('@/pages/portal/Sessions')) },
  { path: 'sessions/:id', ...page(() => import('@/pages/portal/Sessions'), 'SessionDetail') },
  { path: 'activity', ...page(() => import('@/pages/portal/Activity')) },
  { path: 'team', ...page(() => import('@/pages/portal/Team')) },
  { path: 'settings', ...page(() => import('@/pages/portal/Settings')) },
  { path: 'billing', ...page(() => import('@/pages/portal/Billing')) },
  { path: 'billing/plans', ...page(() => import('@/pages/portal/Plans')) },
  { path: 'billing/checkout', ...page(() => import('@/pages/portal/Checkout')) },
  { path: '*', ...page(() => import('@/pages/marketing/NotFound')) },
];

let initialBootHandled = false;

function Root() {
  const { status } = useAuth();
  const [phase, setPhase] = useState<'showing' | 'exiting' | 'done'>(() => (initialBootHandled ? 'done' : 'showing'));
  const [fontsReady, setFontsReady] = useState(() =>
    typeof document !== 'undefined' && 'fonts' in document ? document.fonts.status === 'loaded' : true,
  );
  const [sequenceComplete, setSequenceComplete] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  // Track real font readiness
  useEffect(() => {
    if (fontsReady || typeof document === 'undefined' || !('fonts' in document)) return;
    let active = true;
    void document.fonts.ready.then(() => {
      if (active) setFontsReady(true);
    });
    return () => {
      active = false;
    };
  }, [fontsReady]);

  // Allow the kinetic DESKFLOW sequence to finish its sweep + brief hold cleanly without cutting off mid-frame
  useEffect(() => {
    if (phase !== 'showing' || sequenceComplete) return;
    const t = window.setTimeout(() => setSequenceComplete(true), 1650);
    return () => window.clearTimeout(t);
  }, [phase, sequenceComplete]);

  // Transition smoothly into the website once both real readiness (fonts + auth init) and sequence settle
  const appReady = fontsReady && status !== 'initializing';
  useEffect(() => {
    if (phase !== 'showing' || !appReady || !sequenceComplete) return;
    setPhase('exiting');
  }, [phase, appReady, sequenceComplete]);

  // Unmount the loader once its fade-out has played. This lives in its own effect: when it shared the effect above,
  // the phase change to 'exiting' re-ran that effect, its cleanup cancelled this timer, and the invisible loader
  // (with its live region) stayed mounted for the rest of the visit.
  useEffect(() => {
    if (phase !== 'exiting') return;
    const exitDelay = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 80 : 360;
    const t = window.setTimeout(() => {
      initialBootHandled = true;
      setPhase('done');
    }, exitDelay);
    return () => window.clearTimeout(t);
  }, [phase]);

  return (
    <>
      {phase !== 'done' && <BrandedLoader fullScreen exiting={phase === 'exiting'} />}
      {/* Every full page load starts with location.key "default", so keying by it would hand one page's saved
          scroll position to another. Initial loads are keyed by path; in-app history entries by their own key. */}
      <ScrollRestoration getKey={(location) => (location.key === 'default' ? location.pathname : location.key)} />
      <NavigationProgress />
      <Outlet />
    </>
  );
}

export const router = createBrowserRouter([
  {
    Component: Root,
    HydrateFallback: () => <PageLoader fullScreen />,
    errorElement: <RouteError />,
    children: [
      { path: '/', Component: MarketingLayout, children: marketing },
      { path: '/', Component: AuthLayout, children: auth },
      {
        path: '/app',
        lazy: async () => {
          const { PortalLayout } = await import('@/components/portal/PortalLayout');
          return {
            Component: function ProtectedPortal() {
              return (
                <RequireAuth>
                  <PortalLayout />
                </RequireAuth>
              );
            },
          };
        },
        children: portal,
      },
    ],
  },
], { basename: import.meta.env.BASE_URL.replace(/\/+$/, '') || '/' });