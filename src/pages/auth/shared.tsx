import { useEffect, useState, type ReactNode } from 'react';

export function AuthCard({ title, description, children, footer }: { title: string; description?: ReactNode; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="animate-fade-up">
      <h1 className="display text-[clamp(1.75rem,3.4vw,2.25rem)] text-fg-strong">{title}</h1>
      {description && <p className="mt-2 text-sm leading-6 text-fg-muted">{description}</p>}
      <div className="mt-6 border-t border-line pt-6">{children}</div>
      {footer && <div className="mt-6 border-t border-line pt-5 text-sm text-fg-muted">{footer}</div>}
    </div>
  );
}

export { safeNext } from '@/lib/redirect';

/**
 * Read a one-time token from the URL once, then remove it from the address bar and history so it is not kept
 * in browser history or leaked through the Referer header.
 */
export function useUrlToken(): string | null {
  // Pure initializer (React may call it twice in StrictMode); the URL is cleaned up in an effect.
  const [token] = useState(() => {
    const t = new URLSearchParams(window.location.search).get('token');
    return t && t.length >= 20 && t.length <= 200 ? t : null;
  });
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (!params.has('token')) return;
    params.delete('token');
    const qs = params.toString();
    window.history.replaceState(window.history.state, '', `${window.location.pathname}${qs ? `?${qs}` : ''}`);
  }, []);
  return token;
}
