/**
 * Impostazioni iniziali della pagina di prenotazione, ricavate dal settore:
 * 1) un'entità con campo "durata" (es. Servizi, Trattamenti) → righe del tenant o, se vuote, dati demo;
 * 2) altrimenti 3 servizi generici per famiglia di settore.
 */
import type { BusinessRecord, EntityDef, SectorConfig } from '@/core/types';
import type { BookingDay, BookingService, BookingSettings } from '@/core/tenant/model';
import { defaultHours, normalizePhone } from './link';
import { DEFAULT_REMINDER_TEXT } from './reminders';

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : typeof v === 'string' && v.trim() && Number.isFinite(+v) ? +v : undefined);

function fromRows(rows: BusinessRecord[], ent: EntityDef): BookingService[] {
  const priceKey = ent.fields.find((f) => f.type === 'money' || f.key === 'prezzo')?.key;
  return rows
    .map((r, i) => {
      const name = String(r[ent.titleField] ?? r.nome ?? '').trim();
      const duration = num(r.durata);
      const price = priceKey ? num(r[priceKey]) : undefined;
      return name && duration ? { id: `s${i + 1}`, name, duration, ...(price !== undefined ? { price } : {}) } : null;
    })
    .filter((s): s is BookingService => !!s);
}

export function defaultServices(opts: { entities: Record<string, EntityDef>; records: Record<string, BusinessRecord[]>; sector: SectorConfig }): BookingService[] {
  const { entities, records, sector } = opts;
  const candidates = Object.values(entities).filter((e) => e.key !== 'appuntamenti' && e.fields.some((f) => f.key === 'durata' && f.type === 'number' && (!f.unit || f.unit === 'min')));
  let seed: Record<string, BusinessRecord[]> | null = null;
  for (const ent of candidates) {
    let list = fromRows(records[ent.key] ?? [], ent);
    if (!list.length) {
      try {
        seed ??= sector.seed();
        list = fromRows(seed[ent.key] ?? [], ent);
      } catch {
        /* seed non disponibile */
      }
    }
    if (list.length) return list.slice(0, 8);
  }
  return SECTOR_SERVICES[sector.id] ?? FAMILY_SERVICES[sector.family] ?? FAMILY_SERVICES.professioni;
}

const svc = (...list: [string, number][]): BookingService[] => list.map(([name, duration], i) => ({ id: `s${i + 1}`, name, duration }));

/** Settori dell'ospitalità che non prenotano tavoli. */
const SECTOR_SERVICES: Record<string, BookingService[]> = {
  'hotel-bb': svc(['Visita della struttura', 30], ['Check-in anticipato', 15], ['Richiesta di disponibilità', 15]),
  agriturismi: svc(['Pranzo in agriturismo', 120], ['Visita della fattoria', 60], ['Degustazione prodotti', 45]),
  'stabilimenti-balneari': svc(['Ombrellone mattina', 240], ['Ombrellone pomeriggio', 240], ['Ombrellone giornata intera', 480]),
  'bar-caffetterie': svc(['Tavolo per colazione', 45], ['Aperitivo', 90], ['Ritiro ordine', 15]),
};

/** Orari tipici: chi fa pranzi e cene lavora anche la sera e la domenica. */
function hoursFor(sector: SectorConfig): BookingDay[] {
  if (['ristorazione', 'catering', 'agriturismi'].includes(sector.id))
    return [0, 1, 2, 3, 4, 5, 6].map((day) => ({ day, open: day !== 1, slots: day === 1 ? [] : ['12:00-15:00', '19:00-23:00'] }));
  if (sector.id === 'bar-caffetterie')
    return [0, 1, 2, 3, 4, 5, 6].map((day) => ({ day, open: true, slots: ['07:00-12:00', '17:00-21:00'] }));
  if (sector.id === 'stabilimenti-balneari')
    return [0, 1, 2, 3, 4, 5, 6].map((day) => ({ day, open: true, slots: ['08:00-20:00'] }));
  return defaultHours();
}

/** Servizi generici per famiglia di settore, quando il settore non ha un listino con durate. */
const FAMILY_SERVICES: Record<SectorConfig['family'], BookingService[]> = {
  ospitalita: svc(['Tavolo a pranzo', 90], ['Tavolo a cena', 120], ['Visita o degustazione', 60]),
  'benessere-salute': svc(['Prima visita', 45], ['Visita di controllo', 30], ['Consulenza', 30]),
  commercio: svc(['Consulenza in negozio', 30], ['Ritiro ordine', 15], ['Appuntamento', 30]),
  professioni: svc(['Primo colloquio', 60], ['Consulenza', 45], ['Appuntamento', 30]),
  tecnici: svc(['Preventivo', 30], ['Intervento', 60], ['Sopralluogo', 60]),
  'logistica-agricoltura': svc(['Appuntamento', 30], ['Ritiro', 15], ['Sopralluogo', 60]),
  'creativi-eventi': svc(['Primo incontro', 60], ['Consulenza', 45], ['Appuntamento', 30]),
};

export function defaultBooking(opts: { entities: Record<string, EntityDef>; records: Record<string, BusinessRecord[]>; sector: SectorConfig; phone?: string; email?: string }): BookingSettings {
  return {
    enabled: false,
    whatsapp: normalizePhone(opts.phone),
    email: opts.email ?? '',
    intro: 'Scegli il servizio, il giorno e l’orario che preferisci. Ti rispondiamo per confermare.',
    services: defaultServices(opts),
    hours: hoursFor(opts.sector),
    step: 30,
    reminderText: DEFAULT_REMINDER_TEXT,
  };
}
