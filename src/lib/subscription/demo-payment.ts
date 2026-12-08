import { planById, priceLabel, type PlanId } from '@/config/plans';

/**
 * DEMO payment provider — Phase 1 only.
 *
 * Simulates a payment confirmation without any network call. It never asks for or receives card numbers, CVV,
 * UPI PINs or bank credentials. The checkout UI depends only on the `PaymentProvider` interface, so Phase 2 can
 * swap in a real provider whose order is created and whose signature is verified on the backend.
 */

export interface PaymentResult {
  /** Reference shown to the customer, e.g. DEMO-7K2Q9XHF. */
  reference: string;
  planId: PlanId;
  /** What was "charged", as display text (no real amount exists yet). */
  amountLabel: string;
  processedAt: string;
}

export interface PaymentProvider {
  readonly kind: 'demo';
  readonly label: string;
  confirm(planId: PlanId, opts?: { signal?: AbortSignal }): Promise<PaymentResult>;
}

function demoReference(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(8);
  globalThis.crypto.getRandomValues(bytes);
  return `DEMO-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('')}`;
}

export function createDemoPaymentProvider(delayMs = 1100): PaymentProvider {
  return {
    kind: 'demo',
    label: 'DeskFlow demo payment (no real charge)',
    confirm(planId, opts) {
      return new Promise<PaymentResult>((resolve, reject) => {
        if (opts?.signal?.aborted) return reject(new DOMException('Aborted', 'AbortError'));
        const t = setTimeout(() => {
          resolve({ reference: demoReference(), planId, amountLabel: priceLabel(planById(planId)), processedAt: new Date().toISOString() });
        }, delayMs);
        opts?.signal?.addEventListener('abort', () => {
          clearTimeout(t);
          reject(new DOMException('Aborted', 'AbortError'));
        });
      });
    },
  };
}

export const demoPaymentProvider = createDemoPaymentProvider();
