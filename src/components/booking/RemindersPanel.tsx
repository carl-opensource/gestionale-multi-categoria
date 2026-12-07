'use client';
/** Agenda → "Promemoria da inviare": appuntamenti di oggi (ancora da fare) e di domani. */
import { useEffect, useMemo, useState } from 'react';
import { BellRing, Check, ChevronDown, MessageCircle, MessageSquare, PhoneOff } from 'lucide-react';
import { useApp, useRecords } from '@/core/tenant/store';
import { REMINDER_FIELD, type ReminderItem, reminderCandidates, reminderSms, reminderWhatsApp } from '@/core/booking/reminders';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function RemindersPanel({ canUpdate }: { canUpdate: boolean }) {
  const appointments = useRecords('appuntamenti');
  const clients = useRecords('clienti');
  const business = useApp((s) => s.tenant?.profile.name ?? '');
  const template = useApp((s) => s.tenant?.booking?.reminderText);
  const mutate = useApp((s) => s.mutate);
  const [now, setNow] = useState(() => new Date());
  const [open, setOpen] = useState(true);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);

  const items = useMemo(() => reminderCandidates({ appointments, clients, template, business, now }), [appointments, clients, template, business, now]);
  if (!items.length) return null;
  const pending = items.filter((i) => !i.sentAt).length;

  const mark = (id: string, sent: boolean) => {
    if (!canUpdate) return;
    mutate((d) => {
      const r = d.records.appuntamenti?.find((x) => x.id === id);
      if (!r) return;
      if (sent) r[REMINDER_FIELD] = new Date().toISOString();
      else delete r[REMINDER_FIELD];
    });
  };

  return (
    <section className="mb-4 rounded-lg border bg-card" aria-labelledby="promemoria-title">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center gap-3 px-4 py-3 text-left">
        <span className="rounded-md bg-primary/10 p-1.5 text-primary">
          <BellRing className="h-4 w-4" />
        </span>
        <span className="flex-1">
          <span id="promemoria-title" className="block font-medium">
            Promemoria da inviare
          </span>
          <span className="block text-xs text-muted-foreground">Oggi e domani · il messaggio è già scritto, devi solo premere invia</span>
        </span>
        {pending > 0 ? <Badge variant="warning">{pending} da inviare</Badge> : <Badge variant="success">Tutti inviati</Badge>}
        <ChevronDown className={cn('h-4 w-4 text-muted-foreground transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <ul className="divide-y border-t">
          {items.map((it) => (
            <ReminderRow key={it.record.id} item={it} canUpdate={canUpdate} onMark={(sent) => mark(it.record.id, sent)} />
          ))}
        </ul>
      )}
    </section>
  );
}

function ReminderRow({ item, canUpdate, onMark }: { item: ReminderItem; canUpdate: boolean; onMark: (sent: boolean) => void }) {
  const sent = !!item.sentAt;
  const hasPhone = item.phone.replace(/\D/g, '').length >= 6;
  return (
    <li className={cn('flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5', sent && 'bg-muted/30')}>
      <div className="w-24 shrink-0 text-sm">
        <span className="block text-xs text-muted-foreground">{item.tomorrow ? 'Domani' : 'Oggi'}</span>
        <span className="font-medium tabular-nums">{item.date.toTimeString().slice(0, 5)}</span>
      </div>
      <div className="min-w-0 flex-1">
        <p className={cn('truncate text-sm font-medium', sent && 'text-muted-foreground')}>{item.name || 'Cliente non indicato'}</p>
        <p className="truncate text-xs text-muted-foreground">{item.service}</p>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        {hasPhone ? (
          <>
            <Button size="sm" variant={sent ? 'outline' : 'default'} asChild>
              <a href={reminderWhatsApp(item)} target="_blank" rel="noopener noreferrer" onClick={() => !sent && onMark(true)}>
                <MessageCircle /> WhatsApp
              </a>
            </Button>
            <Button size="sm" variant="outline" asChild>
              <a href={reminderSms(item)} onClick={() => !sent && onMark(true)}>
                <MessageSquare /> SMS
              </a>
            </Button>
          </>
        ) : (
          <span className="flex items-center gap-1.5 rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">
            <PhoneOff className="h-3.5 w-3.5" /> Manca il telefono
          </span>
        )}
        {canUpdate && (
          <button
            type="button"
            onClick={() => onMark(!sent)}
            className={cn('flex items-center gap-1 rounded-md px-2 py-1 text-xs', sent ? 'text-emerald-700 hover:bg-emerald-50' : 'text-muted-foreground hover:bg-accent')}
            title={sent ? 'Segna come da inviare' : 'Segna come inviato'}
          >
            <Check className="h-3.5 w-3.5" /> {sent ? 'Inviato' : 'Segna inviato'}
          </button>
        )}
      </div>
    </li>
  );
}
