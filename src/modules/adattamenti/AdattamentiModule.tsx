'use client';
/** Adaptive Sector Config: suggerimenti, log delle modifiche, uso reale, regole attive. */
import { useMemo } from 'react';
import { History, Sparkles, Undo2, Wand2 } from 'lucide-react';
import { toast } from 'sonner';
import type { ModuleProps } from '@/core/modules/registry';
import { ADAPTIVE_RULES } from '@/core/adaptive/rules';
import { simulateUsage } from '@/core/adaptive/simulate';
import { useApp, useRole } from '@/core/tenant/store';
import { can } from '@/core/permissions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState, PageHeader } from '@/components/ui/states';
import { SuggestionCard } from './SuggestionCard';

const STATUS = {
  accepted: { l: 'Applicato', v: 'success' },
  dismissed: { l: 'Ignorato', v: 'muted' },
  reverted: { l: 'Annullato', v: 'warning' },
  pending: { l: 'In attesa', v: 'info' },
} as const;

export default function AdattamentiModule({ cfg }: ModuleProps) {
  const tenant = useApp((s) => s.tenant)!;
  const { mutate, runAdaptive, revertAdaptation } = useApp();
  const allowed = can(useRole(), 'manageConfig');
  const pending = tenant.adaptations.filter((a) => a.status === 'pending');
  const log = tenant.adaptations.filter((a) => a.status !== 'pending').sort((a, b) => (b.decidedAt ?? 0) - (a.decidedAt ?? 0));

  const since = Date.now() - 30 * 86_400_000;
  const usage = useMemo(() => {
    const opens = tenant.events.filter((e) => e.type === 'module.open' && e.t >= since && e.target !== 'dashboard');
    const by = new Map<string, number>();
    for (const e of opens) by.set(e.target, (by.get(e.target) ?? 0) + 1);
    return { total: opens.length, rows: Array.from(by, ([id, n]) => ({ id, n, label: cfg.modules.find((m) => m.id === id)?.label ?? cfg.system.find((m) => m.id === id)?.label ?? id })).sort((a, b) => b.n - a.n).slice(0, 8) };
  }, [tenant.events, cfg, since]);
  const eventsCount = tenant.events.filter((e) => e.t >= since).length;

  function simulate() {
    const sim = simulateUsage(tenant, cfg);
    mutate((d) => {
      d.events.push(...sim.events);
      d.events.sort((a, b) => a.t - b.t);
      d.records.documenti = [...(sim.records.documenti ?? []), ...(d.records.documenti ?? [])];
    });
    const n = runAdaptive();
    toast.success('Simulati 30 giorni di utilizzo', { description: n ? `${n} nuovi suggerimenti` : 'Nessun nuovo suggerimento' });
  }

  return (
    <div>
      <PageHeader
        icon={<Sparkles />}
        title="La tua configurazione si è adattata"
        description="Il gestionale osserva come lo usi e propone modifiche. Nessuna modifica viene applicata senza il tuo consenso."
        actions={
          <>
            <Button variant="outline" onClick={() => toast.info(runAdaptive() ? 'Nuovi suggerimenti trovati' : 'Nessun nuovo suggerimento per ora')}>
              Analizza ora
            </Button>
            {allowed && (
              <Button onClick={simulate}>
                <Wand2 /> Simula 30 giorni d&apos;uso
              </Button>
            )}
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="grid content-start gap-6">
          <section aria-label="Suggerimenti">
            <h2 className="mb-3 font-display text-lg font-semibold">Suggerimenti</h2>
            {pending.length ? (
              <div className="grid gap-2">
                {pending.map((a) => (
                  <SuggestionCard key={a.id} a={a} />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<Sparkles />}
                title="Nessun suggerimento in sospeso"
                description={`Le regole si attivano dopo un po' di utilizzo (finora ${eventsCount} azioni negli ultimi 30 giorni). Per vederle subito in azione usa «Simula 30 giorni d'uso».`}
              />
            )}
          </section>

          <section aria-label="Registro modifiche">
            <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-semibold">
              <History className="h-4 w-4" /> Registro delle modifiche
            </h2>
            {log.length === 0 ? (
              <p className="text-sm text-muted-foreground">Le decisioni sui suggerimenti compariranno qui, con la possibilità di annullarle.</p>
            ) : (
              <ul className="divide-y rounded-lg border bg-card">
                {log.map((a) => (
                  <li key={a.id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center">
                    <div className="flex-1">
                      <p className="text-sm font-medium">{a.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {a.decidedAt && new Date(a.decidedAt).toLocaleString('it-IT', { dateStyle: 'medium', timeStyle: 'short' })} · {a.patch.map((p) => p.op).join(', ')}
                      </p>
                    </div>
                    <Badge variant={STATUS[a.status].v}>{STATUS[a.status].l}</Badge>
                    {a.status === 'accepted' && allowed && (
                      <Button size="sm" variant="ghost" onClick={() => (revertAdaptation(a.id), toast.success('Modifica annullata'))}>
                        <Undo2 /> Annulla
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="grid content-start gap-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Dove passi il tempo</CardTitle>
              <CardDescription>Aperture dei moduli negli ultimi 30 giorni ({usage.total}).</CardDescription>
            </CardHeader>
            <CardContent>
              {usage.rows.length === 0 ? (
                <p className="text-sm text-muted-foreground">Ancora nessun dato.</p>
              ) : (
                <ul className="grid gap-2">
                  {usage.rows.map((r) => {
                    const pct = Math.round((r.n / usage.total) * 100);
                    return (
                      <li key={r.id} className="text-sm">
                        <div className="mb-1 flex justify-between">
                          <span>{r.label}</span>
                          <span className="tabular-nums text-muted-foreground">{pct}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-muted">
                          <div className="h-1.5 rounded-full bg-primary" style={{ width: `${pct}%` }} />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Regole attive</CardTitle>
              <CardDescription>Il motore valuta queste regole sui tuoi eventi d&apos;uso.</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="grid gap-3 text-sm">
                {ADAPTIVE_RULES.map((r) => (
                  <li key={r.id}>
                    <p className="font-medium">{r.title}</p>
                    <p className="text-xs text-muted-foreground">
                      Finestra {r.windowDays} giorni, almeno {r.minEvents} azioni, {r.conditions.length} condizioni
                    </p>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
