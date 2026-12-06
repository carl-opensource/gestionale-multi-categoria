/**
 * Entità trasversali condivise da tutti i settori.
 * Le SectorConfig possono rinominarle e aggiungere campi (coreEntities),
 * ma non rimuoverne i campi base: così la migrazione al cambio settore è sicura.
 */
import type { CoreEntityKey, EntityDef } from '@/core/types';

export const DOC_STATUSES = ['Bozza', 'Inviato', 'Accettato', 'Rifiutato', 'Pagato'] as const;
export const DOC_KINDS = ['preventivo', 'fattura', 'ricevuta', 'ordine', 'ddt', 'scheda', 'contratto', 'parcella'] as const;

export const CORE_ENTITIES: Record<CoreEntityKey, EntityDef> = {
  clienti: {
    key: 'clienti',
    label: 'Cliente',
    labelPlural: 'Clienti',
    icon: 'Users',
    titleField: 'nome',
    fields: [
      { key: 'nome', label: 'Nome / Ragione sociale', type: 'text', required: true, showInList: true },
      { key: 'tipo', label: 'Tipo', type: 'select', options: ['Privato', 'Azienda'], default: 'Privato', showInList: true },
      { key: 'email', label: 'Email', type: 'email', showInList: true },
      { key: 'telefono', label: 'Telefono', type: 'phone', showInList: true },
      { key: 'citta', label: 'Città', type: 'text', showInList: true },
      { key: 'indirizzo', label: 'Indirizzo', type: 'text' },
      { key: 'piva', label: 'P.IVA / Codice fiscale', type: 'text' },
      { key: 'note', label: 'Note', type: 'textarea' },
    ],
  },
  appuntamenti: {
    key: 'appuntamenti',
    label: 'Appuntamento',
    labelPlural: 'Appuntamenti',
    icon: 'CalendarCheck',
    titleField: 'titolo',
    statusField: 'stato',
    dateField: 'data',
    fields: [
      { key: 'titolo', label: 'Titolo', type: 'text', required: true, showInList: true },
      { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', showInList: true },
      { key: 'data', label: 'Data e ora', type: 'datetime', required: true, showInList: true },
      { key: 'durata', label: 'Durata', type: 'number', unit: 'min', default: 60 },
      { key: 'operatore', label: 'Operatore', type: 'text' },
      { key: 'stato', label: 'Stato', type: 'select', options: ['Confermato', 'In attesa', 'Completato', 'Annullato'], default: 'Confermato', showInList: true },
      { key: 'note', label: 'Note', type: 'textarea' },
    ],
  },
  documenti: {
    key: 'documenti',
    label: 'Documento',
    labelPlural: 'Documenti',
    icon: 'FileText',
    titleField: 'numero',
    statusField: 'stato',
    dateField: 'data',
    fields: [
      { key: 'numero', label: 'Numero', type: 'text', showInList: true },
      { key: 'tipo', label: 'Tipo', type: 'select', options: [...DOC_KINDS], required: true, showInList: true },
      { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', showInList: true },
      { key: 'data', label: 'Data', type: 'date', required: true, showInList: true },
      { key: 'stato', label: 'Stato', type: 'select', options: [...DOC_STATUSES], default: 'Bozza', showInList: true },
      { key: 'iva', label: 'IVA', type: 'number', unit: '%', default: 22 },
      { key: 'note', label: 'Note', type: 'textarea' },
      // `righe` (DocLine[]), `template`, `convertedFrom` sono gestiti dal modulo Documenti.
    ],
  },
};

export const CORE_ENTITY_KEYS = Object.keys(CORE_ENTITIES) as CoreEntityKey[];

/** Id riservati a moduli core: le entità di settore NON possono usarli come key. */
export const RESERVED_IDS = [
  'dashboard',
  'clienti',
  'appuntamenti',
  'documenti',
  'agenda',
  'report',
  'utenti',
  'impostazioni',
  'configurazione',
  'adattamenti',
  'notifiche',
];
