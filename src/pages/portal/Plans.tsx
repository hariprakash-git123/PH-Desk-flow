import { useSearchParams } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { useRoles } from '@/auth/AuthProvider';
import { planRank, subscriptionPlans } from '@/config/plans';
import { usePageMeta } from '@/hooks/usePageMeta';
import { usePrototypeSubscription } from '@/hooks/usePrototypeSubscription';
import { PortalHeader } from '@/components/portal/PortalLayout';
import { BillingBackLink, PlanOption, PROTOTYPE_NOTE, PrototypeBadge } from '@/components/portal/Subscription';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Feedback';

/** Phase 1 plan picker: choose Free, Pro or Enterprise, then continue to the demo checkout. */
export default function Plans() {
  usePageMeta({ title: 'Choose a plan', noindex: true });
  const { isAdmin } = useRoles();
  const { plan: current } = usePrototypeSubscription();
  const [params, setParams] = useSearchParams();
  const cancelled = params.get('checkout') === 'cancelled';

  return (
    <>
      <PortalHeader back={<BillingBackLink />} title="Choose a plan" description="Compare plans and continue to a demo checkout to try an upgrade." />

      <Alert tone="info" className="mb-6" title="Demo subscriptions">
        <span className="mr-2 inline-block align-middle">
          <PrototypeBadge />
        </span>
        {PROTOTYPE_NOTE} Prices and limits are not final.
      </Alert>

      {cancelled && (
        <Alert
          tone="neutral"
          className="mb-6"
          title="Checkout cancelled"
          action={
            <Button variant="ghost" size="sm" onClick={() => setParams({}, { replace: true })}>
              Dismiss
            </Button>
          }
        >
          Nothing was charged and your plan is still {current.name}.
        </Alert>
      )}

      {!isAdmin && (
        <Alert tone="neutral" className="mb-6" title="Only owners and admins can change the plan">
          You can compare plans here. Ask an owner or admin of your organization to change it.
        </Alert>
      )}

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-3">
        {subscriptionPlans.map((p) => {
          const isCurrent = p.id === current.id;
          const verb = planRank(p.id) > planRank(current.id) ? 'Upgrade to' : 'Switch to';
          return (
            <PlanOption
              key={p.id}
              plan={p}
              current={isCurrent}
              action={
                isCurrent ? (
                  <Button variant="secondary" className="w-full" disabled>
                    Current plan
                  </Button>
                ) : isAdmin ? (
                  <ButtonLink to={`/app/billing/checkout?plan=${p.id}`} variant={p.highlight ? 'primary' : 'secondary'} className="w-full" rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}>
                    {verb} {p.name}
                  </ButtonLink>
                ) : (
                  <Button variant="secondary" className="w-full" disabled>
                    Owner or admin required
                  </Button>
                )
              }
            />
          );
        })}
      </div>
    </>
  );
}
