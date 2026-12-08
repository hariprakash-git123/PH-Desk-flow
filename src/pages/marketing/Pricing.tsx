import { useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { ArrowRight, Check, Info, Minus } from 'lucide-react';
import { PRICING_CURRENCY, pricingComparison, pricingFaq, pricingTiers, type PricingTier } from '@/config/site';
import { usePageMeta } from '@/hooks/usePageMeta';
import { cn } from '@/lib/format';
import { ease } from '@/motion/presets';
import { Reveal, RevealCard } from '@/motion/Reveal';
import { ButtonLink } from '@/components/ui/Button';
import { Link } from 'react-router';
import { Accordion } from '@/components/ui/Data';
import { Segmented } from '@/components/ui/Form';
import { FinalCta, PageHero, SectionHead } from '@/components/marketing/Marketing';

type Period = 'monthly' | 'yearly';
const money = new Intl.NumberFormat(undefined, { style: 'currency', currency: PRICING_CURRENCY, maximumFractionDigits: 0 });

function PriceValue({ tier, period }: { tier: PricingTier; period: Period }) {
  const amount = tier[period];
  if (amount === null)
    return (
      <>
        <span className="display block text-2xl leading-tight text-fg-strong">{tier.priceLabel}</span>
        <span className="mt-1.5 block font-mono text-[11px] text-fg-muted">{tier.secondary ? 'Custom pricing · agreed with our team' : 'Pricing not final yet'}</span>
      </>
    );
  if (amount === 0)
    return (
      <>
        <span className="display block text-4xl leading-none text-fg-strong">Free</span>
        <span className="mt-1.5 block font-mono text-[11px] text-fg-muted">No payment card required</span>
      </>
    );
  return (
    <span className="display block text-4xl leading-none text-fg-strong">
      {money.format(amount)}
      <span className="ml-1 text-base font-medium text-fg-muted">/ {period === 'monthly' ? 'mo' : 'yr'}</span>
    </span>
  );
}

function Price({ tier, period }: { tier: PricingTier; period: Period }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <m.div key={period} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2, ease: ease.out }}>
        <PriceValue tier={tier} period={period} />
      </m.div>
    </AnimatePresence>
  );
}

function Cell({ v }: { v: boolean | string }) {
  if (v === true) return <Check className="mx-auto h-4 w-4 text-accent-ink" strokeWidth={2.25} aria-label="Included" />;
  if (v === false) return <Minus className="mx-auto h-4 w-4 text-fg-subtle" aria-label="Not included" />;
  return <span className="font-mono text-xs uppercase tracking-[0.06em] text-fg-muted">{v}</span>;
}

export default function Pricing() {
  usePageMeta({ title: 'Pricing', description: 'DeskFlow Free, Pro and Enterprise plans. New organizations start on Free; paid pricing is not final.' });
  const [period, setPeriod] = useState<Period>('monthly');
  return (
    <>
      <PageHero
        index="01"
        label="Pricing"
        title="Start free. Scale when your team is ready."
        intro="New organizations start on the Free plan. Pro and Enterprise pricing is being finalized, and online payment isn’t connected yet."
      >
        <p className="inline-flex items-center gap-2 rounded-xl border border-accent/35 bg-accent-soft px-3.5 py-2 text-xs font-medium text-accent-soft-fg">
          <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
          Plan line-up preview: prices and limits are not final.
        </p>
      </PageHero>

      <section className="container-page py-16">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <p className="label">Billing cadence (ready for finalized pricing)</p>
          <Segmented<Period>
            label="Billing period"
            value={period}
            onChange={setPeriod}
            options={[
              { value: 'monthly', label: 'Monthly' },
              { value: 'yearly', label: 'Yearly' },
            ]}
          />
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {pricingTiers.map((t, idx) => (
            <RevealCard key={t.id} variant="rise-scale" delay={idx * 0.06} className="h-full">
              <div
                className={cn(
                  'lift flex h-full flex-col rounded-3xl border bg-surface p-6 shadow-xs',
                  t.highlight ? 'border-accent ring-1 ring-accent/25' : 'border-line',
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-heading text-xl font-bold text-fg-strong">{t.name}</h2>
                  {t.highlight && <span className="rounded-full border border-[#D4B39E] bg-[#F5EAE2] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[#874523]">Recommended</span>}
                </div>
                <p className="mt-2 min-h-11 text-sm leading-6 text-fg-muted">{t.description}</p>
                <div className="mt-6 min-h-[4.5rem] border-b border-line pb-5">
                  <Price tier={t} period={period} />
                </div>
                <ul className="mt-5 flex-1 space-y-2.5">
                  {t.limits.map((l) => (
                    <li key={l} className="flex items-start gap-2 text-sm text-fg">
                      <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                      <span>{l}</span>
                    </li>
                  ))}
                </ul>
                <ButtonLink to={t.cta.to} variant={t.highlight ? 'primary' : 'secondary'} className="mt-8 w-full" rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}>
                  {t.cta.label}
                </ButtonLink>
                {t.secondary && (
                  <Link to={t.secondary.to} className="mt-3 text-center text-sm font-medium text-accent-ink hover:underline">
                    {t.secondary.label}
                  </Link>
                )}
              </div>
            </RevealCard>
          ))}
        </div>
        <p className="mt-4 font-mono text-xs text-fg-subtle">Limits are preview values and may change before launch. Paid plans are chosen in the portal through a demo checkout; no payment is taken.</p>
      </section>

      <section className="container-page pb-20" aria-labelledby="compare-title">
        <SectionHead id="compare-title" index="02" label="Feature Comparison" title="What every plan includes." size="md" />
        <Reveal className="mt-8 overflow-x-auto rounded-2xl border border-line bg-surface shadow-card">
          <table className="w-full min-w-[640px] text-left text-sm">
            <caption className="sr-only">Plan comparison</caption>
            <thead>
              <tr className="border-b border-line bg-bg-subtle">
                <th scope="col" className="px-5 py-4 font-heading text-xs font-semibold uppercase tracking-[0.06em] text-fg-muted">
                  Capability
                </th>
                {pricingTiers.map((t) => (
                  <th key={t.id} scope="col" className="px-4 py-4 text-center font-heading text-sm font-bold text-fg-strong">
                    {t.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {pricingComparison.map((row) => (
                <tr key={row.feature} className="transition-colors hover:bg-bg-subtle/60">
                  <th scope="row" className="px-5 py-3.5 font-normal text-fg">
                    {row.feature}
                  </th>
                  {pricingTiers.map((t) => (
                    <td key={t.id} className="px-4 py-3.5 text-center">
                      <Cell v={row.values[t.id] ?? false} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="border-t border-line bg-bg-subtle/60 px-5 py-3 font-mono text-xs text-fg-subtle">Custom: agreed per organization with the DeskFlow team. Preview values, not final.</p>
        </Reveal>
      </section>

      <section className="border-t border-line bg-bg" aria-labelledby="pricing-faq">
        <div className="container-page grid gap-12 py-20 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <SectionHead id="pricing-faq" index="03" label="Pricing FAQ" title="Questions about plans." size="md" />
          <Reveal>
            <Accordion items={pricingFaq} />
          </Reveal>
        </div>
      </section>
      <FinalCta title="Need a tailored rollout quote?" text="Share how many Windows computers and technicians you manage, and our team will follow up directly." />
    </>
  );
}
