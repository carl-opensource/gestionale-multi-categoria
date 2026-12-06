'use client';
/** Parrucchieri/Estetisti: agenda di oggi per operatore (timeline 8–20). */
import type { PanelProps } from './index';
import { applyFilters, recordTitle } from '@/core/query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn, parseDate } from '@/lib/utils';

const START = 8;
const END = 20;
const HOUR_PX = 52;

export default function ParrucchieriPanel({ records, cfg }: PanelProps) {
  const today = applyFilters(records.appuntamenti ?? [], [{ field: 'data', op: 'today' }]);
  if (!today.length)
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Agenda di oggi</CardTitle>
          <CardDescription>Nessun appuntamento oggi.</CardDescription>
        </CardHeader>
      </Card>
    );
  const operatori = Array.from(new Set(today.map((a) => String(a.operatore || 'Da assegnare'))));
  const servizi = records.servizi ?? [];
  const nowH = new Date().getHours() + new Date().getMinutes() / 60;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Agenda di oggi</CardTitle>
        <CardDescription>
          {today.length} appuntamenti, {operatori.length} operatori
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <div className="grid min-w-[520px]" style={{ gridTemplateColumns: `48px repeat(${operatori.length}, minmax(140px, 1fr))` }}>
            <div />
            {operatori.map((o) => (
              <div key={o} className="border-b pb-2 text-sm font-medium">
                {o}
              </div>
            ))}
            <div className="relative" style={{ height: (END - START) * HOUR_PX }}>
              {Array.from({ length: END - START }, (_, i) => (
                <span key={i} className="absolute right-2 -translate-y-2 text-xs tabular-nums text-muted-foreground" style={{ top: i * HOUR_PX }}>
                  {START + i}:00
                </span>
              ))}
            </div>
            {operatori.map((o) => (
              <div key={o} className="relative border-l" style={{ height: (END - START) * HOUR_PX }}>
                {Array.from({ length: END - START }, (_, i) => (
                  <div key={i} className="absolute inset-x-0 border-t border-dashed border-border/70" style={{ top: i * HOUR_PX }} />
                ))}
                {nowH >= START && nowH <= END && <div className="absolute inset-x-0 z-10 border-t-2 border-destructive" style={{ top: (nowH - START) * HOUR_PX }} aria-label="Ora attuale" />}
                {today
                  .filter((a) => String(a.operatore || 'Da assegnare') === o)
                  .map((a) => {
                    const d = parseDate(a.data);
                    if (!d) return null;
                    const h = d.getHours() + d.getMinutes() / 60;
                    const dur = Number(a.durata) || 30;
                    const serv = servizi.find((s) => s.id === a.servizio);
                    const cliente = (records.clienti ?? []).find((c) => c.id === a.cliente);
                    return (
                      <div
                        key={a.id}
                        className={cn(
                          'absolute inset-x-1 overflow-hidden rounded-md border-l-4 px-2 py-1 text-xs',
                          a.stato === 'Completato' ? 'border-slate-400 bg-slate-100 text-slate-600' : 'border-primary bg-primary/10',
                        )}
                        style={{ top: (h - START) * HOUR_PX + 1, height: Math.max(22, (dur / 60) * HOUR_PX - 2) }}
                        title={`${d.toTimeString().slice(0, 5)} ${a.titolo}`}
                      >
                        <span className="font-medium tabular-nums">{d.toTimeString().slice(0, 5)}</span>{' '}
                        {cliente ? recordTitle(cfg.entities.clienti, cliente) : String(a.titolo)}
                        {serv && <span className="block truncate text-muted-foreground">{String(serv.nome)}</span>}
                      </div>
                    );
                  })}
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
