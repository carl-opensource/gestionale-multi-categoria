'use client';
/** Impostazioni della pagina di prenotazione: contatti, servizi, orari, promemoria. */
import { Clock, MessageSquareText, Plus, RotateCcw, Scissors, Trash2, X } from 'lucide-react';
import type { BookingDay, BookingService, BookingSettings } from '@/core/tenant/model';
import { WEEKDAYS, normalizePhone, parseRange } from '@/core/booking/link';
import { DEFAULT_REMINDER_TEXT, fillTemplate } from '@/core/booking/reminders';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label, NativeSelect, Textarea } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { cn, uid } from '@/lib/utils';

/** Lunedì per primo, domenica in fondo. */
const ORDER = [1, 2, 3, 4, 5, 6, 0];
const PLACEHOLDERS = ['nome', 'data', 'ora', 'servizio', 'azienda'];

export function SettingsForm({
  value,
  onChange,
  disabled,
  business,
  onResetServices,
}: {
  value: BookingSettings;
  onChange: (v: BookingSettings) => void;
  disabled: boolean;
  business: string;
  onResetServices: () => void;
}) {
  const set = <K extends keyof BookingSettings>(k: K, v: BookingSettings[K]) => onChange({ ...value, [k]: v });
  const setService = (id: string, patch: Partial<BookingService>) => set('services', value.services.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  const setDay = (day: number, patch: Partial<BookingDay>) => {
    const exists = value.hours.some((h) => h.day === day);
    const hours = exists ? value.hours.map((h) => (h.day === day ? { ...h, ...patch } : h)) : [...value.hours, { day, open: false, slots: [], ...patch }];
    set('hours', hours);
  };
  const waPreview = normalizePhone(value.whatsapp);

  return (
    <fieldset disabled={disabled} className="grid gap-6">
      {/* contatti */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Dove ricevi le richieste</CardTitle>
          <CardDescription>Le prenotazioni ti arrivano come messaggio, già scritto dal cliente. Nessun costo e nessun programma da installare.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-1.5">
            <Label htmlFor="bk-wa">Numero WhatsApp</Label>
            <Input id="bk-wa" type="tel" inputMode="tel" value={value.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} placeholder="Es. 333 123 4567" />
            <p className="text-xs text-muted-foreground">{waPreview ? `I clienti scriveranno a +${waPreview}` : 'Se non scrivi il prefisso, usiamo +39 (Italia).'}</p>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="bk-email">Email (facoltativa)</Label>
            <Input id="bk-email" type="email" value={value.email ?? ''} onChange={(e) => set('email', e.target.value)} placeholder="Es. info@tuaattivita.it" />
            <p className="text-xs text-muted-foreground">Per chi preferisce scriverti per email invece che su WhatsApp.</p>
          </div>
          <div className="grid gap-1.5 sm:col-span-2">
            <Label htmlFor="bk-intro">Testo di benvenuto</Label>
            <Textarea id="bk-intro" value={value.intro ?? ''} onChange={(e) => set('intro', e.target.value.slice(0, 280))} rows={2} placeholder="Due righe che il cliente legge in alto nella pagina" />
            <p className="text-right text-xs text-muted-foreground">{(value.intro ?? '').length}/280</p>
          </div>
        </CardContent>
      </Card>

      {/* servizi */}
      <Card>
        <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <Scissors className="h-4 w-4 text-primary" /> Servizi prenotabili
            </CardTitle>
            <CardDescription className="mt-1.5">La durata serve a proporre solo gli orari in cui il servizio ci sta. Il prezzo è facoltativo.</CardDescription>
          </div>
          <Button variant="ghost" size="sm" onClick={onResetServices} type="button">
            <RotateCcw /> Proposta iniziale
          </Button>
        </CardHeader>
        <CardContent className="grid gap-2">
          <div className="hidden grid-cols-[1fr_110px_110px_36px] gap-2 px-1 text-xs text-muted-foreground sm:grid">
            <span>Nome</span>
            <span>Durata (min)</span>
            <span>Prezzo (€)</span>
            <span />
          </div>
          {value.services.map((s) => (
            <div key={s.id} className="grid grid-cols-[1fr_36px] gap-2 rounded-md border p-2 sm:grid-cols-[1fr_110px_110px_36px] sm:border-0 sm:p-0">
              <Input value={s.name} onChange={(e) => setService(s.id, { name: e.target.value })} placeholder="Nome del servizio" aria-label="Nome del servizio" className="col-span-1" />
              <Input
                type="number"
                min={5}
                step={5}
                value={s.duration || ''}
                onChange={(e) => setService(s.id, { duration: Math.max(0, Number(e.target.value)) })}
                aria-label="Durata in minuti"
                className="order-3 sm:order-none"
              />
              <Input
                type="number"
                min={0}
                step={0.5}
                value={s.price ?? ''}
                onChange={(e) => setService(s.id, { price: e.target.value === '' ? undefined : Number(e.target.value) })}
                placeholder="—"
                aria-label="Prezzo in euro"
                className="order-4 sm:order-none"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Elimina ${s.name || 'servizio'}`}
                onClick={() => set('services', value.services.filter((x) => x.id !== s.id))}
                className="order-2 sm:order-none"
              >
                <Trash2 />
              </Button>
            </div>
          ))}
          {value.services.length === 0 && <p className="text-sm text-muted-foreground">Aggiungi almeno un servizio.</p>}
          <div>
            <Button type="button" variant="outline" size="sm" onClick={() => set('services', [...value.services, { id: uid('s'), name: '', duration: 30 }])}>
              <Plus /> Aggiungi servizio
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* orari */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Clock className="h-4 w-4 text-primary" /> Orari prenotabili
          </CardTitle>
          <CardDescription>I clienti vedono i prossimi 14 giorni. Puoi mettere più fasce nello stesso giorno (es. mattina e pomeriggio).</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-1">
          {ORDER.map((d) => {
            const h = value.hours.find((x) => x.day === d) ?? { day: d, open: false, slots: [] };
            return (
              <div key={d} className="grid items-start gap-2 border-b py-2.5 last:border-0 sm:grid-cols-[150px_1fr]">
                <label className="flex h-9 items-center gap-3">
                  <Switch checked={h.open} onCheckedChange={(open) => setDay(d, { open, slots: open && h.slots.length === 0 ? ['09:00-13:00'] : h.slots })} aria-label={`Aperto ${WEEKDAYS[d]}`} />
                  <span className={cn('text-sm', h.open ? 'font-medium' : 'text-muted-foreground')}>{WEEKDAYS[d]}</span>
                </label>
                {h.open ? (
                  <div className="flex flex-wrap items-center gap-2">
                    {h.slots.map((r, i) => {
                      const [a, b] = r.split('-');
                      const bad = !parseRange(r);
                      const upd = (na: string, nb: string) => setDay(d, { slots: h.slots.map((x, j) => (j === i ? `${na}-${nb}` : x)) });
                      return (
                        <div key={i} className={cn('flex items-center gap-1 rounded-md border bg-card px-1.5 py-1', bad && 'border-destructive')}>
                          <input type="time" value={a ?? ''} onChange={(e) => upd(e.target.value, b ?? '')} aria-label="Dalle" className="bg-transparent text-sm tabular-nums outline-none" />
                          <span className="text-muted-foreground">–</span>
                          <input type="time" value={b ?? ''} onChange={(e) => upd(a ?? '', e.target.value)} aria-label="Alle" className="bg-transparent text-sm tabular-nums outline-none" />
                          <button type="button" onClick={() => setDay(d, { slots: h.slots.filter((_, j) => j !== i) })} aria-label="Togli fascia" className="rounded p-0.5 text-muted-foreground hover:bg-accent">
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      );
                    })}
                    <Button type="button" variant="ghost" size="sm" onClick={() => setDay(d, { slots: [...h.slots, h.slots.length ? '15:00-19:00' : '09:00-13:00'] })}>
                      <Plus /> Fascia
                    </Button>
                  </div>
                ) : (
                  <p className="flex h-9 items-center text-sm text-muted-foreground">Chiuso</p>
                )}
              </div>
            );
          })}
          <div className="mt-3 grid max-w-xs gap-1.5">
            <Label htmlFor="bk-step">Proponi un orario ogni</Label>
            <NativeSelect id="bk-step" value={value.step} onChange={(e) => set('step', Number(e.target.value))}>
              <option value={15}>15 minuti</option>
              <option value={30}>30 minuti</option>
              <option value={60}>1 ora</option>
            </NativeSelect>
          </div>
        </CardContent>
      </Card>

      {/* promemoria */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <MessageSquareText className="h-4 w-4 text-primary" /> Testo del promemoria
          </CardTitle>
          <CardDescription>Lo trovi già pronto in Agenda, alla voce «Promemoria da inviare»: un tocco e parte su WhatsApp o SMS.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3">
          <Textarea value={value.reminderText ?? ''} onChange={(e) => set('reminderText', e.target.value)} rows={3} aria-label="Testo del promemoria" />
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            Parole che si riempiono da sole:
            {PLACEHOLDERS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => set('reminderText', `${(value.reminderText ?? '').trimEnd()} {{${p}}}`)}
                className="rounded border bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground hover:bg-accent"
              >
                {`{{${p}}}`}
              </button>
            ))}
          </div>
          <div className="rounded-lg bg-muted/50 p-3 text-sm">
            <p className="mb-1 text-xs font-medium text-muted-foreground">Anteprima</p>
            {fillTemplate(value.reminderText?.trim() || DEFAULT_REMINDER_TEXT, { nome: 'Anna', data: 'domani, martedì 9 dicembre', ora: '10:30', servizio: value.services[0]?.name || 'appuntamento', azienda: business })}
          </div>
        </CardContent>
      </Card>
    </fieldset>
  );
}
