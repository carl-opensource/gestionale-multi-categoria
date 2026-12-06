'use client';
/** Ristorazione: mappa di sala. Un clic sul tavolo ne fa avanzare lo stato. */
import type { PanelProps } from './index';
import { useApp, useRole } from '@/core/tenant/store';
import { can } from '@/core/permissions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

const NEXT: Record<string, string> = { Libero: 'Occupato', Occupato: 'Da pulire', 'Da pulire': 'Libero', Prenotato: 'Occupato' };
const STYLE: Record<string, string> = {
  Libero: 'border-emerald-300 bg-emerald-50 text-emerald-900',
  Occupato: 'border-sky-300 bg-sky-50 text-sky-900',
  Prenotato: 'border-amber-300 bg-amber-50 text-amber-900',
  'Da pulire': 'border-slate-300 bg-slate-100 text-slate-600',
};

export default function RistorazionePanel({ records }: PanelProps) {
  const tavoli = records.tavoli ?? [];
  const update = useApp((s) => s.updateRecord);
  const editable = can(useRole(), 'update');
  const sale = Array.from(new Set(tavoli.map((t) => String(t.sala ?? 'Sala'))));
  if (!tavoli.length) return null;
  const count = (s: string) => tavoli.filter((t) => t.stato === s).length;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Sala in tempo reale</CardTitle>
        <CardDescription>
          {count('Libero')} liberi, {count('Occupato')} occupati, {count('Prenotato')} prenotati, {count('Da pulire')} da pulire.
          {editable && ' Tocca un tavolo per cambiarne lo stato.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        {sale.map((sala) => (
          <div key={sala}>
            <p className="mb-2 text-xs text-muted-foreground">{sala}</p>
            <div className="flex flex-wrap gap-2">
              {tavoli
                .filter((t) => String(t.sala ?? 'Sala') === sala)
                .map((t) => {
                  const stato = String(t.stato ?? 'Libero');
                  const big = Number(t.coperti) >= 6;
                  return (
                    <button
                      key={t.id}
                      disabled={!editable}
                      onClick={() => update('tavoli', t.id, { stato: NEXT[stato] ?? 'Libero' })}
                      aria-label={`${t.nome}, ${t.coperti} coperti, ${stato}`}
                      className={cn(
                        'flex flex-col items-center justify-center rounded-lg border-2 text-xs transition-colors disabled:cursor-default',
                        big ? 'h-16 w-28' : 'h-16 w-16',
                        STYLE[stato] ?? STYLE.Libero,
                      )}
                    >
                      <span className="font-display text-base font-semibold">{String(t.nome)}</span>
                      <span>{String(t.coperti)} p.</span>
                    </button>
                  );
                })}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
