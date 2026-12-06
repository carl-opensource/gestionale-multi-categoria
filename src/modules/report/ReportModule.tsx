'use client';
import { useMemo, useState } from 'react';
import { ChartColumn, FileDown, FileSpreadsheet } from 'lucide-react';
import { toast } from 'sonner';
import type { ModuleProps } from '@/core/modules/registry';
import { useApp, useRole } from '@/core/tenant/store';
import { can } from '@/core/permissions';
import { docTotals } from '@/core/query';
import { entityTable, tablesPdf, tablesXlsx } from '@/lib/export';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/states';
import { formatMoney, slugify } from '@/lib/utils';
import { getIcon } from '@/lib/icons';

export default function ReportModule({ cfg }: ModuleProps) {
  const tenant = useApp((s) => s.tenant)!;
  const track = useApp((s) => s.track);
  const allowed = can(useRole(), 'export');
  const [busy, setBusy] = useState<string | null>(null);
  const records = tenant.records;

  const entityIds = cfg.menu.filter((m) => cfg.entities[m.id]).map((m) => m.id);
  const docs = records.documenti ?? [];
  const summary = useMemo(() => {
    const fatture = docs.filter((d) => d.tipo === 'fattura');
    const sum = (list: typeof docs) => list.reduce((s, d) => s + docTotals(d).totale, 0);
    return [
      ['Fatturato emesso', formatMoney(sum(fatture))],
      ['Incassato (fatture pagate)', formatMoney(sum(fatture.filter((d) => d.stato === 'Pagato')))],
      ['Da incassare', formatMoney(sum(fatture.filter((d) => d.stato !== 'Pagato')))],
      ['Preventivi aperti', formatMoney(sum(docs.filter((d) => d.tipo === 'preventivo' && ['Bozza', 'Inviato'].includes(String(d.stato)))))],
      [cfg.entities.clienti.labelPlural, String(records.clienti?.length ?? 0)],
    ] as [string, string][];
  }, [docs, records, cfg]);

  async function run(key: string, fn: () => Promise<void>) {
    setBusy(key);
    try {
      await fn();
      track('action.run', `export.${key.split(':')[0]}`);
      toast.success('Export completato');
    } catch (e) {
      toast.error('Export non riuscito', { description: (e as Error).message });
    } finally {
      setBusy(null);
    }
  }

  const all = () => entityIds.map((id) => entityTable(id, cfg, records));
  const stamp = new Date().toISOString().slice(0, 10);

  return (
    <div>
      <PageHeader
        icon={<ChartColumn />}
        title="Report"
        description="Riepilogo economico ed export di tutti gli archivi."
        actions={
          allowed && (
            <>
              <Button variant="outline" disabled={!!busy} onClick={() => run('xlsx:all', () => tablesXlsx(`report-${slugify(tenant.profile.name)}-${stamp}.xlsx`, [{ title: 'Riepilogo', head: ['Indicatore', 'Valore'], rows: summary }, ...all()]))}>
                <FileSpreadsheet /> Report completo Excel
              </Button>
              <Button disabled={!!busy} onClick={() => run('pdf:all', () => tablesPdf(`Report ${tenant.profile.name}`, tenant.profile, all(), summary))}>
                <FileDown /> Report completo PDF
              </Button>
            </>
          )
        }
      />
      {!allowed && <p className="mb-4 rounded-md bg-muted px-4 py-3 text-sm text-muted-foreground">Il tuo ruolo non consente l&apos;export.</p>}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {summary.map(([k, v]) => (
          <Card key={k} className="p-4">
            <p className="text-xs text-muted-foreground">{k}</p>
            <p className="mt-1 font-display text-xl font-semibold tabular-nums">{v}</p>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Archivi</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="divide-y">
            {entityIds.map((id) => {
              const m = cfg.modules.find((x) => x.id === id)!;
              const Icon = getIcon(m.icon);
              const n = records[id]?.length ?? 0;
              return (
                <li key={id} className="flex items-center gap-3 py-2.5">
                  <Icon className="h-4 w-4 text-muted-foreground" aria-hidden />
                  <span className="flex-1 text-sm">
                    {m.label} <span className="text-muted-foreground">({n})</span>
                  </span>
                  {allowed && (
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" disabled={!!busy || !n} onClick={() => run(`xlsx:${id}`, () => tablesXlsx(`${id}-${stamp}.xlsx`, [entityTable(id, cfg, records)]))}>
                        <FileSpreadsheet /> Excel
                      </Button>
                      <Button size="sm" variant="ghost" disabled={!!busy || !n} onClick={() => run(`pdf:${id}`, () => tablesPdf(m.label, tenant.profile, [entityTable(id, cfg, records)]))}>
                        <FileDown /> PDF
                      </Button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
