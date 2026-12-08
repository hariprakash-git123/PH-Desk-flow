import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, m } from 'motion/react';
import { spring } from '@/motion/presets';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { cn } from '@/lib/format';
import { Button } from './Button';

/* ------------------------------------------------------------------ Modal */

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  /** Prevent closing (e.g. while a request is in flight). */
  locked?: boolean;
}

/**
 * Native <dialog> modal: the browser provides the focus trap, inert background, Escape handling and top layer.
 */
export function Modal({ open, onClose, title, description, children, footer, size = 'md', locked }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  // Keep the last open content mounted while the close transition plays (callers often clear their state on close).
  const last = useRef({ title, description, children, footer });
  if (open) last.current = { title, description, children, footer };
  const view = open ? { title, description, children, footer } : last.current;

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        if (!locked) onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current && !locked) onClose();
      }}
      className={cn(
        'ph-dialog m-auto w-[calc(100%-2rem)] rounded-xl border border-line bg-surface p-0 text-fg shadow-pop',
        size === 'sm' ? 'max-w-md' : size === 'lg' ? 'max-w-2xl' : 'max-w-lg',
      )}
    >
      <div className="flex max-h-[85vh] flex-col">
          <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
            <div>
              <h2 id={titleId} className="text-base font-semibold">
                {view.title}
              </h2>
              {view.description && <p className="mt-1 text-sm text-fg-muted">{view.description}</p>}
            </div>
            <button type="button" onClick={onClose} disabled={locked} className="-mr-1 grid h-8 w-8 place-items-center rounded-md text-fg-subtle hover:bg-surface-2 hover:text-fg disabled:opacity-40" aria-label="Close dialog">
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          {view.children && <div className="overflow-y-auto px-5 py-4">{view.children}</div>}
          {view.footer && <div className="flex flex-wrap justify-end gap-2 border-t border-line bg-surface-2/60 px-5 py-3">{view.footer}</div>}
        </div>
    </dialog>
  );
}

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  tone?: 'danger' | 'primary';
  /** Require typing this text to enable the confirm button (destructive actions). */
  confirmText?: string;
  busy?: boolean;
  error?: string | null;
}

export function ConfirmDialog({ open, onClose, onConfirm, title, description, confirmLabel, tone = 'danger', confirmText, busy, error }: ConfirmDialogProps) {
  const [typed, setTyped] = useState('');
  useEffect(() => {
    if (open) setTyped('');
  }, [open]);
  const blocked = Boolean(confirmText) && typed.trim() !== confirmText;
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!blocked) void onConfirm();
  };
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm" locked={busy}>
      <form onSubmit={submit} className="space-y-4">
        <div className="flex gap-3">
          {tone === 'danger' && (
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-danger-soft text-danger">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            </div>
          )}
          <div className="text-sm leading-6 text-fg-muted">{description}</div>
        </div>
        {confirmText && (
          <label className="block space-y-1.5 text-sm">
            <span className="text-fg-muted">
              Type <span className="font-mono font-medium text-fg">{confirmText}</span> to confirm
            </span>
            <input
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              className="block h-10 w-full rounded-md border border-line-strong bg-surface px-3 text-sm focus:border-accent focus:outline-none focus:ring-3 focus:ring-accent/20"
              autoComplete="off"
            />
          </label>
        )}
        {error && (
          <p className="rounded-md bg-danger-soft px-3 py-2 text-sm text-danger" role="alert">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" variant={tone === 'danger' ? 'danger' : 'primary'} loading={busy} disabled={blocked}>
            {confirmLabel}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

/* ------------------------------------------------------------------ Toasts */

type ToastTone = 'success' | 'error' | 'info';
interface Toast {
  id: number;
  tone: ToastTone;
  title: string;
  description?: string;
}
interface ToastApi {
  success: (title: string, description?: string) => void;
  error: (title: string, description?: string) => void;
  info: (title: string, description?: string) => void;
}
const ToastContext = createContext<ToastApi | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);
  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const push = useCallback(
    (tone: ToastTone, title: string, description?: string) => {
      const id = nextId.current++;
      setToasts((t) => [...t.slice(-3), { id, tone, title, description }]);
      window.setTimeout(() => dismiss(id), tone === 'error' ? 8000 : 4500);
    },
    [dismiss],
  );
  const api = useMemo<ToastApi>(
    () => ({ success: (t, d) => push('success', t, d), error: (t, d) => push('error', t, d), info: (t, d) => push('info', t, d) }),
    [push],
  );
  const icons = { success: CheckCircle2, error: XCircle, info: Info };
  const colors = { success: 'text-success', error: 'text-danger', info: 'text-info' };
  return (
    <ToastContext.Provider value={api}>
      {children}
      {createPortal(
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[100] flex flex-col items-center gap-2 p-4 sm:items-end" aria-live="polite" aria-relevant="additions">
          <AnimatePresence initial={false}>
          {toasts.map((t) => {
            const Icon = icons[t.tone];
            return (
              <m.div
                key={t.id}
                layout
                role={t.tone === 'error' ? 'alert' : 'status'}
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 40, scale: 0.96, transition: { duration: 0.2 } }}
                transition={spring.snappy}
                className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-lg border border-line bg-surface px-4 py-3 shadow-pop"
              >
                <Icon className={cn('mt-0.5 h-4 w-4 shrink-0 animate-pop', colors[t.tone])} aria-hidden="true" />
                <div className="min-w-0 flex-1 text-sm">
                  <p className="font-medium text-fg">{t.title}</p>
                  {t.description && <p className="mt-0.5 text-fg-muted">{t.description}</p>}
                </div>
                <button type="button" onClick={() => dismiss(t.id)} className="-mr-1 grid h-6 w-6 place-items-center rounded text-fg-subtle hover:text-fg" aria-label="Dismiss notification">
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </m.div>
            );
          })}
          </AnimatePresence>
        </div>,
        document.body,
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}
