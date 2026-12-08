import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router';
import { CheckCircle2, Clock, Mail, ShieldCheck } from 'lucide-react';
import { env } from '@/config/env';
import { errorMessage } from '@/lib/api/client';
import { contactApi, type ContactInput } from '@/lib/api/endpoints';
import { validateEmail, validateRequired } from '@/lib/validation';
import { usePageMeta } from '@/hooks/usePageMeta';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Feedback';
import { Field, Input, Select, Textarea } from '@/components/ui/Form';
import { PageHero } from '@/components/marketing/Marketing';
import { m } from 'motion/react';
import { spring } from '@/motion/presets';
import { Reveal, RevealCard } from '@/motion/Reveal';

const SUBJECTS: Record<string, string> = {
  sales: 'Sales and pricing',
  'pricing-team': 'Pricing — Team plan',
  'pricing-business': 'Pricing — Business plan',
  'pricing-enterprise': 'Pricing — Enterprise',
  upgrade: 'Change my plan',
  support: 'Product support',
  download: 'Access to downloads',
  security: 'Security',
  other: 'Something else',
};

type Errors = Partial<Record<keyof ContactInput, string>>;
const MESSAGE_MAX = 5000;

function validate(v: ContactInput): Errors {
  const e: Errors = {};
  const name = validateRequired(v.name, 'your name');
  if (name) e.name = name;
  const email = validateEmail(v.email);
  if (email) e.email = email;
  if (v.company.length > 120) e.company = 'Use at most 120 characters.';
  if (!v.subject) e.subject = 'Choose a subject.';
  if (v.message.trim().length < 10) e.message = 'Tell us a little more (at least 10 characters).';
  else if (v.message.length > MESSAGE_MAX) e.message = `Use at most ${MESSAGE_MAX} characters.`;
  return e;
}

export default function Contact() {
  usePageMeta({ title: 'Contact', description: 'Contact the DeskFlow team about sales, pricing, support or security.' });
  const [params] = useSearchParams();
  const initialSubject = params.get('subject') ?? '';
  const [values, setValues] = useState<ContactInput>({ name: '', email: '', company: '', subject: initialSubject in SUBJECTS ? initialSubject : '', message: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [failure, setFailure] = useState<string | null>(null);
  const configured = contactApi.isConfigured();

  const set = <K extends keyof ContactInput>(k: K, v: ContactInput[K]) => {
    setValues((s) => ({ ...s, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    setFailure(null);
    if (Object.keys(found).length) {
      const first = Object.keys(found)[0];
      document.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setState('sending');
    try {
      await contactApi.send({ ...values, subject: SUBJECTS[values.subject] ?? values.subject, name: values.name.trim(), email: values.email.trim(), company: values.company.trim() });
      setState('sent');
    } catch (err) {
      setFailure(errorMessage(err));
      setState('idle');
    }
  };

  return (
    <>
      <PageHero
        index="01"
        label="Contact"
        title="Talk directly with the DeskFlow team."
        intro="Plan quotes, technical onboarding, download inquiries, or responsible security reports — send us a message and we will respond directly."
      />
      <section className="container-page grid gap-12 py-16 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
        <aside>
          <p className="label">Support &amp; inquiries</p>
          <ul className="mt-4 space-y-4">
            {[
              {
                icon: Mail,
                title: 'Direct contact',
                text: env.contactEmail ? (
                  <a href={`mailto:${env.contactEmail}`} className="link-underline font-semibold text-accent-ink">
                    {env.contactEmail}
                  </a>
                ) : (
                  'Online messaging through this page is opening soon.'
                ),
              },
              {
                icon: Clock,
                title: 'Plan activations & upgrades',
                text: 'Paid subscriptions are enabled by the DeskFlow team. Include your organization name and desired tier.',
              },
              {
                icon: ShieldCheck,
                title: 'Security reports',
                text: 'Select “Security” as the subject. Please omit passwords, tokens, or private organization data.',
              },
            ].map((c) => (
              <RevealCard as="li" key={c.title} variant="fade" className="flex gap-4 rounded-2xl border border-line bg-surface p-5 shadow-xs">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-accent/30 bg-accent-soft text-accent-ink">
                  <c.icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-heading text-sm font-bold text-fg-strong">{c.title}</h2>
                  <p className="mt-1 text-sm leading-6 text-fg-muted">{c.text}</p>
                </div>
              </RevealCard>
            ))}
          </ul>
        </aside>

        <Reveal className="rounded-3xl border border-line bg-surface p-6 shadow-card sm:p-8">
          {state === 'sent' ? (
            <div className="animate-fade-up py-6" role="status">
              <m.span className="grid h-14 w-14 place-items-center rounded-2xl bg-success-soft text-success" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={spring.snappy}>
                <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
              </m.span>
              <h2 className="display mt-5 text-3xl text-fg-strong">Message sent.</h2>
              <p className="mt-2 max-w-md text-sm leading-6 text-fg-muted">
                Thanks, {values.name.split(' ')[0]}. Delivery was confirmed; we will reply to {values.email}.
              </p>
              <Button
                variant="secondary"
                className="mt-6"
                onClick={() => {
                  setValues({ name: '', email: '', company: '', subject: '', message: '' });
                  setState('idle');
                }}
              >
                Send another message
              </Button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="space-y-6">
              {!configured && (
                <Alert tone="warning" title="Online messages aren’t available yet">
                  <span id="contact-unavailable">
                    This form can’t send messages at the moment, so the Send button is turned off. Please check back soon.
                  </span>
                  {env.contactEmail ? (
                    <>
                      {' '}
                      In the meantime, e-mail{' '}
                      <a className="font-semibold text-fg-strong underline decoration-accent underline-offset-4" href={`mailto:${env.contactEmail}`}>
                        {env.contactEmail}
                      </a>
                      .
                    </>
                  ) : null}
                </Alert>
              )}
              <div className="grid gap-6 sm:grid-cols-2">
                <Field label="Name" required error={errors.name}>
                  {({ id, describedBy, invalid }) => <Input id={id} name="name" autoComplete="name" value={values.name} onChange={(e) => set('name', e.target.value)} aria-describedby={describedBy} invalid={invalid} maxLength={120} />}
                </Field>
                <Field label="Work e-mail" required error={errors.email}>
                  {({ id, describedBy, invalid }) => <Input id={id} name="email" type="email" autoComplete="email" inputMode="email" value={values.email} onChange={(e) => set('email', e.target.value)} aria-describedby={describedBy} invalid={invalid} />}
                </Field>
              </div>
              <div className="grid gap-6 sm:grid-cols-2">
                <Field label="Company" optional error={errors.company}>
                  {({ id, describedBy, invalid }) => <Input id={id} name="company" autoComplete="organization" value={values.company} onChange={(e) => set('company', e.target.value)} aria-describedby={describedBy} invalid={invalid} maxLength={120} />}
                </Field>
                <Field label="Subject" required error={errors.subject}>
                  {({ id, describedBy, invalid }) => (
                    <Select id={id} name="subject" value={values.subject} onChange={(e) => set('subject', e.target.value)} aria-describedby={describedBy} invalid={invalid}>
                      <option value="">Choose a subject…</option>
                      {Object.entries(SUBJECTS).map(([k, label]) => (
                        <option key={k} value={k}>
                          {label}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
              </div>
              <Field label="Message" required error={errors.message} hint={`${values.message.length}/${MESSAGE_MAX}`}>
                {({ id, describedBy, invalid }) => <Textarea id={id} name="message" rows={6} value={values.message} onChange={(e) => set('message', e.target.value)} aria-describedby={describedBy} invalid={invalid} />}
              </Field>
              {failure && (
                <Alert tone="danger" title="Your message was not sent">
                  {failure}
                </Alert>
              )}
              <div className="flex flex-col-reverse items-start justify-between gap-4 border-t border-line pt-6 sm:flex-row sm:items-center">
                <p className="text-xs text-fg-muted">
                  We use these details solely to respond to your inquiry. See our{' '}
                  <Link to="/privacy" className="underline hover:text-fg-strong">
                    privacy policy
                  </Link>
                  .
                </p>
                <Button type="submit" size="lg" loading={state === 'sending'} disabled={!configured} aria-describedby={configured ? undefined : 'contact-unavailable'}>
                  Send message
                </Button>
              </div>
            </form>
          )}
        </Reveal>
      </section>
    </>
  );
}
