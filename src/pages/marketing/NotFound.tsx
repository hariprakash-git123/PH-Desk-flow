import { usePageMeta } from '@/hooks/usePageMeta';
import { ButtonLink } from '@/components/ui/Button';
import { ArrowLink } from '@/components/marketing/Marketing';

export default function NotFound() {
  usePageMeta({ title: 'Page not found', noindex: true });
  return (
    <section className="container-page grid min-h-[70vh] items-center gap-10 py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <p className="display text-[clamp(5.5rem,18vw,11rem)] leading-none text-fg-strong" aria-hidden="true">
        4<span className="text-accent">0</span>4
      </p>
      <div>
        <p className="eyebrow">
          <span className="index">Error</span> Page not found
        </p>
        <h1 className="display mt-3 text-[clamp(1.9rem,4vw,2.75rem)] text-fg-strong">This address leads nowhere.</h1>
        <p className="mt-4 max-w-md text-[0.98rem] leading-7 text-fg-muted">The link may be broken or the page may have moved. Use the navigation above or head back home.</p>
        <div className="mt-8 flex flex-wrap items-center gap-5">
          <ButtonLink to="/">Back to homepage</ButtonLink>
          <ArrowLink to="/contact">Report a broken link</ArrowLink>
        </div>
      </div>
    </section>
  );
}
