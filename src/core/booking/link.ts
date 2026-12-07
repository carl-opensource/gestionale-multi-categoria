/**
 * Prenotazioni online senza server.
 *
 * Tutti i dati della pagina pubblica (azienda, servizi, orari…) viaggiano nel
 * frammento del link: `/prenota/#d=<base64url di un JSON compatto>`. La richiesta
 * del cliente torna al titolare via WhatsApp/email con un link all'app:
 * `/app/prenotazioni/#r=<base64url>`. Il frammento non arriva mai a un server.
 *
 * Funzioni pure (niente DOM, niente store): testabili con tsx.
 */
import type { BookingDay, BookingService, BookingSettings } from '@/core/tenant/model';

export const BOOKING_LINK_VERSION = 1;

// ───────────────────────────── base64url (UTF-8) ─────────────────────────────

export function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function fromBase64Url(code: string): string {
  const b64 = code.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

// ───────────────────────────── telefono ─────────────────────────────

/**
 * Normalizza un numero in formato internazionale, solo cifre (es. "39333123456").
 * "+", "00" → già internazionale; altrimenti si antepone il prefisso (default 39).
 */
export function normalizePhone(raw: string | undefined | null, defaultCountry = '39'): string {
  if (!raw) return '';
  const s = String(raw).trim();
  const digits = s.replace(/\D/g, '');
  if (!digits) return '';
  if (s.startsWith('+')) return digits;
  if (digits.startsWith('00')) return digits.slice(2);
  // già con prefisso (es. "39 333 1234567"): un cellulare italiano senza prefisso ha 10 cifre
  if (digits.startsWith(defaultCountry) && digits.length >= 11) return digits;
  return defaultCountry + digits;
}

/** Due numeri rappresentano lo stesso telefono? */
export function samePhone(a: string | undefined | null, b: string | undefined | null): boolean {
  const x = normalizePhone(a);
  const y = normalizePhone(b);
  return !!x && x === y;
}

export function waLink(phone: string | undefined, text: string): string {
  const n = normalizePhone(phone);
  return `https://wa.me/${n}?text=${encodeURIComponent(text)}`;
}

/** Link SMS compatibile con Android e iPhone. */
export function smsLink(phone: string | undefined, text: string): string {
  const n = normalizePhone(phone);
  return `sms:${n ? '+' + n : ''}?&body=${encodeURIComponent(text)}`;
}

export function mailLink(email: string, subject: string, body: string): string {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

// ───────────────────────────── orari ─────────────────────────────

const TIME_RE = /^(\d{1,2}):(\d{2})$/;

export function toMinutes(hhmm: string): number | null {
  const m = TIME_RE.exec(hhmm.trim());
  if (!m) return null;
  const h = +m[1];
  const mi = +m[2];
  if (h > 24 || mi > 59) return null;
  return h * 60 + mi;
}

export function fromMinutes(min: number): string {
  return `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
}

/** "09:00-13:00" → [540, 780] (null se non valida) */
export function parseRange(range: string): [number, number] | null {
  const [a, b] = range.split('-');
  if (!a || !b) return null;
  const s = toMinutes(a);
  const e = toMinutes(b);
  return s !== null && e !== null && e > s ? [s, e] : null;
}

/** Data locale → "YYYY-MM-DD" */
export function isoDay(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function dayFromIso(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function hoursFor(hours: BookingDay[], weekday: number): BookingDay | undefined {
  return hours.find((h) => h.day === weekday);
}

export function isOpenDay(hours: BookingDay[], date: Date): boolean {
  const h = hoursFor(hours, date.getDay());
  return !!h && h.open && h.slots.some((r) => parseRange(r));
}

/** Prossimi `count` giorni a partire da `from` (incluso), con flag aperto/chiuso. */
export function nextDays(hours: BookingDay[], from: Date, count = 14): { iso: string; date: Date; open: boolean }[] {
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  return Array.from({ length: count }, (_, i) => {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    return { iso: isoDay(date), date, open: isOpenDay(hours, date) };
  });
}

export interface Slot {
  time: string;
  /** orario già passato (oggi) */
  past: boolean;
}

/**
 * Orari proponibili per un giorno: ogni fascia viene divisa a passi di `step`
 * minuti; un orario vale se il servizio (durata) finisce entro la fascia.
 * Se `day` è oggi, gli orari prima di `now` (+ margine) risultano `past`.
 */
export function generateSlots(hours: BookingDay[], day: Date, step: number, duration: number, now: Date = new Date(), marginMin = 30): Slot[] {
  const h = hoursFor(hours, day.getDay());
  if (!h || !h.open) return [];
  const st = Math.max(5, step || 30);
  const dur = Math.max(1, duration || st);
  const sameDay = isoDay(day) === isoDay(now);
  const beforeToday = isoDay(day) < isoDay(now);
  const nowMin = now.getHours() * 60 + now.getMinutes() + marginMin;
  const seen = new Set<string>();
  const out: Slot[] = [];
  const ranges = h.slots.map(parseRange).filter((r): r is [number, number] => !!r).sort((a, b) => a[0] - b[0]);
  for (const [s, e] of ranges)
    for (let t = s; t + dur <= e; t += st) {
      const time = fromMinutes(t);
      if (seen.has(time)) continue;
      seen.add(time);
      out.push({ time, past: beforeToday || (sameDay && t < nowMin) });
    }
  return out;
}

export const WEEKDAYS = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'];

export function defaultHours(): BookingDay[] {
  return [0, 1, 2, 3, 4, 5, 6].map((day) => ({
    day,
    open: day >= 1 && day <= 6,
    slots: day === 6 ? ['09:00-13:00'] : day === 0 ? [] : ['09:00-13:00', '15:00-19:00'],
  }));
}

// ───────────────────────────── link pubblico (#d=) ─────────────────────────────

/** Dati della pagina pubblica (forma "larga", usata dai componenti). */
export interface PublicBooking {
  name: string;
  /** colore hex con # */
  color: string;
  logo?: string;
  whatsapp: string;
  email?: string;
  intro?: string;
  services: BookingService[];
  hours: BookingDay[];
  step: number;
}

/** Forma compatta serializzata. */
interface CompactBooking {
  v: number;
  n: string;
  c?: string;
  l?: string;
  w?: string;
  e?: string;
  i?: string;
  /** [nome, durata, prezzo?] */
  s: (string | number)[][];
  /** 7 stringhe (dom…sab): "" chiuso, altrimenti "0900-1300 1500-1900" */
  h: string[];
  p?: number;
}

const compactRange = (r: string) => {
  const p = parseRange(r);
  return p ? `${fromMinutes(p[0]).replace(':', '')}-${fromMinutes(p[1]).replace(':', '')}` : '';
};
const expandRange = (r: string) => {
  const m = /^(\d{2})(\d{2})-(\d{2})(\d{2})$/.exec(r);
  return m ? `${m[1]}:${m[2]}-${m[3]}:${m[4]}` : '';
};

/** Il logo entra nel link solo se piccolo, altrimenti il link (e il QR) diventano troppo lunghi. */
export const MAX_LOGO_CHARS = 1200;

export function encodeBooking(b: PublicBooking): string {
  const c: CompactBooking = {
    v: BOOKING_LINK_VERSION,
    n: b.name.trim().slice(0, 80),
    s: b.services
      .filter((s) => s.name.trim())
      .map((s) => (s.price != null && Number.isFinite(s.price) ? [s.name.trim(), Math.round(s.duration), s.price] : [s.name.trim(), Math.round(s.duration)])),
    h: [0, 1, 2, 3, 4, 5, 6].map((d) => {
      const day = hoursFor(b.hours, d);
      return day?.open ? day.slots.map(compactRange).filter(Boolean).join(' ') : '';
    }),
  };
  const color = b.color?.replace('#', '');
  if (color && /^[\da-f]{6}$/i.test(color)) c.c = color.toLowerCase();
  if (b.logo && b.logo.length <= MAX_LOGO_CHARS) c.l = b.logo;
  if (b.whatsapp) c.w = normalizePhone(b.whatsapp);
  if (b.email?.trim()) c.e = b.email.trim();
  if (b.intro?.trim()) c.i = b.intro.trim().slice(0, 280);
  if (b.step && b.step !== 30) c.p = b.step;
  return toBase64Url(JSON.stringify(c));
}

export function decodeBooking(code: string): PublicBooking | null {
  try {
    const c = JSON.parse(fromBase64Url(code.trim())) as CompactBooking;
    if (!c || typeof c !== 'object' || c.v !== 1 || typeof c.n !== 'string' || !Array.isArray(c.s) || !Array.isArray(c.h)) return null;
    const services: BookingService[] = c.s
      .filter((x) => Array.isArray(x) && typeof x[0] === 'string')
      .map((x, i) => ({
        id: `s${i + 1}`,
        name: String(x[0]),
        duration: Math.max(5, Number(x[1]) || 30),
        ...(x[2] != null && Number.isFinite(Number(x[2])) ? { price: Number(x[2]) } : {}),
      }));
    const hours: BookingDay[] = [0, 1, 2, 3, 4, 5, 6].map((day) => {
      const raw = typeof c.h[day] === 'string' ? c.h[day] : '';
      const slots = raw.split(' ').map(expandRange).filter(Boolean);
      return { day, open: slots.length > 0, slots };
    });
    if (!services.length || (!c.w && !c.e)) return null;
    return {
      name: c.n,
      color: c.c && /^[\da-f]{6}$/i.test(c.c) ? `#${c.c}` : '#0f6b5c',
      ...(typeof c.l === 'string' && c.l.startsWith('data:image/') ? { logo: c.l } : {}),
      whatsapp: typeof c.w === 'string' ? c.w.replace(/\D/g, '') : '',
      ...(c.e ? { email: String(c.e) } : {}),
      ...(c.i ? { intro: String(c.i) } : {}),
      services,
      hours,
      step: [5, 10, 15, 20, 30, 45, 60, 90, 120].includes(Number(c.p)) ? Number(c.p) : 30,
    };
  } catch {
    return null;
  }
}

/** Dati pubblici a partire dalle impostazioni del titolare. */
export function publicFromSettings(s: BookingSettings, profile: { name: string; brandColor: string; logo?: string }): PublicBooking {
  return {
    name: profile.name,
    color: profile.brandColor,
    logo: profile.logo,
    whatsapp: s.whatsapp,
    email: s.email,
    intro: s.intro,
    services: s.services,
    hours: s.hours,
    step: s.step,
  };
}

/** basePath = process.env.NEXT_PUBLIC_BASE_PATH ('' in sviluppo) */
export function bookingUrl(origin: string, basePath: string, b: PublicBooking): string {
  return `${origin}${basePath}/prenota/#d=${encodeBooking(b)}`;
}

/** Estrae il valore di un parametro dal frammento ("#d=…&x=…"). */
export function hashParam(hash: string, key: string): string | null {
  const h = hash.replace(/^#/, '');
  for (const part of h.split('&')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i) === key) return part.slice(i + 1);
  }
  return null;
}

// ───────────────────────────── richiesta del cliente (#r=) ─────────────────────────────

export interface BookingRequest {
  service: string;
  /** minuti */
  duration: number;
  price?: number;
  /** "YYYY-MM-DDTHH:MM" locale */
  when: string;
  name: string;
  phone: string;
  note?: string;
  /** nome dell'azienda a cui era rivolta (per controllo) */
  business?: string;
}

interface CompactRequest {
  v: number;
  s: string;
  d: number;
  p?: number;
  t: string;
  n: string;
  f: string;
  o?: string;
  b?: string;
}

const WHEN_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

export function encodeRequest(r: BookingRequest): string {
  const c: CompactRequest = {
    v: BOOKING_LINK_VERSION,
    s: r.service.slice(0, 80),
    d: Math.round(r.duration),
    t: r.when,
    n: r.name.trim().slice(0, 80),
    f: r.phone.trim().slice(0, 30),
  };
  if (r.price != null && Number.isFinite(r.price)) c.p = r.price;
  if (r.note?.trim()) c.o = r.note.trim().slice(0, 300);
  if (r.business) c.b = r.business.slice(0, 80);
  return toBase64Url(JSON.stringify(c));
}

export function decodeRequest(code: string): BookingRequest | null {
  try {
    const c = JSON.parse(fromBase64Url(code.trim())) as CompactRequest;
    if (!c || c.v !== 1 || typeof c.s !== 'string' || typeof c.t !== 'string' || !WHEN_RE.test(c.t) || typeof c.n !== 'string' || !c.n.trim()) return null;
    return {
      service: c.s,
      duration: Math.max(5, Number(c.d) || 30),
      ...(c.p != null && Number.isFinite(Number(c.p)) ? { price: Number(c.p) } : {}),
      when: c.t,
      name: c.n,
      phone: typeof c.f === 'string' ? c.f : '',
      ...(c.o ? { note: String(c.o) } : {}),
      ...(c.b ? { business: String(c.b) } : {}),
    };
  } catch {
    return null;
  }
}

/**
 * Accetta quello che il titolare incolla: il link intero, il messaggio WhatsApp
 * completo che contiene il link, oppure solo il codice.
 */
export function parseRequestInput(input: string): BookingRequest | null {
  const s = input.trim();
  if (!s) return null;
  const m = /[#&?]r=([A-Za-z0-9_-]+)/.exec(s);
  if (m) return decodeRequest(m[1]);
  const bare = /^[A-Za-z0-9_-]{16,}$/.exec(s);
  return bare ? decodeRequest(bare[0]) : null;
}

export function requestUrl(origin: string, basePath: string, r: BookingRequest): string {
  return `${origin}${basePath}/app/prenotazioni/#r=${encodeRequest(r)}`;
}

// ───────────────────────────── testi ─────────────────────────────

export function formatDayLong(iso: string): string {
  return dayFromIso(iso.slice(0, 10)).toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' });
}

export function formatPrice(p: number): string {
  return new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: p % 1 ? 2 : 0 }).format(p);
}

export function formatDuration(min: number): string {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

/** Messaggio leggibile che il cliente invia al titolare. */
export function requestMessage(r: BookingRequest, business: string, importLink: string): string {
  const lines = [
    `Ciao ${business}, vorrei prenotare:`,
    '',
    `• Servizio: ${r.service} (${formatDuration(r.duration)})`,
    `• Giorno: ${formatDayLong(r.when)}`,
    `• Ora: ${r.when.slice(11, 16)}`,
    `• Nome: ${r.name}`,
    `• Telefono: ${r.phone}`,
  ];
  if (r.note) lines.push(`• Note: ${r.note}`);
  lines.push('', 'Attendo la vostra conferma, grazie!', '', `(Per il gestionale: ${importLink})`);
  return lines.join('\n');
}

/** Testo leggibile su sfondo colorato: bianco o quasi nero. */
export function readableOn(hex: string): string {
  const m = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(hex);
  if (!m) return '#ffffff';
  const [r, g, b] = [m[1], m[2], m[3]].map((x) => {
    const c = parseInt(x, 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 0.45 ? '#111111' : '#ffffff';
}
