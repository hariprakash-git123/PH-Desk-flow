import { useCallback, useEffect, useRef, useState } from 'react';

export type AsyncState<T> =
  | { status: 'loading'; data: T | undefined; error: null }
  | { status: 'success'; data: T; error: null }
  | { status: 'error'; data: T | undefined; error: unknown };

/**
 * Minimal data loader: runs `fn` when `deps` change, aborts stale requests, keeps the previous data while
 * reloading, and exposes `reload` plus `setData` for optimistic local updates after a confirmed mutation.
 */
export function useAsync<T>(fn: (signal: AbortSignal) => Promise<T>, deps: ReadonlyArray<unknown>) {
  const [state, setState] = useState<AsyncState<T>>({ status: 'loading', data: undefined, error: null });
  const [nonce, setNonce] = useState(0);
  const fnRef = useRef(fn);
  fnRef.current = fn;

  useEffect(() => {
    const controller = new AbortController();
    setState((s) => ({ status: 'loading', data: s.data, error: null }));
    fnRef
      .current(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setState({ status: 'success', data, error: null });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted || (error instanceof DOMException && error.name === 'AbortError')) return;
        setState((s) => ({ status: 'error', data: s.data, error }));
      });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, nonce]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);
  const setData = useCallback((update: (prev: T | undefined) => T) => {
    setState((s) => ({ status: 'success', data: update(s.data), error: null }));
  }, []);

  return { ...state, reload, setData, isLoading: state.status === 'loading' };
}

export function useDebounced<T>(value: T, delay = 250): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = window.setTimeout(() => setV(value), delay);
    return () => window.clearTimeout(t);
  }, [value, delay]);
  return v;
}

/**
 * Re-runs `reload` every `ms` while the tab is visible, and once when it becomes visible again.
 * Used for genuine status updates from the API (device presence, open sessions) — never for simulated data.
 */
export function usePolling(reload: () => void, ms: number, enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    let t = window.setInterval(() => document.visibilityState === 'visible' && reload(), ms);
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return;
      reload();
      window.clearInterval(t);
      t = window.setInterval(() => document.visibilityState === 'visible' && reload(), ms);
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(t);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [reload, ms, enabled]);
}
