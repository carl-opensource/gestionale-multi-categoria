/**
 * Importazione da Excel / CSV / incolla: funzioni pure (nessuna dipendenza da React o dallo store).
 *
 * Flusso: righe grezze (da foglio Excel o testo incollato) → rilevamento intestazione →
 * abbinamento automatico colonne→campi → conversione valori per tipo di campo con errori
 * per riga → rilevamento doppioni → elenco di record pronti da salvare.
 */
import type { EntityDef, FieldDef, RecordValue } from '@/core/types';

/** Valore di una cella così come arriva da SheetJS (raw) o dal testo incollato. */
export type Cell = string | number | boolean | Date | null | undefined;

export const MAX_IMPORT_ROWS = 5000;

// ───────────────────────────── Testo → tabella ─────────────────────────────

/** Sceglie il separatore guardando le prime righe (fuori dalle virgolette). */
export function detectDelimiter(text: string): '\t' | ';' | ',' {
  const sample = text.split(/\r?\n/).filter((l) => l.trim()).slice(0, 5);
  const count = (ch: string) =>
    sample.reduce((n, line) => {
      let inQ = false;
      let c = 0;
      for (const x of line) {
        if (x === '"') inQ = !inQ;
        else if (!inQ && x === ch) c++;
      }
      return n + c;
    }, 0);
  const tabs = count('\t');
  if (tabs > 0) return '\t';
  return count(';') >= count(',') && count(';') > 0 ? ';' : ',';
}

/**
 * Parser CSV/TSV con virgolette ("a;b", "" come virgolette escape, a capo dentro le virgolette).
 * Rimuove BOM e righe completamente vuote.
 */
export function parseDelimited(text: string, delimiter?: string): string[][] {
  const src = text.replace(/^﻿/, '');
  const d = delimiter ?? detectDelimiter(src);
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQ = false;
  let atStart = true; // all'inizio di un campo (per riconoscere le virgolette di apertura)
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (inQ) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i++;
        } else inQ = false;
      } else field += ch;
      continue;
    }
    if (ch === '"' && atStart) {
      inQ = true;
      atStart = false;
      continue;
    }
    if (ch === d) {
      row.push(field);
      field = '';
      atStart = true;
      continue;
    }
    if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      atStart = true;
      continue;
    }
    field += ch;
    atStart = false;
  }
  if (field !== '' || row.length) {
    row.push(field);
    rows.push(row);
  }
  return cleanRows(rows);
}

/** Toglie righe vuote e colonne vuote in coda; uniforma la lunghezza delle righe. */
export function cleanRows<T extends Cell>(rows: T[][]): T[][] {
  const kept = rows.filter((r) => r.some((c) => !isBlank(c)));
  let width = 0;
  for (const r of kept) {
    for (let i = r.length - 1; i >= 0; i--)
      if (!isBlank(r[i])) {
        width = Math.max(width, i + 1);
        break;
      }
  }
  return kept.map((r) => Array.from({ length: width }, (_, i) => (r[i] ?? '') as T));
}

export function isBlank(c: Cell): boolean {
  return c === null || c === undefined || (typeof c === 'string' && c.trim() === '');
}

export function cellText(c: Cell): string {
  if (c === null || c === undefined) return '';
  if (c instanceof Date) return isNaN(c.getTime()) ? '' : `${c.getFullYear()}-${pad(c.getMonth() + 1)}-${pad(c.getDate())}`;
  return String(c).trim();
}

// ───────────────────────────── Normalizzazione & abbinamento ─────────────────────────────

/** minuscolo, senza accenti, solo lettere/numeri separati da uno spazio. */
export function normalize(s: unknown): string {
  return String(s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Sinonimi comuni (già normalizzati) per chiave di campo. */
export const SYNONYMS: Record<string, string[]> = {
  nome: ['nome', 'ragione sociale', 'cliente', 'nominativo', 'denominazione', 'nome cognome', 'cognome nome', 'nome e cognome', 'cognome e nome', 'contatto', 'intestatario', 'paziente', 'azienda', 'societa', 'name', 'full name'],
  email: ['email', 'e mail', 'mail', 'posta elettronica', 'indirizzo email', 'indirizzo e mail', 'pec', 'email address'],
  telefono: ['telefono', 'tel', 'cellulare', 'cell', 'mobile', 'numero di telefono', 'recapito', 'recapito telefonico', 'telefono cellulare', 'phone', 'whatsapp'],
  citta: ['citta', 'comune', 'localita', 'paese', 'city', 'town'],
  indirizzo: ['indirizzo', 'via', 'sede', 'residenza', 'address', 'indirizzo completo'],
  piva: ['piva', 'p iva', 'partita iva', 'codice fiscale', 'cf', 'c f', 'p iva c f', 'partita iva codice fiscale', 'vat', 'p iva cf', 'cod fisc'],
  note: ['note', 'annotazioni', 'commenti', 'osservazioni', 'descrizione', 'notes'],
  tipo: ['tipo', 'tipologia', 'categoria', 'type'],
  titolo: ['titolo', 'oggetto', 'servizio', 'prestazione', 'trattamento', 'motivo', 'title'],
  data: ['data', 'data e ora', 'giorno', 'data appuntamento', 'quando', 'date'],
  durata: ['durata', 'durata min', 'minuti', 'duration'],
  operatore: ['operatore', 'collaboratore', 'dipendente', 'addetto', 'staff', 'responsabile'],
  stato: ['stato', 'status', 'esito'],
  cliente: ['cliente', 'nominativo', 'ragione sociale', 'paziente', 'intestatario', 'nome cliente', 'customer'],
  prezzo: ['prezzo', 'importo', 'costo', 'tariffa', 'prezzo unitario', 'price'],
  quantita: ['quantita', 'qta', 'q ta', 'qt', 'pezzi', 'giacenza', 'quantity'],
  numero: ['numero', 'n', 'nr', 'num', 'numero documento'],
};

function scoreMatch(header: string, field: FieldDef): number {
  const h = normalize(header);
  if (!h) return 0;
  const key = normalize(field.key.replace(/([a-z])([A-Z])/g, '$1 $2'));
  const label = normalize(field.label);
  const labelParts = field.label.split(/[/|]|\be\b|\bo\b/).map(normalize).filter(Boolean);
  const syn = SYNONYMS[field.key] ?? [];
  if (h === label) return 100;
  if (h === key || h === normalize(field.key)) return 95;
  if (labelParts.includes(h)) return 90;
  if (syn.includes(h)) return 80;
  if (h.replace(/ /g, '') === label.replace(/ /g, '')) return 75;
  // corrispondenza parziale a parole intere (es. "Telefono ufficio" → telefono)
  const words = h.split(' ');
  if (words.includes(key) || words.includes(label)) return 50;
  if (syn.some((s) => s.length > 3 && (h.startsWith(s + ' ') || h.endsWith(' ' + s)))) return 40;
  if (label.length > 3 && (h.startsWith(label) || label.startsWith(h)) && h.length > 3) return 35;
  return 0;
}

/** Abbinamento automatico: per ogni colonna la chiave del campo, oppure null ("Non importare"). */
export function autoMap(headers: string[], fields: FieldDef[]): (string | null)[] {
  const pairs: { col: number; key: string; score: number }[] = [];
  headers.forEach((h, col) => {
    for (const f of fields) {
      const score = scoreMatch(h, f);
      if (score > 0) pairs.push({ col, key: f.key, score });
    }
  });
  pairs.sort((a, b) => b.score - a.score || a.col - b.col);
  const out: (string | null)[] = headers.map(() => null);
  const used = new Set<string>();
  for (const p of pairs) {
    if (out[p.col] !== null || used.has(p.key)) continue;
    out[p.col] = p.key;
    used.add(p.key);
  }
  return out;
}

/** La prima riga è un'intestazione? Sì se nomina almeno un campo, o se è tutta testo "da titolo". */
export function detectHeader(rows: Cell[][], fields: FieldDef[]): boolean {
  if (rows.length === 0) return false;
  const first = rows[0];
  const filled = first.filter((c) => !isBlank(c));
  if (!filled.length) return false;
  if (filled.some((c) => fields.some((f) => scoreMatch(cellText(c), f) >= 75))) return true;
  const looksLikeData = filled.some((c) => {
    if (typeof c === 'number' || typeof c === 'boolean' || c instanceof Date) return true;
    const s = String(c);
    return /@/.test(s) || /^[\d\s.,+€%/:-]+$/.test(s) || s.length > 40;
  });
  return !looksLikeData && rows.length > 1;
}

export function columnLetter(i: number): string {
  let s = '';
  let n = i + 1;
  while (n > 0) {
    const m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

// ───────────────────────────── Conversione valori ─────────────────────────────

const pad = (n: number) => String(n).padStart(2, '0');

/** Numeri all'italiana: "1.234,50", "€ 12,00", "-3,5%", "(100)", anche 1,234.50 e numeri già numerici. */
export function parseItalianNumber(c: Cell): number | null {
  if (typeof c === 'number') return Number.isFinite(c) ? c : null;
  if (typeof c === 'boolean' || c instanceof Date || c === null || c === undefined) return null;
  let s = String(c).trim();
  if (!s) return null;
  let neg = false;
  if (/^\(.*\)$/.test(s)) {
    neg = true;
    s = s.slice(1, -1);
  }
  s = s.replace(/€|eur(o)?|\$|%|[\s  ']/gi, '');
  // unità di misura in coda (es. "60min", "12kg")
  s = s.replace(/[a-z]+\.?$/i, '');
  if (s.startsWith('-')) {
    neg = !neg;
    s = s.slice(1);
  } else if (s.startsWith('+')) s = s.slice(1);
  if (!/^[\d.,]+$/.test(s) || !/\d/.test(s)) return null;
  const lastDot = s.lastIndexOf('.');
  const lastComma = s.lastIndexOf(',');
  if (lastDot >= 0 && lastComma >= 0) {
    // il separatore che compare per ultimo è quello decimale
    if (lastComma > lastDot) s = s.replace(/\./g, '').replace(',', '.');
    else s = s.replace(/,/g, '');
  } else if (lastComma >= 0) {
    // solo virgole: decimale, salvo "1,234,567" (migliaia all'inglese)
    s = /^\d{1,3}(,\d{3}){2,}$/.test(s) ? s.replace(/,/g, '') : s.replace(',', '.');
    if ((s.match(/\./g) ?? []).length > 1) return null;
  } else if (lastDot >= 0) {
    // solo punti: "1.234" / "1.234.567" sono migliaia (uso italiano); "12.5" è decimale
    if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    else if ((s.match(/\./g) ?? []).length > 1) return null;
  }
  const n = Number(s);
  if (!Number.isFinite(n)) return null;
  return neg ? -n : n;
}

/** Numero seriale di Excel (giorni dal 30/12/1899, con frazione per l'ora) → parti data/ora. */
export function excelSerialToParts(serial: number): { y: number; m: number; d: number; hh: number; mm: number } | null {
  if (!Number.isFinite(serial) || serial < 1 || serial > 2958465) return null;
  // arrotondato al minuto; 25569 = giorni tra 30/12/1899 e 01/01/1970
  const dt = new Date(Math.round((serial - 25569) * 1440) * 60000);
  return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate(), hh: dt.getUTCHours(), mm: dt.getUTCMinutes() };
}

function validDate(y: number, m: number, d: number): boolean {
  if (m < 1 || m > 12 || d < 1 || d > 31 || y < 1900 || y > 2200) return false;
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

const MONTHS: Record<string, number> = {
  gen: 1, gennaio: 1, feb: 2, febbraio: 2, mar: 3, marzo: 3, apr: 4, aprile: 4, mag: 5, maggio: 5, giu: 6, giugno: 6,
  lug: 7, luglio: 7, ago: 8, agosto: 8, set: 9, sett: 9, settembre: 9, ott: 10, ottobre: 10, nov: 11, novembre: 11, dic: 12, dicembre: 12,
};

/**
 * Data/ora in formato libero → parti. Accetta: Date, seriale Excel, ISO "2026-03-05[T10:30]",
 * "05/03/2026", "5-3-26", "05.03.2026", "5 marzo 2026", con ora opzionale "10:30" / "10.30".
 */
export function parseDateParts(c: Cell): { y: number; m: number; d: number; hh?: number; mm?: number } | null {
  if (c === null || c === undefined || typeof c === 'boolean') return null;
  if (c instanceof Date) {
    if (isNaN(c.getTime())) return null;
    return { y: c.getFullYear(), m: c.getMonth() + 1, d: c.getDate(), hh: c.getHours(), mm: c.getMinutes() };
  }
  if (typeof c === 'number') {
    const p = excelSerialToParts(c);
    if (!p) return null;
    return c % 1 === 0 ? { y: p.y, m: p.m, d: p.d } : p;
  }
  const s = String(c).trim().toLowerCase();
  if (!s) return null;
  if (/^\d{5}(\.\d+)?$/.test(s)) return parseDateParts(Number(s));
  const time = (rest: string | undefined) => {
    if (!rest) return {};
    const t = /^\s*(?:,|alle|ore|h|t)?\s*(\d{1,2})[:.](\d{2})(?:[:.]\d{2}(?:\.\d+)?)?\s*(z|[+-]\d{2}:?\d{2})?\s*$/.exec(rest);
    if (!t) return null;
    const hh = +t[1];
    const mm = +t[2];
    if (hh > 23 || mm > 59) return null;
    return { hh, mm };
  };
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})(.*)$/.exec(s);
  let y: number, mo: number, d: number, rest: string | undefined;
  if (m) {
    [y, mo, d, rest] = [+m[1], +m[2], +m[3], m[4]];
  } else if ((m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})(?!\d)(.*)$/.exec(s))) {
    [d, mo, y, rest] = [+m[1], +m[2], +m[3], m[4]];
    if (m[3].length === 2) y += y < 70 ? 2000 : 1900;
  } else if ((m = /^(\d{1,2})\s+([a-z]+)\.?\s+(\d{4})(.*)$/.exec(s)) && MONTHS[m[2]]) {
    [d, mo, y, rest] = [+m[1], MONTHS[m[2]], +m[3], m[4]];
  } else return null;
  if (!validDate(y, mo, d)) return null;
  const t = time(rest?.trim() ? rest : undefined);
  if (t === null) return null;
  return { y, m: mo, d, ...t };
}

export function parseTime(c: Cell): string | null {
  if (typeof c === 'number') {
    if (c >= 0 && c < 1) {
      const min = Math.round(c * 1440);
      return `${pad(Math.floor(min / 60) % 24)}:${pad(min % 60)}`;
    }
    if (Number.isInteger(c) && c >= 0 && c <= 23) return `${pad(c)}:00`;
    return null;
  }
  if (c instanceof Date) return `${pad(c.getHours())}:${pad(c.getMinutes())}`;
  const s = cellText(c).toLowerCase();
  const m = /^(\d{1,2})(?:[:.h](\d{2}))?(?:[:.]\d{2})?$/.exec(s);
  if (!m) return null;
  const hh = +m[1];
  const mm = m[2] ? +m[2] : 0;
  if (hh > 23 || mm > 59) return null;
  return `${pad(hh)}:${pad(mm)}`;
}

const TRUE_WORDS = new Set(['si', 's', 'x', '1', 'true', 'vero', 'yes', 'y', 'ok', 'v', 'sì']);
const FALSE_WORDS = new Set(['no', 'n', '0', 'false', 'falso', '-']);

export function parseBoolean(c: Cell): boolean | null {
  if (typeof c === 'boolean') return c;
  if (typeof c === 'number') return c === 1 ? true : c === 0 ? false : null;
  const s = normalize(cellText(c)) || cellText(c);
  if (TRUE_WORDS.has(s)) return true;
  if (FALSE_WORDS.has(s)) return false;
  return null;
}

/** Abbina un valore alle opzioni di un `select` ignorando maiuscole e accenti (poi per inizio parola). */
export function matchOption(c: Cell, options: string[]): string | null {
  const v = normalize(cellText(c));
  if (!v) return null;
  const exact = options.find((o) => normalize(o) === v);
  if (exact) return exact;
  const compact = v.replace(/ /g, '');
  const loose = options.find((o) => normalize(o).replace(/ /g, '') === compact);
  if (loose) return loose;
  const starts = options.filter((o) => normalize(o).startsWith(v) || v.startsWith(normalize(o)));
  return starts.length === 1 ? starts[0] : null;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Indice dei record collegabili: nome normalizzato → id. */
export type RelationIndex = Map<string, string>;

export function buildRelationIndex(records: { id: string; [k: string]: unknown }[], titleField: string): RelationIndex {
  const idx: RelationIndex = new Map();
  for (const r of records) {
    const k = normalize(r[titleField]);
    if (k && !idx.has(k)) idx.set(k, r.id);
  }
  return idx;
}

export type Converted =
  | { ok: true; value: RecordValue; create?: string }
  | { ok: false; message: string };

/**
 * Converte una cella per il tipo di campo.
 * `create` (solo relazioni) = nome del record collegato da creare perché non trovato.
 */
export function convertCell(c: Cell, field: FieldDef, opts: { relation?: RelationIndex; createMissing?: boolean } = {}): Converted {
  if (isBlank(c)) return { ok: true, value: null };
  const text = cellText(c);
  switch (field.type) {
    case 'number':
    case 'money': {
      const n = parseItalianNumber(c);
      if (n === null) return { ok: false, message: `"${text}" non è un numero` };
      return { ok: true, value: field.type === 'money' ? Math.round(n * 100) / 100 : n };
    }
    case 'date': {
      const p = parseDateParts(c);
      if (!p) return { ok: false, message: `"${text}" non è una data valida (usa gg/mm/aaaa)` };
      return { ok: true, value: `${p.y}-${pad(p.m)}-${pad(p.d)}` };
    }
    case 'datetime': {
      const p = parseDateParts(c);
      if (!p) return { ok: false, message: `"${text}" non è una data valida (usa gg/mm/aaaa hh:mm)` };
      return { ok: true, value: `${p.y}-${pad(p.m)}-${pad(p.d)}T${pad(p.hh ?? 0)}:${pad(p.mm ?? 0)}` };
    }
    case 'time': {
      const t = parseTime(c);
      return t ? { ok: true, value: t } : { ok: false, message: `"${text}" non è un orario (usa hh:mm)` };
    }
    case 'boolean': {
      const b = parseBoolean(c);
      return b === null ? { ok: false, message: `"${text}" non è sì/no` } : { ok: true, value: b };
    }
    case 'select': {
      const o = matchOption(c, field.options ?? []);
      return o ? { ok: true, value: o } : { ok: false, message: `"${text}" non è tra i valori ammessi (${(field.options ?? []).join(', ')})` };
    }
    case 'email': {
      const e = text.replace(/^mailto:/i, '').toLowerCase();
      return EMAIL_RE.test(e) ? { ok: true, value: e } : { ok: false, message: `"${text}" non è un'email valida` };
    }
    case 'phone':
      return { ok: true, value: typeof c === 'number' ? String(c) : text };
    case 'relation': {
      const id = opts.relation?.get(normalize(text));
      if (id) return { ok: true, value: id };
      if (opts.createMissing) return { ok: true, value: null, create: text };
      return { ok: false, message: `"${text}" non trovato` };
    }
    default:
      return { ok: true, value: text };
  }
}

// ───────────────────────────── Doppioni ─────────────────────────────

/** Chiavi di confronto per i doppioni: email, telefono (ultime 9 cifre) e nome (+ data se c'è). */
export function duplicateKeys(entity: EntityDef, data: Record<string, RecordValue>): string[] {
  const keys: string[] = [];
  for (const f of entity.fields) {
    const v = data[f.key];
    if (v === null || v === undefined || v === '') continue;
    if (f.type === 'email') keys.push(`e:${String(v).trim().toLowerCase()}`);
    if (f.type === 'phone') {
      const digits = String(v).replace(/\D/g, '');
      if (digits.length >= 6) keys.push(`p:${digits.slice(-9)}`);
    }
  }
  const title = normalize(data[entity.titleField]);
  if (title) {
    const date = entity.dateField ? String(data[entity.dateField] ?? '') : '';
    keys.push(`t:${title}|${date}`);
  }
  return keys;
}

// ───────────────────────────── Costruzione dell'importazione ─────────────────────────────

export interface RowIssue {
  /** numero di riga come lo vede l'utente nel foglio (1 = prima riga del file) */
  row: number;
  field: string;
  message: string;
}

export interface PreparedRow {
  row: number;
  data: Record<string, RecordValue>;
  /** relazioni da creare: chiave campo → nome */
  creates: Record<string, string>;
  duplicate: boolean;
}

export interface ImportPlan {
  ok: PreparedRow[];
  /** errori bloccanti (riga non importata) */
  errors: RowIssue[];
  /** valori non riconosciuti in campi facoltativi: la riga si importa, il campo resta vuoto */
  warnings: RowIssue[];
  /** righe con almeno un errore (non importate) */
  errorRows: number;
  duplicates: number;
  /** nomi dei record collegati da creare, per entità */
  toCreate: Record<string, string[]>;
  /** righe oltre il limite, ignorate */
  truncated: number;
}

export function missingRequired(entity: EntityDef, mapping: (string | null)[]): FieldDef[] {
  return entity.fields.filter((f) => f.required && f.default === undefined && !mapping.includes(f.key));
}

/**
 * Prepara i record dall'elenco di righe dati (senza intestazione).
 * `firstRowNumber` serve solo per numerare le righe nei messaggi.
 */
export function planImport(args: {
  rows: Cell[][];
  firstRowNumber: number;
  mapping: (string | null)[];
  entity: EntityDef;
  relations: Record<string, RelationIndex>;
  existing: Record<string, RecordValue>[];
  createMissing: boolean;
}): ImportPlan {
  const { entity, mapping } = args;
  const truncated = Math.max(0, args.rows.length - MAX_IMPORT_ROWS);
  const rows = args.rows.slice(0, MAX_IMPORT_ROWS);
  const fieldByKey = new Map(entity.fields.map((f) => [f.key, f]));
  const seen = new Set<string>();
  for (const r of args.existing) for (const k of duplicateKeys(entity, r)) seen.add(k);

  const ok: PreparedRow[] = [];
  const errors: RowIssue[] = [];
  const warnings: RowIssue[] = [];
  let errorRows = 0;
  let duplicates = 0;
  const toCreate: Record<string, Map<string, string>> = {};

  rows.forEach((cells, i) => {
    const rowNum = args.firstRowNumber + i;
    if (cells.every(isBlank)) return;
    const data: Record<string, RecordValue> = {};
    const creates: Record<string, string> = {};
    const rowErr: RowIssue[] = [];
    mapping.forEach((key, col) => {
      if (!key) return;
      const f = fieldByKey.get(key);
      if (!f) return;
      const res = convertCell(cells[col], f, { relation: f.relation ? args.relations[f.relation] : undefined, createMissing: args.createMissing });
      if (!res.ok) {
        // campo obbligatorio → errore; facoltativo → avviso e campo lasciato vuoto
        if (f.required) rowErr.push({ row: rowNum, field: f.label, message: res.message });
        else warnings.push({ row: rowNum, field: f.label, message: `${res.message}: lasciato vuoto` });
      }
      else {
        if (res.value !== null && res.value !== '') data[key] = res.value;
        if (res.create) creates[key] = res.create;
      }
    });
    for (const f of entity.fields) {
      if (data[f.key] === undefined && !creates[f.key] && f.default !== undefined) data[f.key] = f.default;
      if (f.required && (data[f.key] === undefined || data[f.key] === '') && !creates[f.key] && !rowErr.some((e) => e.field === f.label))
        rowErr.push({ row: rowNum, field: f.label, message: 'campo obbligatorio vuoto' });
    }
    if (rowErr.length) {
      errors.push(...rowErr);
      errorRows++;
      return;
    }
    const keys = duplicateKeys(entity, data);
    const duplicate = keys.some((k) => seen.has(k));
    if (duplicate) duplicates++;
    else keys.forEach((k) => seen.add(k));
    for (const [key, name] of Object.entries(creates)) {
      const rel = fieldByKey.get(key)?.relation;
      if (!rel) continue;
      const m = (toCreate[rel] ??= new Map());
      const n = normalize(name);
      if (!m.has(n)) m.set(n, name);
    }
    ok.push({ row: rowNum, data, creates, duplicate });
  });

  return {
    ok,
    errors,
    warnings,
    errorRows,
    duplicates,
    toCreate: Object.fromEntries(Object.entries(toCreate).map(([k, m]) => [k, [...m.values()]])),
    truncated,
  };
}

// ───────────────────────────── Modello da scaricare ─────────────────────────────

/** Riga di esempio per il modello Excel (valori già nel formato che l'utente scriverebbe). */
export function templateExampleRow(entity: EntityDef, relationSample?: (entityKey: string) => string | undefined): (string | number)[] {
  const now = new Date();
  const today = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;
  return entity.fields.map((f) => {
    switch (f.type) {
      case 'number':
        return typeof f.default === 'number' ? f.default : 1;
      case 'money':
        return 120.5;
      case 'date':
        return today;
      case 'datetime':
        return `${today} 09:30`;
      case 'time':
        return '09:30';
      case 'boolean':
        return 'Sì';
      case 'select':
        return (typeof f.default === 'string' && f.default) || f.options?.[0] || '';
      case 'email':
        return 'mario.rossi@esempio.it';
      case 'phone':
        return '333 1234567';
      case 'relation':
        return (f.relation && relationSample?.(f.relation)) || 'Mario Rossi';
      case 'textarea':
        return 'Note libere';
      default:
        if (f.key === entity.titleField && (entity.key === 'clienti' || f.key === 'nome')) return 'Mario Rossi';
        if (f.key === 'citta') return 'Milano';
        if (f.key === 'indirizzo') return 'Via Roma 1';
        if (f.key === 'piva') return '01234567890';
        return `Esempio ${f.label.toLowerCase()}`;
    }
  });
}
