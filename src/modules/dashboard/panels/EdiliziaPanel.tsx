'use client';
/** Artigiani/Edilizia: avanzamento cantieri e budget vs speso, con evidenza degli sforamenti. */
import Link from 'next/link';
import type { PanelProps } from './index';
import { recordTitle } from '@/core/query';
import { Badge, statusVariant } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn, formatMoney } from '@/lib/utils';

export default function EdiliziaPanel({ records, cfg }: PanelProps) {
  const cantieri = (records.cantieri ?? []).filter((c) => c.stato !== 'Completato');
  if (!cantieri.length) return null;
  const totBudget = cantieri.reduce((s, c) => s + (Number(c.budget) || 0), 0);
  const totSpeso = cantieri.reduce((s, c) => s + (Number(c.speso) || 0), 0);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Cantieri aperti</CardTitle>
        <CardDescription>
          Speso {formatMoney(totSpeso)} su {formatMoney(totBudget)} di budget complessivo.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="grid gap-4 md:grid-cols-2">
          {cantieri.map((c) => {
            const av = Math.max(0, Math.min(100, Number(c.avanzamento) || 0));
            const budget = Number(c.budget) || 0;
            const speso = Number(c.speso) || 0;
            const usage = budget ? (speso / budget) * 100 : 0;
            // sforamento: si sta spendendo più di quanto avanzano i lavori
            const risk = usage > av + 10;
            const cliente = (records.clienti ?? []).find((x) => x.id === c.cliente);
            return (
              <li key={c.id} className="rounded-md border p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{String(c.nome)}</p>
                    <p className="truncate text-xs text-muted-foreground">{cliente ? recordTitle(cfg.entities.clienti, cliente) : String(c.indirizzo ?? '')}</p>
                  </div>
                  <Badge variant={statusVariant(c.stato)}>{String(c.stato)}</Badge>
                </div>
                <div className="mt-3 grid gap-2 text-xs">
                  <div>
                    <div className="mb-1 flex justify-between">
                      <span>Lavori</span>
                      <span className="tabular-nums">{av}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted">
                      <div className="h-2 rounded-full bg-primary" style={{ width: `${av}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between">
                      <span>Budget usato</span>
                      <span className={cn('tabular-nums', risk && 'font-semibold text-destructive')}>
                        {formatMoney(speso)} / {formatMoney(budget)}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-muted">
                      <div className={cn('h-2 rounded-full', risk ? 'bg-destructive' : 'bg-slate-500')} style={{ width: `${Math.min(100, usage)}%` }} />
                    </div>
                  </div>
                  {risk && <p className="text-destructive">La spesa corre più dei lavori: controlla i costi.</p>}
                </div>
              </li>
            );
          })}
        </ul>
        <Link href="/app/cantieri" className="mt-3 inline-block text-xs text-primary hover:underline">
          Gestisci cantieri
        </Link>
      </CardContent>
    </Card>
  );
}
