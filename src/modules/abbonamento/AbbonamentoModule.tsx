'use client';
import { useState } from 'react';
import { Check, CreditCard, Info } from 'lucide-react';
import { toast } from 'sonner';
import type { ModuleProps } from '@/core/modules/registry';
import { useApp, useRole } from '@/core/tenant/store';
import { can } from '@/core/permissions';
import {
  ANNUAL_MONTHS_PAID,
  EXTRA_USER_MONTHLY,
  PLAN_ORDER,
  PLANS,
  euro,
  monthlyPrice,
  recommendedPlan,
  yearlyTotal,
  type BillingCycle,
  type PlanId,
} from '@/core/billing/plans';
import { billingOf, billingPhase, trialDaysLeft } from '@/core/billing/status';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/states';
import { cn } from '@/lib/utils';

export default function AbbonamentoModule({ cfg }: ModuleProps) {
  const tenant = useApp((s) => s.tenant)!;
  const mutate = useApp((s) => s.mutate);
  const allowed = can(useRole(), 'manageSettings');
  const billing = billingOf(tenant);
  const phase = billingPhase(billing);
  const left = trialDaysLeft(billing);
  const [cycle, setCycle] = useState<BillingCycle>(billing.cycle);
  const recommended = recommendedPlan(cfg.sector.id);
  const extraUsers = Math.max(0, tenant.members.length - PLANS[billing.plan].users);

  function choose(plan: PlanId) {
    mutate((d) => {
      d.billing = { ...billingOf(d), plan, cycle, chosenAt: Date.now() };
    });
    toast.success(`Piano ${PLANS[plan].name} scelto`);
  }

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        icon={<CreditCard />}
        title="Abbonamento"
        description="Scegli il piano adatto alla tua attività. Prezzi IVA esclusa, disdici quando vuoi."
      />

      <Card className="mb-6">
        <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            {phase === 'prova' && (
              <>
                <p className="font-medium">
                  Prova gratuita: {left === 1 ? 'ultimo giorno' : `ancora ${left} giorni`}
                </p>
                <p className="text-sm text-muted-foreground">
                  Fino al {new Date(billing.trialEndsAt).toLocaleDateString('it-IT', { day: 'numeric', month: 'long' })} usi tutto
                  il gestionale senza pagare. Non ti chiediamo la carta.
                </p>
              </>
            )}
            {phase === 'prova-finita' && (
              <>
                <p className="font-medium text-destructive">La prova gratuita è finita</p>
                <p className="text-sm text-muted-foreground">Scegli un piano per continuare a lavorare con i tuoi dati.</p>
              </>
            )}
            {phase === 'attivo' && (
              <>
                <p className="font-medium">
                  Piano {PLANS[billing.plan].name}, pagamento {billing.cycle}
                </p>
                <p className="text-sm text-muted-foreground">
                  {euro(monthlyPrice(billing.plan, billing.cycle))} al mese + IVA
                  {extraUsers > 0 && `, più ${extraUsers} utenti extra a ${euro(EXTRA_USER_MONTHLY)} al mese`}.
                </p>
              </>
            )}
          </div>
          <Badge variant={phase === 'prova-finita' ? 'danger' : phase === 'attivo' ? 'success' : 'info'} className="self-start sm:self-auto">
            {phase === 'prova' ? 'In prova' : phase === 'attivo' ? 'Attivo' : 'Da attivare'}
          </Badge>
        </CardContent>
      </Card>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border bg-card p-1" role="group" aria-label="Frequenza di pagamento">
          {(['mensile', 'annuale'] as BillingCycle[]).map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={cycle === c}
              onClick={() => setCycle(c)}
              className={cn(
                'rounded-md px-3.5 py-1.5 text-sm transition-colors',
                cycle === c ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {c === 'mensile' ? 'Mensile' : `Annuale: ${12 - ANNUAL_MONTHS_PAID} mesi gratis`}
            </button>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">
          Utenti in più: {euro(EXTRA_USER_MONTHLY)} al mese ciascuno
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {PLAN_ORDER.map((id) => {
          const p = PLANS[id];
          const isRec = id === recommended;
          const isCurrent = phase === 'attivo' && billing.plan === id && billing.cycle === cycle;
          return (
            <Card key={id} className={cn('flex flex-col', isRec && 'border-primary shadow-md ring-1 ring-primary/30')}>
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-lg">{p.name}</CardTitle>
                  {isRec && <Badge>Consigliato per {cfg.sector.name}</Badge>}
                </div>
                <CardDescription>{p.tagline}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col gap-4">
                <div>
                  <p className="font-display text-3xl font-semibold tracking-tight tabular-nums">
                    {euro(monthlyPrice(id, cycle))}
                    <span className="text-sm font-normal text-muted-foreground"> /mese + IVA</span>
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {cycle === 'annuale' ? `${euro(yearlyTotal(id))} all'anno, in un'unica soluzione` : 'Pagamento ogni mese'} ·{' '}
                    {p.users} utenti inclusi
                  </p>
                </div>
                <ul className="grid gap-2 text-sm">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button
                  className="mt-auto"
                  variant={isRec ? 'default' : 'outline'}
                  disabled={!allowed || isCurrent}
                  onClick={() => choose(id)}
                >
                  {isCurrent ? 'Il tuo piano' : `Scegli ${p.name}`}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="mt-6 flex gap-3 rounded-lg border bg-muted/40 p-4 text-sm text-muted-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        <p>
          Il pagamento online con carta si attiva insieme agli account online. Fino ad allora la scelta del piano resta salvata
          qui e puoi continuare a usare il gestionale.
          {!allowed && ' Solo un amministratore può cambiare il piano.'}
        </p>
      </div>
    </div>
  );
}
