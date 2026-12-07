'use client';
/**
 * "Richieste arrivate": il titolare incolla il messaggio/link ricevuto su WhatsApp
 * (o lo apre direttamente: #r=… nel link) → anteprima → appuntamento in agenda.
 */
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { CalendarCheck, CheckCircle2, Inbox, MessageCircle, TriangleAlert, UserPlus, UserRound } from 'lucide-react';
import { toast } from 'sonner';
import type { BusinessRecord } from '@/core/types';
import { useApp, useRecords } from '@/core/tenant/store';
import { type BookingRequest, formatDayLong, formatDuration, formatPrice, hashParam, normalizePhone, parseRequestInput, samePhone, waLink } from '@/core/booking/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label, Textarea } from '@/components/ui/input';
import { cn, parseDate } from '@/lib/utils';

type Stato = 'Confermato' | 'In attesa';

/** Chiave sessionStorage con il frammento "#r=…" da importare dopo il login. */
export const PENDING_REQUEST_KEY = 'gmc.pendingBookingRequest';

interface Added {
  request: BookingRequest;
  stato: Stato;
}

export function RequestImport({ business, canCreate }: { business: string; canCreate: boolean }) {
  const { createRecord, track } = useApp();
  const clients = useRecords('clienti');
  const appointments = useRecords('appuntamenti');
  const [input, setInput] = useState('');
  const [stato, setStato] = useState<Stato>('Confermato');
  const [added, setAdded] = useState<Added | null>(null);

  // apertura diretta dal link ricevuto su WhatsApp: /app/prenotazioni/#r=…
  useEffect(() => {
    const read = () => {
      // PENDING_REQUEST_KEY: chi reindirizza al login può salvarci il frammento #r=… per non perderlo
      let code = hashParam(window.location.hash, 'r');
      try {
        code ??= hashParam(sessionStorage.getItem(PENDING_REQUEST_KEY) ?? '', 'r');
        sessionStorage.removeItem(PENDING_REQUEST_KEY);
      } catch {
        /* sessionStorage non disponibile */
      }
      if (!code) return;
      setInput(`#r=${code}`);
      setAdded(null);
      history.replaceState(null, '', window.location.pathname + window.location.search);
      document.getElementById('richieste')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);

  const req = useMemo(() => parseRequestInput(input), [input]);
  const client = useMemo(() => (req ? clients.find((c) => samePhone(String(c.telefono ?? ''), req.phone)) : undefined), [req, clients]);

  const { duplicate, overlaps } = useMemo(() => {
    if (!req) return { duplicate: undefined, overlaps: [] as BusinessRecord[] };
    const start = parseDate(req.when)!.getTime();
    const end = start + req.duration * 60_000;
    const active = appointments.filter((a) => a.stato !== 'Annullato');
    const duplicate = client ? active.find((a) => a.cliente === client.id && a.data === req.when) : undefined;
    const overlaps = active.filter((a) => {
      if (a === duplicate) return false;
      const s = parseDate(a.data)?.getTime();
      if (s === undefined || !String(a.data).includes('T')) return false;
      const e = s + (Number(a.durata) || 60) * 60_000;
      return s < end && e > start;
    });
    return { duplicate, overlaps };
  }, [req, client, appointments]);

  const add = () => {
    if (!req) return;
    let clientId = client?.id;
    if (!clientId) {
      const c = createRecord('clienti', { nome: req.name, tipo: 'Privato', telefono: req.phone, note: 'Arrivato dalla prenotazione online' });
      clientId = c.id;
    }
    createRecord('appuntamenti', {
      titolo: `${req.service} — ${req.name}`,
      cliente: clientId,
      data: req.when,
      durata: req.duration,
      stato,
      note: ['Prenotazione online', req.note].filter(Boolean).join(' — '),
    });
    track('action.run', 'prenotazioni.import');
    toast.success(stato === 'Confermato' ? 'Appuntamento aggiunto in agenda' : 'Richiesta aggiunta in agenda, in attesa');
    setAdded({ request: req, stato });
    setInput('');
  };

  const replyText = (a: Added) => {
    const first = a.request.name.split(/\s+/)[0];
    const when = `${formatDayLong(a.request.when)} alle ${a.request.when.slice(11, 16)}`;
    return a.stato === 'Confermato'
      ? `Ciao ${first}, confermiamo il tuo appuntamento per ${a.request.service} ${when}. Ti aspettiamo! ${business}`
      : `Ciao ${first}, abbiamo ricevuto la tua richiesta per ${a.request.service} ${when}. Ti scriviamo a breve per confermare. ${business}`;
  };

  const invalid = input.trim().length > 0 && !req;

  return (
    <Card id="richieste" className="scroll-mt-20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Inbox className="h-4 w-4 text-primary" /> Richieste arrivate
        </CardTitle>
        <CardDescription>
          Quando un cliente prenota, ti arriva un messaggio su WhatsApp con un link: aprilo da questo dispositivo, oppure copia il messaggio e incollalo qui sotto.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        {added && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
            <p className="flex items-center gap-2 font-medium text-emerald-900">
              <CheckCircle2 className="h-4 w-4" /> {added.request.name} è in agenda
            </p>
            <p className="mt-1 text-sm text-emerald-900/80">
              {added.request.service} · {formatDayLong(added.request.when)} alle {added.request.when.slice(11, 16)} · {added.stato.toLowerCase()}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {normalizePhone(added.request.phone) ? (
                <Button asChild>
                  <a href={waLink(added.request.phone, replyText(added))} target="_blank" rel="noopener noreferrer">
                    <MessageCircle /> {added.stato === 'Confermato' ? 'Conferma al cliente su WhatsApp' : 'Rispondi al cliente su WhatsApp'}
                  </a>
                </Button>
              ) : null}
              <Button variant="outline" asChild>
                <Link href="/app/agenda/">
                  <CalendarCheck /> Vai all’agenda
                </Link>
              </Button>
              <Button variant="ghost" onClick={() => setAdded(null)}>
                Chiudi
              </Button>
            </div>
          </div>
        )}

        <div className="grid gap-1.5">
          <Label htmlFor="req-input">Messaggio o link ricevuto</Label>
          <Textarea
            id="req-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={3}
            placeholder="Incolla qui il messaggio del cliente…"
            className={cn(invalid && 'border-destructive')}
          />
          {invalid && <p className="text-xs text-destructive">Non riconosco questa richiesta. Assicurati di aver copiato tutto il messaggio, compreso il link finale.</p>}
        </div>

        {req && (
          <div className="rounded-lg border bg-muted/30 p-4">
            {req.business && req.business !== business && (
              <p className="mb-3 flex items-start gap-2 rounded-md bg-amber-50 p-2 text-xs text-amber-900">
                <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Questa richiesta era indirizzata a «{req.business}». Controlla che sia per te.
              </p>
            )}
            <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
              <Row label="Servizio">
                {req.service} <span className="text-muted-foreground">({formatDuration(req.duration)}{req.price != null ? ` · ${formatPrice(req.price)}` : ''})</span>
              </Row>
              <Row label="Quando">
                {capFirst(formatDayLong(req.when))} alle {req.when.slice(11, 16)}
              </Row>
              <Row label="Cliente">{req.name}</Row>
              <Row label="Telefono">{req.phone || '—'}</Row>
              {req.note && (
                <div className="sm:col-span-2">
                  <Row label="Note">{req.note}</Row>
                </div>
              )}
            </dl>

            <p className="mt-3 flex items-center gap-2 text-sm">
              {client ? (
                <>
                  <UserRound className="h-4 w-4 text-muted-foreground" /> Cliente già presente: <strong>{String(client.nome ?? '')}</strong>
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4 text-muted-foreground" /> Nuovo cliente: verrà aggiunto all’elenco clienti
                </>
              )}
            </p>

            {duplicate && (
              <p className="mt-3 flex items-start gap-2 rounded-md bg-amber-50 p-2 text-sm text-amber-900">
                <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" /> Questo appuntamento sembra già in agenda.
              </p>
            )}
            {overlaps.length > 0 && (
              <div className="mt-3 rounded-md bg-amber-50 p-2 text-sm text-amber-900">
                <p className="flex items-center gap-2 font-medium">
                  <TriangleAlert className="h-4 w-4" /> A quell’ora hai già:
                </p>
                <ul className="ml-6 mt-1 list-disc">
                  {overlaps.slice(0, 4).map((o) => (
                    <li key={o.id}>
                      {String(o.data).slice(11, 16)} — {String(o.titolo ?? '')}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <div className="flex rounded-md border bg-card p-0.5" role="radiogroup" aria-label="Stato dell’appuntamento">
                {(['Confermato', 'In attesa'] as Stato[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    role="radio"
                    aria-checked={stato === s}
                    onClick={() => setStato(s)}
                    className={cn('rounded px-3 py-1.5 text-sm', stato === s ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground')}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <Button onClick={add} disabled={!canCreate}>
                <CalendarCheck /> Aggiungi in agenda
              </Button>
              {!canCreate && <Badge variant="secondary">Il tuo ruolo non permette di aggiungere appuntamenti</Badge>}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="font-medium">{children}</dd>
    </div>
  );
}

function capFirst(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
