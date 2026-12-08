import {
  forwardRef,
  useId,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { Eye, EyeOff, Search, X } from 'lucide-react';
import { m } from 'motion/react';
import { spring } from '@/motion/presets';
import { cn } from '@/lib/format';
import { passwordStrength } from '@/lib/validation';

const control =
  'block w-full rounded-md border bg-surface px-3 text-sm text-fg shadow-xs placeholder:text-fg-subtle transition-[border-color,box-shadow,background-color] duration-200 focus:border-accent focus:outline-none focus:ring-3 focus:ring-accent/20 disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-fg-subtle';
const controlBorder = (invalid?: boolean) => (invalid ? 'animate-shake border-danger focus:border-danger focus:ring-danger/20' : 'border-line-strong hover:border-fg-subtle/50');

interface FieldProps {
  label: string;
  error?: string | null;
  hint?: ReactNode;
  required?: boolean;
  optional?: boolean;
  className?: string;
  /** Rendered to the right of the label (e.g. "Forgot password?"). */
  aside?: ReactNode;
  children: (ids: { id: string; describedBy: string | undefined; invalid: boolean }) => ReactNode;
}

/** Label + control + hint/error with correct aria wiring. */
export function Field({ label, error, hint, required, optional, className, aside, children }: FieldProps) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;
  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-fg">
          {label}
          {required && <span className="ml-0.5 text-danger" aria-hidden="true">*</span>}
          {optional && <span className="ml-1.5 text-xs font-normal text-fg-subtle">Optional</span>}
        </label>
        {aside}
      </div>
      {children({ id, describedBy, invalid: Boolean(error) })}
      {error && (
        <p id={errorId} key={error} className="animate-slide-down text-xs font-medium text-danger">
          {error}
        </p>
      )}
      {hint && !error && (
        <p id={hintId} className="text-xs text-fg-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({ invalid, className, ...rest }, ref) {
  return <input ref={ref} aria-invalid={invalid || undefined} className={cn(control, controlBorder(invalid), 'h-10', className)} {...rest} />;
});

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea({ invalid, className, ...rest }, ref) {
  return <textarea ref={ref} aria-invalid={invalid || undefined} className={cn(control, controlBorder(invalid), 'min-h-32 py-2.5 leading-relaxed', className)} {...rest} />;
});

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean;
}
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select({ invalid, className, children, ...rest }, ref) {
  return (
    <select
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(
        control,
        controlBorder(invalid),
        'h-10 appearance-none bg-[length:16px] bg-[right_0.6rem_center] bg-no-repeat pr-9',
        "bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2375817a' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")]",
        className,
      )}
      {...rest}
    >
      {children}
    </select>
  );
});

export const PasswordInput = forwardRef<HTMLInputElement, Omit<InputProps, 'type'>>(function PasswordInput({ className, ...rest }, ref) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <Input ref={ref} type={visible ? 'text' : 'password'} className={cn('pr-11', className)} spellCheck={false} autoCapitalize="none" {...rest} />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        className="absolute inset-y-0 right-0 grid w-10 place-items-center rounded-r-md text-fg-subtle hover:text-fg"
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
      >
        <span key={String(visible)} className="animate-pop">{visible ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}</span>
      </button>
    </div>
  );
});

const strengthColor = ['bg-line-strong', 'bg-danger', 'bg-warning', 'bg-accent', 'bg-success'];
export function PasswordStrengthMeter({ password }: { password: string }) {
  const s = passwordStrength(password);
  return (
    <div className="space-y-1.5" aria-live="polite">
      <div className="flex gap-1" aria-hidden="true">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className={cn('h-1 flex-1 rounded-full transition-colors', password && s.score >= i ? strengthColor[s.score] : 'bg-surface-3')} />
        ))}
      </div>
      {password && (
        <p className="text-xs text-fg-muted">
          <span className="font-medium text-fg">Strength: {s.label}</span>
          {s.hints[0] && <> · {s.hints[0]}</>}
        </p>
      )}
    </div>
  );
}

export function Checkbox({ label, description, className, ...rest }: InputHTMLAttributes<HTMLInputElement> & { label: ReactNode; description?: ReactNode }) {
  const id = useId();
  return (
    <div className={cn('flex items-start gap-2.5', className)}>
      <span className="relative mt-0.5 grid h-4 w-4 shrink-0">
        <input id={id} type="checkbox" className="peer absolute inset-0 m-0 h-4 w-4 cursor-pointer appearance-none rounded border border-line-strong bg-surface transition-colors duration-200 checked:border-accent checked:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" {...rest} />
        {/* The tick draws itself in when checked (stroke-dashoffset). */}
        <svg viewBox="0 0 16 16" className="pointer-events-none relative h-4 w-4 text-accent-fg [stroke-dasharray:14] [stroke-dashoffset:14] transition-[stroke-dashoffset] duration-300 ease-out peer-checked:[stroke-dashoffset:0]" aria-hidden="true">
          <path d="M3.5 8.5l3 3 6-6.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <label htmlFor={id} className="cursor-pointer text-sm leading-5">
        <span className="text-fg">{label}</span>
        {description && <span className="block text-xs text-fg-muted">{description}</span>}
      </label>
    </div>
  );
}

interface SwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: ReactNode;
  disabled?: boolean;
  busy?: boolean;
}
export function Switch({ checked, onChange, label, description, disabled, busy }: SwitchProps) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <label htmlFor={id} className={cn('text-sm font-medium', disabled ? 'text-fg-subtle' : 'text-fg')}>
          {label}
        </label>
        {description && <p className="mt-0.5 text-xs leading-5 text-fg-muted">{description}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-busy={busy || undefined}
        disabled={disabled || busy}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-50',
          checked ? 'border-accent bg-accent' : 'border-line-strong bg-surface-3',
        )}
      >
        <m.span className="inline-block h-4.5 w-4.5 rounded-full bg-white shadow" initial={false} animate={{ x: checked ? 22 : 2 }} whileTap={{ scale: 0.9 }} transition={spring.snappy} />
      </button>
    </div>
  );
}

interface SearchInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  value: string;
  onChange: (value: string) => void;
}
export function SearchInput({ value, onChange, className, placeholder = 'Search', ...rest }: SearchInputProps) {
  return (
    <div className={cn('relative', className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle" aria-hidden="true" />
      <Input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="pl-9 pr-9 [&::-webkit-search-cancel-button]:hidden" {...rest} />
      {value && (
        <button type="button" onClick={() => onChange('')} className="absolute right-2 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded text-fg-subtle hover:text-fg" aria-label="Clear search">
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

/** Segmented control (radio group semantics) with a sliding selection indicator. */
export function Segmented<T extends string>({ value, onChange, options, label, className }: { value: T; onChange: (v: T) => void; options: Array<{ value: T; label: ReactNode }>; label: string; className?: string }) {
  const layoutId = useId();
  return (
    <div role="radiogroup" aria-label={label} className={cn('inline-flex rounded-lg border border-line bg-surface-2 p-0.5', className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn('relative inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors duration-200', value === o.value ? 'text-fg' : 'text-fg-muted hover:text-fg')}
        >
          {value === o.value && <m.span layoutId={layoutId} className="absolute inset-0 rounded-md bg-surface shadow-xs" transition={spring.snappy} />}
          <span className="relative">{o.label}</span>
        </button>
      ))}
    </div>
  );
}
