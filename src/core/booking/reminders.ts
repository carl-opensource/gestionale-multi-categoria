/**
 * Promemoria appuntamenti via WhatsApp/SMS (inviati a mano dal titolare,
 * con il testo già pronto). Funzioni pure.
 */
import type { BusinessRecord } from '@/core/types';
import { isoDay, smsLink, waLink } from './link';

export const DEFAULT_REMINDER_TEXT =
  'Ciao {{nome}}, ti ricordiamo il tuo appuntamento da {{azienda}} {{data}} alle {{ora}} ({{servizio}}). Se non riesci a venire, rispondi a questo messaggio. A presto!';

/** Campo del record appuntamento in cui si salva quando è stato inviato il promemoria. */
export const REMINDER_FIELD = 'promemoria';

export function fillTemplate(tpl: string, vars: Record<string, string>): string {
  return tpl.replace(/\{\{\s*(\w+)\s*\}\}/g, (all, k: string) => (k in vars ? vars[k] : all));
}

/** "Taglio donna — Moretti" → "Taglio donna" (il nome del cliente è già nel saluto). */
export function serviceFromTitle(title: string): string {
  return title.split(/\s+[—–-]\s+/)[0].trim() || title;
}

function parseLocal(v: unknown): Date | null {
  if (typeof v !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(v);
  return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) : null;
}

/** "oggi" / "domani" / "lunedì 8 dicembre" */
export function relativeDay(d: Date, now: Date): string {
  const today = isoDay(now);
  const tomorrow = isoDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));
  const day = isoDay(d);
  if (day === today) return 'oggi';
  if (day === tomorrow) return `domani, ${d.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })}`;
  return d.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' });
}

export interface ReminderItem {
  record: BusinessRecord;
  client?: BusinessRecord;
  date: Date;
  /** true se è domani, false se è oggi */
  tomorrow: boolean;
  name: string;
  phone: string;
  service: string;
  text: string;
  /** ISO del momento di invio, se già segnato */
  sentAt?: string;
}

/**
 * Appuntamenti da ricordare: quelli di oggi non ancora iniziati e quelli di domani,
 * esclusi gli annullati. Ordinati per data.
 */
export function reminderCandidates(opts: {
  appointments: BusinessRecord[];
  clients: BusinessRecord[];
  template?: string;
  business: string;
  now?: Date;
}): ReminderItem[] {
  const now = opts.now ?? new Date();
  const tpl = opts.template?.trim() || DEFAULT_REMINDER_TEXT;
  const today = isoDay(now);
  const tomorrow = isoDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));
  const byId = new Map(opts.clients.map((c) => [c.id, c]));
  const out: ReminderItem[] = [];
  for (const r of opts.appointments) {
    if (String(r.stato ?? '') === 'Annullato') continue;
    const d = parseLocal(r.data);
    if (!d) continue;
    const day = isoDay(d);
    if (!(day === tomorrow || (day === today && d.getTime() >= now.getTime()))) continue;
    const client = typeof r.cliente === 'string' ? byId.get(r.cliente) : undefined;
    const name = String(client?.nome ?? '').trim();
    const first = name.split(/\s+/)[0] ?? '';
    const service = serviceFromTitle(String(r.titolo ?? 'appuntamento'));
    const text = fillTemplate(tpl, {
      nome: first || name,
      data: relativeDay(d, now),
      ora: d.toTimeString().slice(0, 5),
      azienda: opts.business,
      servizio: service,
    });
    out.push({
      record: r,
      client,
      date: d,
      tomorrow: day === tomorrow,
      name,
      phone: String(client?.telefono ?? '').trim(),
      service,
      text,
      sentAt: typeof r[REMINDER_FIELD] === 'string' ? (r[REMINDER_FIELD] as string) : undefined,
    });
  }
  return out.sort((a, b) => a.date.getTime() - b.date.getTime());
}

export function reminderWhatsApp(item: ReminderItem): string {
  return waLink(item.phone, item.text);
}

export function reminderSms(item: ReminderItem): string {
  return smsLink(item.phone, item.text);
}
