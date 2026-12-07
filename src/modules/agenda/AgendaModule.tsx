'use client';
/** Agenda settimanale: unisce tutte le sorgenti dichiarate in config (appuntamenti, prenotazioni, udienze…).
 * In alto, i promemoria da inviare ai clienti (oggi e domani) via WhatsApp/SMS. */
import { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import type { ModuleProps } from '@/core/modules/registry';
import type { BusinessRecord } from '@/core/types';
import { useApp, useRole } from '@/core/tenant/store';
import { can } from '@/core/permissions';
import { recordTitle } from '@/core/query';
import { RecordDialog } from '@/components/entity/record-dialog';
import { RemindersPanel } from '@/components/booking/RemindersPanel';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/states';
import { cn, parseDate, startOfDay } from '@/lib/utils';

const DAY = 86_400_000;
const PALETTE = ['bg-primary/10 border-primary', 'bg-amber-50 border-amber-500', 'bg-sky-50 border-sky-500', 'bg-rose-50 border-rose-500'];

export default function AgendaModule({ cfg }: ModuleProps) {
  const records = useApp((s) => s.tenant?.records ?? {});
  const role = useRole();
  const [offset, setOffset] = useState(0);
  const [open, setOpen] = useState<{ entity: string; record: BusinessRecord | null } | null>(null);

  const monday = useMemo(() => {
    const t = startOfDay();
    const m = new Date(t.getTime() - ((t.getDay() + 6) % 7) * DAY);
    return new Date(m.getTime() + offset * 7 * DAY);
  }, [offset]);
  const days = Array.from({ length: 7 }, (_, i) => new Date(monday.getTime() + i * DAY));

  const sources = cfg.agendaSources.filter((s) => cfg.entities[s.entity]);
  const items = useMemo(() => {
    const out: { key: string; entity: string; record: BusinessRecord; date: Date; color: string; hasTime: boolean }[] = [];
    sources.forEach((s, si) => {
      for (const r of records[s.entity] ?? []) {
        const d = parseDate(r[s.dateField]);
        if (d && d >= monday && d.getTime() < monday.getTime() + 7 * DAY)
          out.push({ key: `${s.entity}:${r.id}`, entity: s.entity, record: r, date: d, color: PALETTE[si % PALETTE.length], hasTime: String(r[s.dateField]).includes('T') });
      }
    });
    return out.sort((a, b) => a.date.getTime() - b.date.getTime());
  }, [records, sources, monday]);

  const today = startOfDay().getTime();
  const fmt = (d: Date) => d.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' });

  return (
    <div>
      <PageHeader
        icon={<CalendarDays />}
        title="Agenda"
        description={`Settimana dal ${fmt(days[0])} al ${fmt(days[6])}`}
        actions={
          <>
            <div className="flex items-center rounded-md border bg-card">
              <Button variant="ghost" size="icon" aria-label="Settimana precedente" onClick={() => setOffset((o) => o - 1)}>
                <ChevronLeft />
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setOffset(0)}>
                Oggi
              </Button>
              <Button variant="ghost" size="icon" aria-label="Settimana successiva" onClick={() => setOffset((o) => o + 1)}>
                <ChevronRight />
              </Button>
            </div>
            {can(role, 'create') && (
              <Button onClick={() => setOpen({ entity: 'appuntamenti', record: null })}>
                <Plus /> Nuovo appuntamento
              </Button>
            )}
          </>
        }
      />
      {cfg.entities.appuntamenti && <RemindersPanel canUpdate={can(role, 'update')} />}
      <div className="mb-4 flex flex-wrap gap-3 text-xs text-muted-foreground">
        {sources.map((s, i) => (
          <span key={s.entity} className="flex items-center gap-1.5">
            <span className={cn('h-3 w-3 rounded-sm border-l-4', PALETTE[i % PALETTE.length])} aria-hidden />
            {cfg.entities[s.entity].labelPlural}
          </span>
        ))}
      </div>
      <div className="grid gap-2 md:grid-cols-7">
        {days.map((d) => {
          const list = items.filter((it) => startOfDay(it.date).getTime() === d.getTime());
          const isToday = d.getTime() === today;
          return (
            <section key={d.toISOString()} className={cn('min-h-[140px] rounded-lg border bg-card p-2', isToday && 'border-primary ring-1 ring-primary')} aria-label={d.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })}>
              <p className={cn('mb-2 px-1 text-xs capitalize', isToday ? 'font-semibold text-primary' : 'text-muted-foreground')}>
                {d.toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric' })}
              </p>
              <ul className="grid gap-1.5">
                {list.map((it) => (
                  <li key={it.key}>
                    <button className={cn('w-full rounded border-l-4 px-2 py-1 text-left text-xs hover:opacity-80', it.color)} onClick={() => setOpen({ entity: it.entity, record: it.record })}>
                      {it.hasTime && <span className="font-medium tabular-nums">{it.date.toTimeString().slice(0, 5)} </span>}
                      {recordTitle(cfg.entities[it.entity], it.record)}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      {items.length === 0 && <p className="mt-4 text-center text-sm text-muted-foreground">Niente in agenda questa settimana.</p>}
      {open && (
        <RecordDialog
          open
          onOpenChange={(o) => !o && setOpen(null)}
          entity={cfg.entities[open.entity]}
          cfg={cfg}
          record={open.record}
          readOnly={open.record ? !can(role, 'update') : false}
        />
      )}
    </div>
  );
}
