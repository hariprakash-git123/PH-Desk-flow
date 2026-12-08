import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { ArrowRight, CreditCard, Lock, ShieldCheck } from 'lucide-react';
import { useRoles } from '@/auth/AuthProvider';
import { isPlanId, planById, planRank, priceLabel } from '@/config/plans';
import { demoPaymentProvider } from '@/lib/subscription/demo-payment';
import { usePageMeta } from '@/hooks/usePageMeta';
import { usePrototypeSubscription } from '@/hooks/usePrototypeSubscription';
import { PortalHeader } from '@/components/portal/PortalLayout';
import { BillingBackLink, PlanAllowances, PlanFeatures, PrototypeBadge } from '@/components/portal/Subscription';
import { Badge } from '@/components/ui/Badge';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Alert, EmptyState } from '@/components/ui/Feedback';

/**
 * Phase 1 DEMO checkout. The UI talks to `demoPaymentProvider` (payment) and the prototype store (subscription
 * state) separately. No payment details are collected, nothing is sent over the network, nothing is charged.
 */
export default function Checkout() {
  usePageMeta({ title: 'Demo checkout', noindex: true });
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { isAdmin } = useRoles();
  const { plan: current, ready, setPlan } = usePrototypeSubscription();
  const [state, setState] = useState<'idle' | 'processing'>('idle');
  const [failure, setFailure] = useState<string | null>(null);
  const abort = useRef<AbortController | null>(null);

  useEffect(() => () => abort.current?.abort(), []);

  const requested = params.get('plan');
  const back = <BillingBackLink to="/app/billing/plans">Plans</BillingBackLink>;

  if (!isPlanId(requested)) {
    return (
      <>
        <PortalHeader back={back} title="Demo checkout" />
        <Card>
          <EmptyState icon={CreditCard} title="Choose a plan first" description="This checkout link doesn’t name a plan we recognise." action={<ButtonLink to="/app/billing/plans">View plans</ButtonLink>} />
        </Card>
      </>
    );
  }

  const plan = planById(requested);
  const free = plan.price.kind === 'free';
  const direction = planRank(plan.id) > planRank(current.id) ? 'Upgrade' : 'Change';
  const alreadyOn = ready && plan.id === current.id;

  const cancel = () => {
    abort.current?.abort();
    navigate('/app/billing/plans?checkout=cancelled');
  };

  const confirm = async () => {
    setFailure(null);
    setState('processing');
    abort.current = new AbortController();
    try {
      const reference = free ? null : (await demoPaymentProvider.confirm(plan.id, { signal: abort.current.signal })).reference;
      setPlan(plan.id, reference);
      navigate(`/app/billing?checkout=success&plan=${plan.id}${reference ? `&ref=${reference}` : ''}`, { replace: true });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setFailure('The demo payment didn’t complete. Your plan hasn’t changed.');
      setState('idle');
    }
  };

  return (
    <>
      <PortalHeader back={back} title={`${direction} to ${plan.name}`} description="Review the plan, then confirm the demo payment." />

      <Alert tone="warning" className="mb-6" title="Demo Checkout – No Real Payment">
        This is a test checkout for the DeskFlow subscription prototype. No card or bank details are requested, nothing is charged, and the plan the DeskFlow service enforces does not change.
      </Alert>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader title="Order summary" action={<PrototypeBadge />} />
          <CardBody className="space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-heading text-2xl font-bold text-fg-strong">{plan.name}</h2>
                {plan.highlight && <Badge tone="neutral">Recommended</Badge>}
              </div>
              <p className="mt-1 text-sm text-fg-muted">{plan.tagline}</p>
            </div>
            <PlanAllowances plan={plan} extra={[{ label: 'Current plan', value: current.name }]} />
            <div>
              <p className="mb-3 text-xs font-medium text-fg-muted">Included</p>
              <PlanFeatures plan={plan} />
            </div>
          </CardBody>
        </Card>

        <Card className="self-start">
          <CardHeader title="Payment" description="Simulated for testing" />
          <CardBody className="space-y-5">
            <div className="flex items-baseline justify-between gap-4 border-b border-line pb-4">
              <span className="text-sm text-fg-muted">Due today</span>
              <span className="font-heading text-xl font-bold text-fg-strong">{free ? 'Nothing' : priceLabel(plan)}</span>
            </div>
            <div className="flex gap-3 rounded-xl border border-line bg-bg-subtle p-4">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-accent-ink" aria-hidden="true" />
              <div className="text-sm">
                <p className="font-semibold text-fg-strong">{free ? 'No payment needed' : demoPaymentProvider.label}</p>
                <p className="mt-1 leading-6 text-fg-muted">
                  {free ? 'Switching to Free takes effect immediately in the prototype.' : 'Confirming simulates a successful payment and returns a DEMO reference. No payment details are collected.'}
                </p>
              </div>
            </div>

            {alreadyOn && (
              <Alert tone="info" title={`You’re already on ${plan.name}`}>
                Choose a different plan to try the checkout.
              </Alert>
            )}
            {!isAdmin && (
              <Alert tone="neutral" title="Owner or admin required">
                Only owners and admins can change your organization’s plan.
              </Alert>
            )}
            {failure && (
              <Alert tone="danger" title="Not completed">
                {failure}
              </Alert>
            )}

            <div className="flex flex-col gap-3">
              <Button
                size="lg"
                className="w-full"
                loading={state === 'processing'}
                disabled={!isAdmin || alreadyOn || !ready}
                onClick={() => void confirm()}
                leftIcon={state === 'processing' ? undefined : <Lock className="h-4 w-4" aria-hidden="true" />}
                rightIcon={state === 'processing' ? undefined : <ArrowRight className="h-4 w-4" aria-hidden="true" />}
              >
                {state === 'processing' ? 'Processing demo payment…' : free ? `Confirm switch to ${plan.name}` : 'Confirm demo payment'}
              </Button>
              <Button variant="secondary" size="lg" className="w-full" onClick={cancel}>
                Cancel
              </Button>
            </div>
          </CardBody>
        </Card>
      </div>
    </>
  );
}
