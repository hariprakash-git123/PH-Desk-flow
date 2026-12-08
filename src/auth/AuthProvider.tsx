import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { configureAuthHandlers, readCsrfCookie, tokenStore } from '@/lib/api/client';
import { authApi } from '@/lib/api/endpoints';
import type { AuthSession, Me } from '@/lib/api/types';

/**
 * Authentication state for the website.
 *
 * - The access token lives only in memory (lib/api/client.ts). Passwords and tokens are never stored.
 * - A page load restores the session through POST /auth/refresh (HttpOnly cookie + CSRF header).
 * - "Remember me" off: a browser-session marker cookie (no secret, no expiry) is set at sign-in. When the browser
 *   is restarted the marker is gone, so the website revokes the refresh token instead of resuming.
 * - Refreshes are serialized across tabs with the Web Locks API, because the backend revokes the whole token
 *   family when a rotated refresh token is presented twice.
 */

type AuthStatus = 'initializing' | 'authenticated' | 'anonymous';

interface AuthContextValue {
  status: AuthStatus;
  me: Me | null;
  /** True when the session ended on its own (expiry, revocation), so the login page can say so. */
  expired: boolean;
  /** True right after an explicit sign-out, so guards send the user to a clean /login. */
  signedOut: boolean;
  login: (email: string, password: string, remember: boolean) => Promise<void>;
  logout: () => Promise<void>;
  logoutEverywhere: () => Promise<void>;
  reloadMe: () => Promise<void>;
  patchMe: (update: (me: Me) => Me) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const REMEMBER_KEY = 'ph-remember';
const BROWSER_SESSION_COOKIE = 'ph_browser_session';

function hasBrowserSessionMarker() {
  return document.cookie.split('; ').some((c) => c === `${BROWSER_SESSION_COOKIE}=1`);
}
function setBrowserSessionMarker() {
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${BROWSER_SESSION_COOKIE}=1; path=/; SameSite=Strict${secure}`;
}
function rememberPreference(): boolean {
  try {
    return localStorage.getItem(REMEMBER_KEY) !== '0';
  } catch {
    return true;
  }
}

async function withRefreshLock<T>(fn: () => Promise<T>): Promise<T> {
  if (typeof navigator !== 'undefined' && 'locks' in navigator && navigator.locks) {
    return navigator.locks.request('ph-remote-refresh', fn) as Promise<T>;
  }
  return fn();
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('initializing');
  const [me, setMe] = useState<Me | null>(null);
  const [expired, setExpired] = useState(false);
  const [signedOut, setSignedOut] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const statusRef = useRef<AuthStatus>('initializing');
  statusRef.current = status;

  const clearLocal = useCallback(() => {
    window.clearTimeout(timer.current);
    tokenStore.set(null);
    setMe(null);
    setStatus('anonymous');
  }, []);

  const refresh = useCallback(async (): Promise<string | null> => {
    if (!readCsrfCookie()) return null;
    try {
      const session = await withRefreshLock(() => authApi.refresh());
      applySessionRef.current(session);
      return session.accessToken;
    } catch {
      return null;
    }
  }, []);

  // Proactively renew one minute before the 15-minute access token expires.
  const applySession = useCallback(
    (session: AuthSession) => {
      tokenStore.set(session.accessToken);
      window.clearTimeout(timer.current);
      const ms = Math.max(30, session.expiresIn - 60) * 1000;
      timer.current = window.setTimeout(() => {
        void refresh().then((t) => {
          if (!t && statusRef.current === 'authenticated') {
            setExpired(true);
            clearLocal();
          }
        });
      }, ms);
    },
    [refresh, clearLocal],
  );
  const applySessionRef = useRef(applySession);
  applySessionRef.current = applySession;

  const loadMe = useCallback(async () => {
    const profile = await authApi.me();
    setMe(profile);
    setStatus('authenticated');
  }, []);

  useEffect(() => {
    configureAuthHandlers({
      refresh,
      onSessionExpired: () => {
        if (statusRef.current === 'authenticated') setExpired(true);
        clearLocal();
      },
    });
  }, [refresh, clearLocal]);

  // Restore on first load.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!readCsrfCookie()) {
        if (!cancelled) setStatus('anonymous');
        return;
      }
      if (!rememberPreference() && !hasBrowserSessionMarker()) {
        // Browser was restarted and the user chose not to be remembered: end the server session too.
        await authApi.logout().catch(() => undefined);
        if (!cancelled) setStatus('anonymous');
        return;
      }
      const token = await refresh();
      if (cancelled) return;
      if (!token) {
        setStatus('anonymous');
        return;
      }
      try {
        await loadMe();
      } catch {
        if (!cancelled) clearLocal();
      }
    })();
    return () => {
      cancelled = true;
      window.clearTimeout(timer.current);
    };
  }, [refresh, loadMe, clearLocal]);

  const login = useCallback(
    async (email: string, password: string, remember: boolean) => {
      const session = await authApi.login({ email: email.trim(), password });
      try {
        localStorage.setItem(REMEMBER_KEY, remember ? '1' : '0');
      } catch {
        /* ignore */
      }
      setBrowserSessionMarker();
      applySession(session);
      setExpired(false);
      setSignedOut(false);
      await loadMe();
    },
    [applySession, loadMe],
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      setExpired(false);
      setSignedOut(true);
      clearLocal();
    }
  }, [clearLocal]);

  const logoutEverywhere = useCallback(async () => {
    await authApi.logoutAll();
    setExpired(false);
    setSignedOut(true);
    clearLocal();
  }, [clearLocal]);

  const reloadMe = useCallback(async () => {
    await loadMe();
  }, [loadMe]);
  const patchMe = useCallback((update: (m: Me) => Me) => setMe((m) => (m ? update(m) : m)), []);

  const value = useMemo<AuthContextValue>(
    () => ({ status, me, expired, signedOut, login, logout, logoutEverywhere, reloadMe, patchMe }),
    [status, me, expired, signedOut, login, logout, logoutEverywhere, reloadMe, patchMe],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

/** Role helpers matching the backend's authorization rules. */
export function useRoles() {
  const { me } = useAuth();
  const role = me?.role ?? 'user';
  return {
    role,
    isOwner: role === 'owner',
    isAdmin: role === 'owner' || role === 'admin',
    canSeeTeam: role === 'owner' || role === 'admin' || role === 'technician',
  };
}
