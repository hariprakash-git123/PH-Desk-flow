import { Link } from 'react-router';
import { env } from '@/config/env';
import { footerColumns } from '@/config/site';
import { Logo, ThemeToggle } from './Brand';

/** Clean Cloud White / Soft Grey footer matching the product design system. */
export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-line bg-bg-subtle text-fg">
      <div className="container-page py-14 sm:py-16">
        <div className="grid gap-12 lg:grid-cols-[1.15fr_2fr]">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-4 text-sm leading-6 text-fg-muted">
              Remote desktop and remote support for teams managing Windows computers — Control for technicians, Orbit on supported computers, and a browser portal for administrators.
            </p>
            <p className="mt-4 text-sm text-fg-muted">
              {env.contactEmail ? (
                <a href={`mailto:${env.contactEmail}`} className="link-underline font-medium text-fg-strong">
                  {env.contactEmail}
                </a>
              ) : (
                <Link to="/contact" className="link-underline font-medium text-accent-ink">
                  Contact our team
                </Link>
              )}
              {env.companyAddress && <span className="mt-1 block text-xs">{env.companyAddress}</span>}
            </p>
          </div>

          <nav className="grid grid-cols-2 gap-8 sm:grid-cols-4" aria-label="Footer">
            {footerColumns.map((col) => (
              <div key={col.title}>
                <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-fg-subtle">{col.title}</h2>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((l) => (
                    <li key={l.to}>
                      <Link to={l.to} className="link-underline text-sm text-fg-muted hover:text-fg-strong">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-12 flex flex-col-reverse items-start justify-between gap-4 border-t border-line pt-6 sm:flex-row sm:items-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-fg-subtle">
            © {year} {env.companyLegalName ?? 'DeskFlow'} · Connect. Control. Work Anywhere.
          </p>
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-fg-subtle">
            <span>Theme</span>
            <ThemeToggle />
          </div>
        </div>
      </div>
    </footer>
  );
}
