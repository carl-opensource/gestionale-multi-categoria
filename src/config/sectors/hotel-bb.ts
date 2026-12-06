import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 🏨 Hotel / B&B / Affittacamere — camere, soggiorni, check-in/out, extra.
 */
export default defineSector({
  id: 'hotel-bb',
  name: 'Hotel / B&B',
  emoji: '🏨',
  family: 'ospitalita',
  description: 'Hotel, B&B e affittacamere: camere, prenotazioni, check-in/check-out ed extra addebitati.',
  accent: '#0e7490',

  entities: [
    {
      key: 'camere',
      label: 'Camera',
      labelPlural: 'Camere',
      icon: 'BedDouble',
      titleField: 'numero',
      statusField: 'stato',
      fields: [
        { key: 'numero', label: 'Camera', type: 'text', required: true, showInList: true },
        { key: 'tipologia', label: 'Tipologia', type: 'select', options: ['Singola', 'Doppia', 'Matrimoniale', 'Tripla', 'Suite'], showInList: true },
        { key: 'posti', label: 'Posti letto', type: 'number', showInList: true },
        { key: 'tariffa', label: 'Tariffa notte', type: 'money', required: true, showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Libera', 'Occupata', 'Da pulire', 'Manutenzione'], default: 'Libera', showInList: true },
        { key: 'note', label: 'Note', type: 'textarea' },
      ],
    },
    {
      key: 'soggiorni',
      label: 'Soggiorno',
      labelPlural: 'Soggiorni',
      icon: 'KeyRound',
      titleField: 'codice',
      statusField: 'stato',
      dateField: 'checkIn',
      fields: [
        { key: 'codice', label: 'Prenotazione', type: 'text', required: true, showInList: true },
        { key: 'ospite', label: 'Ospite', type: 'relation', relation: 'clienti', showInList: true },
        { key: 'camera', label: 'Camera', type: 'relation', relation: 'camere', showInList: true },
        { key: 'checkIn', label: 'Check-in', type: 'date', required: true, showInList: true },
        { key: 'checkOut', label: 'Check-out', type: 'date', required: true, showInList: true },
        { key: 'ospiti', label: 'N. ospiti', type: 'number' },
        { key: 'totale', label: 'Totale', type: 'money', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Confermato', 'In casa', 'Check-out fatto', 'Annullato'], default: 'Confermato', showInList: true },
      ],
    },
    {
      key: 'extra-soggiorno',
      label: 'Extra',
      labelPlural: 'Extra',
      icon: 'Coffee',
      titleField: 'descrizione',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'descrizione', label: 'Servizio', type: 'text', required: true, showInList: true },
        { key: 'soggiorno', label: 'Soggiorno', type: 'relation', relation: 'soggiorni', showInList: true },
        { key: 'categoria', label: 'Categoria', type: 'select', options: ['Colazione', 'Transfer', 'Spa', 'Lavanderia', 'Minibar', 'Escursione'], showInList: true },
        { key: 'data', label: 'Data', type: 'date', showInList: true },
        { key: 'importo', label: 'Importo', type: 'money', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Da addebitare', 'Addebitato', 'Pagato'], default: 'Da addebitare', showInList: true },
      ],
    },
  ],

  coreEntities: {
    clienti: {
      label: 'Ospite',
      labelPlural: 'Ospiti',
      extraFields: [
        { key: 'nazionalita', label: 'Nazionalità', type: 'text' },
        { key: 'documentoId', label: 'Documento identità', type: 'text' },
      ],
    },
  },

  agendaSources: [
    { entity: 'soggiorni', dateField: 'checkIn' },
    { entity: 'extra-soggiorno', dateField: 'data' },
    { entity: 'appuntamenti', dateField: 'data' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'soggiorni', label: 'Prenotazioni' },
    { id: 'camere' },
    { id: 'extra-soggiorno' },
    { id: 'clienti' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'arrivi-oggi', title: 'Arrivi oggi', type: 'kpi', entity: 'soggiorni', metric: 'count', filters: [{ field: 'checkIn', op: 'today' }], icon: 'LogIn' },
    { id: 'in-casa', title: 'Ospiti in casa', type: 'kpi', entity: 'soggiorni', metric: 'sum', field: 'ospiti', filters: [{ field: 'stato', op: 'eq', value: 'In casa' }], icon: 'Users' },
    { id: 'camere-libere', title: 'Camere libere', type: 'kpi', entity: 'camere', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'Libera' }], icon: 'BedDouble' },
    { id: 'ricavi-mese', title: 'Ricavi soggiorni del mese', type: 'kpi', entity: 'soggiorni', metric: 'sum', field: 'totale', format: 'money', filters: [{ field: 'checkIn', op: 'thisMonth' }], icon: 'Euro' },
    { id: 'prossimi-arrivi', title: 'Prossimi arrivi', type: 'list', entity: 'soggiorni', filters: [{ field: 'checkIn', op: 'future' }], sortBy: 'checkIn', limit: 6, span: 2 },
    { id: 'camere-stato', title: 'Camere per stato', type: 'pie', entity: 'camere', groupBy: 'stato', span: 2 },
    { id: 'soggiorni-stato', title: 'Soggiorni per stato', type: 'bar', entity: 'soggiorni', groupBy: 'stato', span: 2 },
    { id: 'extra-da-addebitare', title: 'Extra da addebitare', type: 'list', entity: 'extra-soggiorno', filters: [{ field: 'stato', op: 'eq', value: 'Da addebitare' }], sortBy: '-data', limit: 6, span: 2 },
  ],

  documents: [
    { id: 'preventivo-soggiorno', name: 'Preventivo soggiorno', kind: 'preventivo', prefix: 'PRV', vatRate: 10, defaultLines: [{ descrizione: 'Pernottamento camera doppia con colazione', quantita: 3, prezzo: 110 }] },
    { id: 'ricevuta', name: 'Ricevuta di soggiorno', kind: 'ricevuta', prefix: 'RIC', vatRate: 10 },
    { id: 'fattura', name: 'Fattura', kind: 'fattura', prefix: 'FT', vatRate: 10 },
  ],

  automations: [
    { id: 'arrivi-imminenti', name: 'Arrivi imminenti', description: 'Avvisa 2 giorni prima del check-in.', enabled: true, trigger: { type: 'date.within', entity: 'soggiorni', field: 'checkIn', days: 2, filters: [{ field: 'stato', op: 'eq', value: 'Confermato' }] }, action: { type: 'notify', message: 'Arrivo in programma: {{title}} ({{field:checkIn}})', level: 'info' } },
    { id: 'partenze-imminenti', name: 'Check-out in arrivo', description: 'Avvisa nei 2 giorni prima del check-out per preparare conto e pulizie.', enabled: true, trigger: { type: 'date.within', entity: 'soggiorni', field: 'checkOut', days: 2, filters: [{ field: 'stato', op: 'eq', value: 'In casa' }] }, action: { type: 'notify', message: 'Check-out previsto il {{field:checkOut}}: {{title}}', level: 'warning' } },
    { id: 'camera-da-pulire', name: 'Camera da pulire', description: 'Notifica quando una camera passa a "Da pulire".', enabled: true, trigger: { type: 'field.equals', entity: 'camere', field: 'stato', value: 'Da pulire' }, action: { type: 'notify', message: 'Camera {{title}} da pulire', level: 'warning' } },
    { id: 'nuova-prenotazione', name: 'Nuova prenotazione', description: 'Notifica ad ogni nuova prenotazione.', enabled: false, trigger: { type: 'record.created', entity: 'soggiorni' }, action: { type: 'notify', message: 'Nuova prenotazione: {{title}}', level: 'success' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Andrea Moretti', tipo: 'Privato', email: 'andrea.moretti@example.com', telefono: '339 1122334', citta: 'Milano', nazionalita: 'Italiana' },
      { id: 'c2', nome: 'Hanna Becker', tipo: 'Privato', email: 'hanna.becker@example.com', telefono: '+49 151 2345678', citta: 'Monaco di Baviera', nazionalita: 'Tedesca' },
      { id: 'c3', nome: 'Viaggi Aurora Srl', tipo: 'Azienda', email: 'booking@viaggiaurora.example', telefono: '06 5551234', citta: 'Roma', piva: '02345678901' },
      { id: 'c4', nome: 'Chiara Fontana', tipo: 'Privato', email: 'chiara.fontana@example.com', telefono: '348 7766554', citta: 'Torino', nazionalita: 'Italiana' },
      { id: 'c5', nome: 'James Carter', tipo: 'Privato', email: 'james.carter@example.com', telefono: '+44 7700 900123', citta: 'Londra', nazionalita: 'Britannica' },
    ],
    camere: [
      { id: 'r1', numero: '101', tipologia: 'Doppia', posti: 2, tariffa: 95, stato: 'Occupata' },
      { id: 'r2', numero: '102', tipologia: 'Singola', posti: 1, tariffa: 70, stato: 'Libera' },
      { id: 'r3', numero: '103', tipologia: 'Matrimoniale', posti: 2, tariffa: 110, stato: 'Occupata', note: 'Vista giardino' },
      { id: 'r4', numero: '201', tipologia: 'Tripla', posti: 3, tariffa: 130, stato: 'Da pulire' },
      { id: 'r5', numero: '202', tipologia: 'Doppia', posti: 2, tariffa: 100, stato: 'Libera' },
      { id: 'r6', numero: '301', tipologia: 'Suite', posti: 4, tariffa: 220, stato: 'Libera', note: 'Terrazza privata' },
      { id: 'r7', numero: '302', tipologia: 'Matrimoniale', posti: 2, tariffa: 115, stato: 'Manutenzione', note: 'Riparazione climatizzatore' },
    ],
    soggiorni: [
      { id: 's1', codice: 'PR-2401', ospite: 'c2', camera: 'r1', checkIn: day(-2), checkOut: day(2), ospiti: 2, totale: 380, stato: 'In casa' },
      { id: 's2', codice: 'PR-2402', ospite: 'c5', camera: 'r3', checkIn: day(-1), checkOut: day(3), ospiti: 2, totale: 440, stato: 'In casa' },
      { id: 's3', codice: 'PR-2403', ospite: 'c1', camera: 'r5', checkIn: day(0), checkOut: day(2), ospiti: 2, totale: 200, stato: 'Confermato' },
      { id: 's4', codice: 'PR-2404', ospite: 'c3', camera: 'r6', checkIn: day(2), checkOut: day(5), ospiti: 4, totale: 660, stato: 'Confermato' },
      { id: 's5', codice: 'PR-2405', ospite: 'c4', camera: 'r2', checkIn: day(5), checkOut: day(7), ospiti: 1, totale: 140, stato: 'Confermato' },
      { id: 's6', codice: 'PR-2398', ospite: 'c1', camera: 'r4', checkIn: day(-10), checkOut: day(-7), ospiti: 3, totale: 390, stato: 'Check-out fatto' },
      { id: 's7', codice: 'PR-2399', ospite: 'c4', camera: 'r5', checkIn: day(-6), checkOut: day(-4), ospiti: 2, totale: 200, stato: 'Annullato' },
    ],
    'extra-soggiorno': [
      { id: 'x1', descrizione: 'Colazione in camera', soggiorno: 's1', categoria: 'Colazione', data: day(-1), importo: 24, stato: 'Addebitato' },
      { id: 'x2', descrizione: 'Transfer da stazione', soggiorno: 's2', categoria: 'Transfer', data: day(-1), importo: 35, stato: 'Da addebitare' },
      { id: 'x3', descrizione: 'Accesso spa', soggiorno: 's1', categoria: 'Spa', data: day(0), importo: 40, stato: 'Da addebitare' },
      { id: 'x4', descrizione: 'Lavanderia', soggiorno: 's2', categoria: 'Lavanderia', data: day(0), importo: 18, stato: 'Da addebitare' },
      { id: 'x5', descrizione: 'Escursione in barca', soggiorno: 's6', categoria: 'Escursione', data: day(-8), importo: 90, stato: 'Pagato' },
      { id: 'x6', descrizione: 'Minibar', soggiorno: 's6', categoria: 'Minibar', data: day(-7), importo: 16, stato: 'Pagato' },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Sopralluogo gruppo Viaggi Aurora', cliente: 'c3', data: at(1, '11:00'), durata: 45, stato: 'Confermato' },
      { id: 'a2', titolo: 'Intervento tecnico climatizzatore 302', data: at(2, '09:30'), durata: 120, stato: 'In attesa' },
      { id: 'a3', titolo: 'Colloquio personale pulizie', data: at(-3, '15:00'), durata: 30, stato: 'Completato' },
    ],
    documenti: [
      { id: 'd1', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-soggiorno', cliente: 'c3', data: day(-4), stato: 'Accettato', iva: 10, righe: [{ descrizione: 'Suite con terrazza, 3 notti', quantita: 3, prezzo: 220 }] },
      { id: 'd2', numero: 'RIC-2026-001', tipo: 'ricevuta', template: 'ricevuta', cliente: 'c1', data: day(-7), stato: 'Pagato', iva: 10, righe: [{ descrizione: 'Camera tripla, 3 notti', quantita: 3, prezzo: 130 }] },
      { id: 'd3', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura', cliente: 'c5', data: day(-1), stato: 'Inviato', iva: 10, righe: [{ descrizione: 'Camera matrimoniale, 4 notti', quantita: 4, prezzo: 110 }, { descrizione: 'Transfer da stazione', quantita: 1, prezzo: 35 }] },
    ],
  }),
});
