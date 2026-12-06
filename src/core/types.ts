/**
 * Tipi centrali del Gestionale Multi-Categoria.
 *
 * Tutta la logica di settore è DICHIARATIVA: una SectorConfig descrive entità,
 * moduli, dashboard, documenti, automazioni e dati demo. Il runtime (ModuleRegistry,
 * dashboard engine, automation engine) interpreta queste strutture.
 * Le strutture sono serializzabili in JSON (tranne `seed`, che è una funzione
 * per poter generare date relative a "oggi").
 */
import type { IconName } from '@/lib/icons';

// ───────────────────────────── Campi & entità ─────────────────────────────

export type FieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'money'
  | 'date'
  | 'datetime'
  | 'time'
  | 'select'
  | 'boolean'
  | 'relation'
  | 'email'
  | 'phone';

export interface FieldDef {
  /** chiave tecnica (camelCase, senza spazi) */
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  /** valori ammessi per `select` */
  options?: string[];
  /** chiave dell'entità collegata per `relation` (es. 'clienti') */
  relation?: string;
  /** mostra la colonna nella tabella elenco */
  showInList?: boolean;
  placeholder?: string;
  default?: string | number | boolean;
  /** suffisso visualizzato (es. 'kg', 'min', '%') */
  unit?: string;
}

export interface EntityDef {
  /** slug univoco usato anche come URL: /app/<key>. kebab-case, minuscolo. */
  key: string;
  label: string;
  labelPlural: string;
  icon: IconName;
  description?: string;
  fields: FieldDef[];
  /** campo usato come titolo del record */
  titleField: string;
  /** campo `select` usato per badge di stato */
  statusField?: string;
  /** campo data/datetime usato da agenda e ordinamento */
  dateField?: string;
}

/** Entità trasversali presenti in TUTTI i settori. */
export type CoreEntityKey = 'clienti' | 'appuntamenti' | 'documenti';

export interface CoreEntityOverride {
  label?: string;
  labelPlural?: string;
  /** campi aggiuntivi specifici del settore */
  extraFields?: FieldDef[];
}

// ───────────────────────────── Menu / moduli ─────────────────────────────

/**
 * Voce di menu: `id` è l'id di un modulo registrato (dashboard, clienti, documenti,
 * agenda, report) OPPURE la key di un'entità di settore.
 */
export interface MenuEntry {
  id: string;
  label?: string;
  icon?: IconName;
}

// ───────────────────────────── Dashboard ─────────────────────────────

export type FilterOp =
  | 'eq'
  | 'neq'
  | 'gt'
  | 'gte'
  | 'lt'
  | 'lte'
  | 'today'
  | 'thisWeek'
  | 'thisMonth'
  | 'past'
  | 'future'
  /** data entro `value` giorni da oggi (futuro) */
  | 'within'
  | 'empty'
  | 'notEmpty';

export interface FilterDef {
  field: string;
  op: FilterOp;
  value?: string | number | boolean;
}

export type WidgetType = 'kpi' | 'list' | 'bar' | 'pie' | 'progress';

export interface WidgetDef {
  id: string;
  title: string;
  type: WidgetType;
  entity: string;
  /** kpi: metrica aggregata */
  metric?: 'count' | 'sum' | 'avg';
  /** campo numerico per sum/avg, o per progress (0-100) */
  field?: string;
  filters?: FilterDef[];
  format?: 'number' | 'money' | 'percent';
  /** bar/pie: campo di raggruppamento */
  groupBy?: string;
  /** list/progress: numero massimo di righe */
  limit?: number;
  /** list: ordinamento per campo (prefisso '-' = discendente) */
  sortBy?: string;
  /** colonne occupate nella griglia (su 4) */
  span?: 1 | 2 | 3 | 4;
  icon?: IconName;
}

// ───────────────────────────── Documenti ─────────────────────────────

export type DocKind =
  | 'preventivo'
  | 'fattura'
  | 'ricevuta'
  | 'ordine'
  | 'ddt'
  | 'scheda'
  | 'contratto'
  | 'parcella';

export interface DocTemplate {
  id: string;
  name: string;
  kind: DocKind;
  /** prefisso numerazione, es. 'PRV' → PRV-2026-001 */
  prefix: string;
  vatRate?: number;
  defaultNotes?: string;
  /** righe precompilate */
  defaultLines?: { descrizione: string; quantita: number; prezzo: number }[];
}

// ───────────────────────────── Automazioni ─────────────────────────────

export type AutomationTrigger =
  /** quando viene creato un record */
  | { type: 'record.created'; entity: string }
  /** quando un record viene salvato con field === value */
  | { type: 'field.equals'; entity: string; field: string; value: string | number | boolean }
  /** record con data `field` entro N giorni (scadenze, vaccini, revisioni) */
  | { type: 'date.within'; entity: string; field: string; days: number; filters?: FilterDef[] }
  /** valore numerico sotto soglia (fissa `value` o per-record `thresholdField`) */
  | { type: 'threshold.below'; entity: string; field: string; value?: number; thresholdField?: string }
  /** record fermi da più di N giorni (es. preventivi inviati senza risposta) */
  | { type: 'record.stale'; entity: string; dateField: string; days: number; filters?: FilterDef[] };

export interface AutomationDef {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  trigger: AutomationTrigger;
  /** messaggio della notifica; supporta {{title}} e {{field:<key>}} */
  action: { type: 'notify'; message: string; level?: 'info' | 'warning' | 'success' };
}

// ───────────────────────────── Seed ─────────────────────────────

export type RecordValue = string | number | boolean | null | undefined | DocLine[];
export interface DocLine {
  descrizione: string;
  quantita: number;
  prezzo: number;
}
export type BusinessRecord = { id: string; createdAt?: number; updatedAt?: number } & Record<string, RecordValue>;
export type SeedData = Record<string, BusinessRecord[]>;

// ───────────────────────────── SectorConfig ─────────────────────────────

export type SectorFamily =
  | 'ospitalita'
  | 'benessere-salute'
  | 'commercio'
  | 'professioni'
  | 'tecnici'
  | 'logistica-agricoltura'
  | 'creativi-eventi';

export const SECTOR_FAMILIES: Record<SectorFamily, string> = {
  ospitalita: 'Ristorazione & Ospitalità',
  'benessere-salute': 'Benessere & Salute',
  commercio: 'Commercio & Produzione',
  professioni: 'Professioni & Formazione',
  tecnici: 'Artigiani & Tecnici',
  'logistica-agricoltura': 'Logistica & Agricoltura',
  'creativi-eventi': 'Creativi & Eventi',
};

export interface SectorConfig {
  /** id kebab-case, coincide col nome file */
  id: string;
  name: string;
  emoji: string;
  family: SectorFamily;
  /** descrizione breve per la card di onboarding */
  description: string;
  /** colore brand suggerito (hex) */
  accent: string;
  /** entità specifiche del settore */
  entities: EntityDef[];
  /** rinomina/estende le entità trasversali (es. clienti → Pazienti) */
  coreEntities?: Partial<Record<CoreEntityKey, CoreEntityOverride>>;
  /** sorgenti dell'agenda (entità + campo data) */
  agendaSources: { entity: string; dateField: string }[];
  /** menu ordinato (moduli core + entità). Sistema/impostazioni aggiunti automaticamente. */
  menu: MenuEntry[];
  dashboard: WidgetDef[];
  documents: DocTemplate[];
  automations: AutomationDef[];
  /** dati demo realistici (funzione per date relative a oggi) */
  seed: () => SeedData;
}

/** Helper per avere inferenza e controllo tipi nei file di settore. */
export function defineSector(config: SectorConfig): SectorConfig {
  return config;
}
