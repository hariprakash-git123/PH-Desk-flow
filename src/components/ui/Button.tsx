import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router';
import { cn } from '@/lib/format';
import { Spinner } from './Feedback';

export type ButtonVariant = 'primary' | 'copper' | 'ink' | 'secondary' | 'ghost' | 'danger' | 'danger-outline' | 'inverse' | 'link';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

const base =
  'group/btn inline-flex select-none items-center justify-center gap-2 whitespace-nowrap font-heading font-semibold transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-55 active:scale-[0.98] motion-reduce:active:scale-100';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-brand text-brand-fg shadow-xs hover:bg-accent-hover dark:bg-fg-strong dark:text-bg dark:hover:bg-accent dark:hover:text-white',
  copper: 'bg-accent text-white shadow-xs hover:bg-accent-hover',
  ink: 'bg-brand text-brand-fg shadow-xs hover:bg-accent-hover dark:bg-surface-3 dark:hover:bg-line-strong',
  secondary: 'border border-line-strong bg-surface text-fg-strong shadow-xs hover:border-accent hover:bg-bg-subtle hover:text-accent-ink',
  ghost: 'text-fg-muted hover:bg-surface-2 hover:text-fg-strong',
  danger: 'bg-danger text-white shadow-xs hover:brightness-110',
  'danger-outline': 'border border-danger/35 bg-surface text-danger shadow-xs hover:bg-danger-soft',
  inverse: 'border border-line-strong bg-white/85 text-fg-strong shadow-xs backdrop-blur-sm hover:border-accent hover:bg-white dark:border-white/25 dark:bg-white/10 dark:text-white dark:hover:bg-white/15',
  link: 'h-auto px-0 font-semibold text-accent-ink underline-offset-4 hover:underline',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'h-9 rounded-lg px-3.5 text-sm',
  md: 'h-10 rounded-xl px-4 text-sm',
  lg: 'h-12 rounded-xl px-6 text-[0.95rem]',
  icon: 'h-10 w-10 rounded-xl',
};

function RightIcon({ children }: { children: ReactNode }) {
  return <span className="inline-flex transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/btn:translate-x-0.5">{children}</span>;
}

export function buttonClass(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className?: string) {
  return cn(base, variants[variant], variant === 'link' ? '' : sizes[size], className);
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', loading = false, leftIcon, rightIcon, className, children, disabled, type = 'button', ...rest },
  ref,
) {
  return (
    <button ref={ref} type={type} className={buttonClass(variant, size, className)} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {loading ? <Spinner className="h-4 w-4" /> : leftIcon}
      {children}
      {!loading && rightIcon && <RightIcon>{rightIcon}</RightIcon>}
    </button>
  );
});

interface ButtonLinkProps extends LinkProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export function ButtonLink({ variant = 'primary', size = 'md', leftIcon, rightIcon, className, children, ...rest }: ButtonLinkProps) {
  return (
    <Link className={buttonClass(variant, size, className)} {...rest}>
      {leftIcon}
      {children}
      {rightIcon && <RightIcon>{rightIcon}</RightIcon>}
    </Link>
  );
}

interface ExternalButtonProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: ReactNode;
}
export function ExternalButton({ variant = 'primary', size = 'md', leftIcon, className, children, ...rest }: ExternalButtonProps) {
  return (
    <a className={buttonClass(variant, size, className)} {...rest}>
      {leftIcon}
      {children}
    </a>
  );
}
