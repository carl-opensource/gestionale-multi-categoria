import type { BillingState, TenantState } from '@/core/tenant/model';
import { recommendedPlan, TRIAL_DAYS } from './plans';

const DAY = 86_400_000;

/** Abbonamento del tenant; le aziende create prima dei piani ricevono la prova a partire dalla creazione. */
export function billingOf(t: TenantState): BillingState {
  return (
    t.billing ?? {
      plan: recommendedPlan(t.sectorId),
      cycle: 'mensile',
      trialEndsAt: t.createdAt + TRIAL_DAYS * DAY,
    }
  );
}

export function newBilling(sectorId: string, now = Date.now()): BillingState {
  return { plan: recommendedPlan(sectorId), cycle: 'mensile', trialEndsAt: now + TRIAL_DAYS * DAY };
}

export type BillingPhase = 'prova' | 'prova-finita' | 'attivo';

export function billingPhase(b: BillingState, now = Date.now()): BillingPhase {
  if (b.chosenAt) return 'attivo';
  return now < b.trialEndsAt ? 'prova' : 'prova-finita';
}

/** Giorni di prova rimasti, arrotondati per eccesso (0 se finita). */
export function trialDaysLeft(b: BillingState, now = Date.now()): number {
  return Math.max(0, Math.ceil((b.trialEndsAt - now) / DAY));
}
