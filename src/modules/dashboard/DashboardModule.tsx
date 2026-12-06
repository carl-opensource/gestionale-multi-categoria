'use client';
import Link from 'next/link';
import { useMemo } from 'react';
import type { ModuleProps } from '@/core/modules/registry';
import { useApp } from '@/core/tenant/store';
import { computeAlerts } from '@/core/automations/engine';
import { Widget } from './Widget';
import { SECTOR_PANELS } from './panels';
import { SuggestionCard } from '@/modules/adattamenti/SuggestionCard';
import { EmptyState } from '@/components/ui/states';
import { Button } from '@/components/ui/button';

export default function DashboardModule({ cfg }: ModuleProps) {
  const tenant = useApp((s) => s.tenant)!;
  const records = tenant.records;
  const pending = tenant.adaptations.filter((a) => a.status === 'pending');
  const alerts = useMemo(() => computeAlerts(cfg.automations, records, cfg.entities), [cfg, records]);
  const Panel = SECTOR_PANELS[cfg.sector.id];
  const kpis = cfg.dashboard.filter((w) => w.type === 'kpi');
  const others = cfg.dashboard.filter((w) => w.type !== 'kpi');
  const today = new Date().toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' });
  const isEmpty = Object.values(records).every((r) => !r?.length);

  return (
    <div className="grid gap-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm capitalize text-muted-foreground">{today}</p>
          <h1 className="font-display text-3xl font-semibold tracking-tight">{tenant.profile.name}</h1>
        </div>
        {alerts.length > 0 && (
          <p className="text-sm text-amber-800">
            {alerts.length} {alerts.length === 1 ? 'cosa da controllare' : 'cose da controllare'} nelle notifiche
          </p>
        )}
      </div>

      {pending.length > 0 && (
        <section aria-label="Suggerimenti di configurazione" className="grid gap-2">
          {pending.slice(0, 2).map((a) => (
            <SuggestionCard key={a.id} a={a} />
          ))}
          {pending.length > 2 && (
            <Link href="/app/adattamenti" className="text-sm text-primary hover:underline">
              Altri {pending.length - 2} suggerimenti
            </Link>
          )}
        </section>
      )}

      {isEmpty && (
        <EmptyState
          title="Il gestionale è pronto, mancano i dati"
          description="Inizia dai clienti o dal primo modulo del tuo settore: indicatori e grafici si riempiono da soli."
          action={
            <Button asChild>
              <Link href={`/app/${cfg.menu[1]?.id ?? 'clienti'}`}>Aggiungi il primo record</Link>
            </Button>
          }
        />
      )}

      {kpis.length > 0 && <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{kpis.map((w) => <Widget key={w.id} w={w} cfg={cfg} records={records} />)}</div>}
      {Panel && <Panel cfg={cfg} records={records} />}
      {others.length > 0 && <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{others.map((w) => <Widget key={w.id} w={w} cfg={cfg} records={records} />)}</div>}
    </div>
  );
}
