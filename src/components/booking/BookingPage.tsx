'use client';
/**
 * Pagina pubblica di prenotazione (per i clienti dell'azienda).
 * Legge i dati dal link (#d=…), propone servizi/giorni/orari e prepara la
 * richiesta da inviare su WhatsApp o per email. Nessun server coinvolto.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, CalendarDays, Check, Clock, Mail, MessageCircle, RotateCcw, Sparkles } from 'lucide-react';
import {
  type BookingRequest,
  type PublicBooking,
  decodeBooking,
  formatDayLong,
  formatDuration,
  formatPrice,
  generateSlots,
  hashParam,
  mailLink,
  nextDays,
  readableOn,
  requestMessage,
  requestUrl,
  waLink,
} from '@/core/booking/link';
import { cn } from '@/lib/utils';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

type LoadState = { kind: 'loading' } | { kind: 'invalid' } | { kind: 'ok'; data: PublicBooking };

export function BookingPage() {
  const [state, setState] = useState<LoadState>({ kind: 'loading' });

  useEffect(() => {
    const read = () => {
      const code = hashParam(window.location.hash, 'd');
      const data = code ? decodeBooking(code) : null;
      setState(data ? { kind: 'ok', data } : { kind: 'invalid' });
    };
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);

  if (state.kind === 'loading')
    return (
      <main className="flex min-h-screen items-center justify-center bg-stone-50 text-sm text-stone-500" role="status">
        Un momento…
      </main>
    );
  if (state.kind === 'invalid') return <InvalidLink />;
  return <Booking data={state.data} />;
}

function InvalidLink() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-50 px-6">
      <div className="max-w-sm text-center">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-stone-200">
          <CalendarDays className="h-6 w-6 text-stone-500" />
        </div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-stone-900">Questo link di prenotazione non funziona</h1>
        <p className="mt-3 text-sm leading-relaxed text-stone-600">
          Forse è stato copiato solo in parte. Chiedi all’attività di mandarti di nuovo il link completo, oppure inquadra di nuovo il codice QR.
        </p>
      </div>
    </main>
  );
}

function Booking({ data }: { data: PublicBooking }) {
  const brand = data.color;
  const onBrand = readableOn(brand);
  const [now, setNow] = useState(() => new Date());
  const [serviceId, setServiceId] = useState<string | null>(data.services.length === 1 ? data.services[0].id : null);
  const [dayIso, setDayIso] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [touched, setTouched] = useState(false);
  const [sent, setSent] = useState<'wa' | 'mail' | null>(null);
  const dayRef = useRef<HTMLElement>(null);
  const timeRef = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLElement>(null);

  // aggiorna "adesso" ogni minuto: gli orari di oggi già passati si disattivano
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    document.title = `Prenota da ${data.name}`;
  }, [data.name]);

  const service = data.services.find((s) => s.id === serviceId) ?? null;
  const days = useMemo(() => nextDays(data.hours, now, 14), [data.hours, now]);
  const slotsByDay = useMemo(() => {
    const m = new Map<string, ReturnType<typeof generateSlots>>();
    if (service) for (const d of days) m.set(d.iso, d.open ? generateSlots(data.hours, d.date, data.step, service.duration, now) : []);
    return m;
  }, [days, service, data.hours, data.step, now]);
  const slots = dayIso ? slotsByDay.get(dayIso) ?? [] : [];

  // se cambia il servizio, l'orario scelto potrebbe non valere più
  useEffect(() => {
    if (time && !slots.some((s) => s.time === time && !s.past)) setTime(null);
  }, [slots, time]);

  const scrollTo = (ref: React.RefObject<HTMLElement>) => setTimeout(() => ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);

  const nameOk = name.trim().length >= 2;
  const phoneOk = phone.replace(/\D/g, '').length >= 6;
  const ready = !!service && !!dayIso && !!time && nameOk && phoneOk;

  const request: BookingRequest | null =
    service && dayIso && time
      ? {
          service: service.name,
          duration: service.duration,
          ...(service.price != null ? { price: service.price } : {}),
          when: `${dayIso}T${time}`,
          name: name.trim(),
          phone: phone.trim(),
          ...(note.trim() ? { note: note.trim() } : {}),
          business: data.name,
        }
      : null;

  const message = () => {
    if (!request) return '';
    const link = requestUrl(window.location.origin, BASE, request);
    return requestMessage(request, data.name, link);
  };

  const send = (via: 'wa' | 'mail') => {
    setTouched(true);
    if (!ready || !request) {
      scrollTo(formRef);
      return;
    }
    const text = message();
    const href = via === 'wa' ? waLink(data.whatsapp, text) : mailLink(data.email ?? '', `Richiesta di prenotazione — ${request.name}`, text);
    if (via === 'wa') window.open(href, '_blank', 'noopener');
    else window.location.href = href;
    setSent(via);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const reset = () => {
    setSent(null);
    setDayIso(null);
    setTime(null);
    setNote('');
    if (data.services.length > 1) setServiceId(null);
  };

  const styleVars = { '--b': brand, '--bt': onBrand } as React.CSSProperties;

  return (
    <main className="min-h-screen bg-stone-50 pb-36 text-stone-900" style={styleVars}>
      {/* intestazione */}
      <header className="relative overflow-hidden" style={{ background: brand, color: onBrand }}>
        <div className="absolute inset-0 opacity-20" style={{ background: 'radial-gradient(120% 80% at 100% 0%, rgba(255,255,255,.7), transparent 60%)' }} aria-hidden />
        <div className="relative mx-auto max-w-lg px-5 pb-10 pt-8">
          <div className="flex items-center gap-3">
            {data.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={data.logo} alt="" className="h-12 w-12 rounded-xl bg-white object-contain p-1 shadow-sm" />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 font-display text-xl font-semibold ring-1 ring-white/30" aria-hidden>
                {data.name.trim().charAt(0).toUpperCase()}
              </div>
            )}
            <p className="text-xs font-medium uppercase tracking-[0.14em] opacity-80">Prenotazione online</p>
          </div>
          <h1 className="mt-5 font-display text-3xl font-semibold leading-tight tracking-tight">{data.name}</h1>
          {data.intro && <p className="mt-2 max-w-md text-[15px] leading-relaxed opacity-90">{data.intro}</p>}
        </div>
      </header>

      <div className="relative mx-auto -mt-5 max-w-lg px-4">
        {sent ? (
          <SentPanel data={data} request={request!} via={sent} onResend={() => send(sent)} onBack={() => setSent(null)} onNew={reset} />
        ) : (
          <div className="grid gap-4">
            {/* 1. servizio */}
            <Step n={1} title="Che cosa desideri?" done={!!service}>
              <ul className="grid gap-2">
                {data.services.map((s) => {
                  const active = s.id === serviceId;
                  return (
                    <li key={s.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setServiceId(s.id);
                          if (!dayIso) scrollTo(dayRef);
                        }}
                        aria-pressed={active}
                        className={cn(
                          'flex w-full items-center justify-between gap-3 rounded-xl border bg-white px-4 py-3.5 text-left transition',
                          active ? 'border-[color:var(--b)] ring-1 ring-[color:var(--b)]' : 'border-stone-200 hover:border-stone-300',
                        )}
                      >
                        <span>
                          <span className="block font-medium">{s.name}</span>
                          <span className="mt-0.5 flex items-center gap-1 text-xs text-stone-500">
                            <Clock className="h-3 w-3" /> {formatDuration(s.duration)}
                          </span>
                        </span>
                        <span className="flex items-center gap-3">
                          {s.price != null && <span className="text-sm font-medium tabular-nums text-stone-700">{formatPrice(s.price)}</span>}
                          <span
                            className={cn('flex h-5 w-5 items-center justify-center rounded-full border', active ? 'border-transparent' : 'border-stone-300')}
                            style={active ? { background: brand, color: onBrand } : undefined}
                            aria-hidden
                          >
                            {active && <Check className="h-3 w-3" strokeWidth={3} />}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </Step>

            {/* 2. giorno */}
            <Step n={2} title="Quale giorno?" done={!!dayIso} disabled={!service} sectionRef={dayRef}>
              {!service ? (
                <p className="text-sm text-stone-500">Scegli prima il servizio.</p>
              ) : (
                <div className="-mx-4 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
                  <ul className="flex gap-2">
                    {days.map((d) => {
                      const free = (slotsByDay.get(d.iso) ?? []).some((s) => !s.past);
                      const enabled = d.open && free;
                      const active = d.iso === dayIso;
                      return (
                        <li key={d.iso}>
                          <button
                            type="button"
                            disabled={!enabled}
                            onClick={() => {
                              setDayIso(d.iso);
                              setTime(null);
                              scrollTo(timeRef);
                            }}
                            aria-pressed={active}
                            aria-label={`${formatDayLong(d.iso)}${enabled ? '' : ' — non disponibile'}`}
                            className={cn(
                              'flex w-16 flex-col items-center rounded-xl border px-1 py-2.5 transition',
                              active ? 'border-transparent shadow-sm' : 'border-stone-200 bg-white',
                              !enabled && 'cursor-not-allowed border-dashed bg-stone-100/60 text-stone-400',
                              enabled && !active && 'hover:border-stone-300',
                            )}
                            style={active ? { background: brand, color: onBrand } : undefined}
                          >
                            <span className="text-[11px] font-medium uppercase tracking-wide opacity-80">{d.date.toLocaleDateString('it-IT', { weekday: 'short' }).replace('.', '')}</span>
                            <span className="font-display text-xl font-semibold leading-tight tabular-nums">{d.date.getDate()}</span>
                            <span className="text-[11px] opacity-70">{d.date.toLocaleDateString('it-IT', { month: 'short' }).replace('.', '')}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
              {service && days.every((d) => !d.open) && <p className="mt-2 text-sm text-stone-500">Al momento non ci sono giorni disponibili. Contatta direttamente l’attività.</p>}
            </Step>

            {/* 3. orario */}
            <Step n={3} title="A che ora?" done={!!time} disabled={!dayIso} sectionRef={timeRef}>
              {!dayIso ? (
                <p className="text-sm text-stone-500">Scegli prima il giorno.</p>
              ) : (
                <>
                  <p className="mb-3 text-sm text-stone-600 first-letter:uppercase">{formatDayLong(dayIso)}</p>
                  <ul className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                    {slots.map((s) => {
                      const active = s.time === time;
                      return (
                        <li key={s.time}>
                          <button
                            type="button"
                            disabled={s.past}
                            onClick={() => {
                              setTime(s.time);
                              scrollTo(formRef);
                            }}
                            aria-pressed={active}
                            className={cn(
                              'w-full rounded-lg border py-2.5 text-sm font-medium tabular-nums transition',
                              active ? 'border-transparent shadow-sm' : 'border-stone-200 bg-white hover:border-stone-300',
                              s.past && 'cursor-not-allowed bg-stone-100/60 text-stone-300 line-through',
                            )}
                            style={active ? { background: brand, color: onBrand } : undefined}
                          >
                            {s.time}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                  <p className="mt-3 text-xs text-stone-500">Gli orari sono indicativi: l’attività ti conferma la disponibilità.</p>
                </>
              )}
            </Step>

            {/* 4. dati */}
            <Step n={4} title="I tuoi dati" done={nameOk && phoneOk} disabled={!time} sectionRef={formRef}>
              <div className="grid gap-3">
                <Field label="Nome e cognome" error={touched && !nameOk ? 'Scrivi il tuo nome' : undefined}>
                  <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={inputCls} placeholder="Es. Anna Rossi" />
                </Field>
                <Field label="Telefono" error={touched && !phoneOk ? 'Scrivi un numero di telefono valido' : undefined}>
                  <input value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" inputMode="tel" autoComplete="tel" className={inputCls} placeholder="Es. 333 123 4567" />
                </Field>
                <Field label="Note (facoltative)">
                  <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={300} className={cn(inputCls, 'resize-none')} placeholder="Qualcosa che dobbiamo sapere?" />
                </Field>
              </div>
            </Step>

            <p className="px-2 text-center text-xs leading-relaxed text-stone-500">
              Inviando la richiesta, i dati che hai scritto vengono mandati solo a {data.name}, tramite WhatsApp o email, per gestire la prenotazione.
            </p>
          </div>
        )}
      </div>

      {/* barra di invio */}
      {!sent && (
        <div className="fixed inset-x-0 bottom-0 z-10 border-t border-stone-200 bg-white/95 backdrop-blur">
          <div className="mx-auto max-w-lg px-4 pb-[max(env(safe-area-inset-bottom),12px)] pt-3">
            {request ? (
              <p className="mb-2 truncate text-center text-xs text-stone-600">
                <span className="font-medium text-stone-900">{request.service}</span> · {capFirst(formatDayLong(request.when))} · {time}
              </p>
            ) : (
              <p className="mb-2 text-center text-xs text-stone-500">Scegli servizio, giorno e orario</p>
            )}
            <div className="flex gap-2">
              {data.whatsapp && (
                <button
                  type="button"
                  onClick={() => send('wa')}
                  disabled={!request}
                  className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl font-semibold shadow-sm transition active:scale-[.98] disabled:opacity-40"
                  style={{ background: brand, color: onBrand }}
                >
                  <MessageCircle className="h-5 w-5" /> Invia richiesta su WhatsApp
                </button>
              )}
              {data.email && (
                <button
                  type="button"
                  onClick={() => send('mail')}
                  disabled={!request}
                  aria-label="Invia per email"
                  className={cn(
                    'flex h-12 items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white font-medium text-stone-800 transition active:scale-[.98] disabled:opacity-40',
                    data.whatsapp ? 'w-14 shrink-0' : 'flex-1',
                  )}
                >
                  <Mail className="h-5 w-5" />
                  {!data.whatsapp && 'Invia per email'}
                </button>
              )}
            </div>
            <p className="mt-2 text-center text-[11px] text-stone-500">La prenotazione è confermata quando {data.name} ti risponde.</p>
          </div>
        </div>
      )}
    </main>
  );
}

const inputCls =
  'w-full rounded-xl border border-stone-200 bg-white px-3.5 py-3 text-[16px] outline-none transition placeholder:text-stone-400 focus:border-[color:var(--b)] focus:ring-1 focus:ring-[color:var(--b)]';

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-1.5">
      <span className="text-sm font-medium text-stone-700">{label}</span>
      {children}
      {error && <span className="text-xs font-medium text-red-600">{error}</span>}
    </label>
  );
}

function Step({
  n,
  title,
  done,
  disabled,
  children,
  sectionRef,
}: {
  n: number;
  title: string;
  done?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
  sectionRef?: React.RefObject<HTMLElement>;
}) {
  return (
    <section ref={sectionRef} className={cn('scroll-mt-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-stone-200/80 transition sm:p-5', disabled && 'opacity-60')} aria-labelledby={`step-${n}`}>
      <h2 id={`step-${n}`} className="mb-3 flex items-center gap-2.5 font-display text-lg font-semibold tracking-tight">
        <span
          className={cn('flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold', !done && 'bg-stone-100 text-stone-500')}
          style={done ? { background: 'var(--b)', color: 'var(--bt)' } : undefined}
          aria-hidden
        >
          {done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : n}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function SentPanel({
  data,
  request,
  via,
  onResend,
  onBack,
  onNew,
}: {
  data: PublicBooking;
  request: BookingRequest;
  via: 'wa' | 'mail';
  onResend: () => void;
  onBack: () => void;
  onNew: () => void;
}) {
  return (
    <div className="rounded-2xl bg-white p-6 text-center shadow-sm ring-1 ring-stone-200/80">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full" style={{ background: data.color, color: readableOn(data.color) }}>
        <Sparkles className="h-6 w-6" />
      </div>
      <h2 className="mt-4 font-display text-2xl font-semibold tracking-tight">Ci siamo quasi</h2>
      <p className="mt-2 text-sm leading-relaxed text-stone-600">
        {via === 'wa'
          ? 'Abbiamo aperto WhatsApp con il messaggio già scritto: premi invia per mandarlo.'
          : 'Abbiamo aperto la tua email con il messaggio già scritto: premi invia per mandarlo.'}
      </p>
      <div className="mt-5 rounded-xl bg-stone-50 p-4 text-left text-sm ring-1 ring-stone-200/70">
        <p className="font-medium">{request.service}</p>
        <p className="mt-1 text-stone-600 first-letter:uppercase">
          {formatDayLong(request.when)} alle {request.when.slice(11, 16)}
        </p>
        <p className="mt-1 text-stone-600">
          {request.name} · {request.phone}
        </p>
      </div>
      <p className="mt-5 rounded-xl px-4 py-3 text-sm font-medium" style={{ background: `${data.color}14`, color: '#1c1917' }}>
        La prenotazione è confermata quando {data.name} ti risponde.
      </p>
      <div className="mt-5 grid gap-2">
        <button type="button" onClick={onResend} className="flex h-11 items-center justify-center gap-2 rounded-xl border border-stone-300 font-medium text-stone-800">
          {via === 'wa' ? <MessageCircle className="h-4 w-4" /> : <Mail className="h-4 w-4" />}
          {via === 'wa' ? 'WhatsApp non si è aperto? Riprova' : 'L’email non si è aperta? Riprova'}
        </button>
        <div className="flex gap-2">
          <button type="button" onClick={onBack} className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl text-sm text-stone-600 hover:bg-stone-100">
            <ArrowLeft className="h-4 w-4" /> Modifica
          </button>
          <button type="button" onClick={onNew} className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl text-sm text-stone-600 hover:bg-stone-100">
            <RotateCcw className="h-4 w-4" /> Nuova richiesta
          </button>
        </div>
      </div>
    </div>
  );
}

function capFirst(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
