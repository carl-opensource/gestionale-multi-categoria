import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 🏖️ Stabilimenti balneari — mappa ombrelloni, abbonamenti stagionali, prenotazioni giornaliere e noleggi.
 */
export default defineSector({
  id: 'stabilimenti-balneari',
  name: 'Stabilimenti balneari',
  emoji: '🏖️',
  family: 'ospitalita',
  description: 'Lidi e stabilimenti balneari: ombrelloni e postazioni, abbonamenti stagionali, prenotazioni giornaliere, noleggio attrezzature e incassi.',
  accent: '#0e7490',

  entities: [
    {
      key: 'postazioni-spiaggia',
      label: 'Postazione',
      labelPlural: 'Postazioni',
      icon: 'Umbrella',
      titleField: 'codice',
      statusField: 'stato',
      fields: [
        { key: 'codice', label: 'Postazione', type: 'text', required: true, placeholder: 'Es. Fila 1 – n. 12', showInList: true },
        { key: 'fila', label: 'Fila', type: 'select', options: ['Prima fila', 'Seconda fila', 'Terza fila', 'Quarta fila e oltre', 'Area gazebo'], showInList: true },
        { key: 'dotazione', label: 'Dotazione', type: 'select', options: ['Ombrellone + 2 lettini', 'Ombrellone + lettino + sdraio', 'Gazebo + 4 lettini'], default: 'Ombrellone + 2 lettini', showInList: true },
        { key: 'tariffaGiornaliera', label: 'Tariffa giornaliera', type: 'money', required: true, showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Libera', 'Abbonata', 'Prenotata oggi', 'Fuori servizio'], default: 'Libera', showInList: true },
      ],
    },
    {
      key: 'abbonamenti-spiaggia',
      label: 'Abbonamento',
      labelPlural: 'Abbonamenti stagionali',
      icon: 'Ticket',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'scadenza',
      fields: [
        { key: 'titolo', label: 'Abbonamento', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'postazione', label: 'Postazione', type: 'relation', relation: 'postazioni-spiaggia', showInList: true },
        { key: 'formula', label: 'Formula', type: 'select', options: ['Stagionale', 'Mensile', 'Quindicinale', 'Settimanale'], showInList: true },
        { key: 'inizio', label: 'Inizio', type: 'date' },
        { key: 'scadenza', label: 'Scadenza', type: 'date', showInList: true },
        { key: 'importo', label: 'Importo', type: 'money', required: true, showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Attivo', 'Da saldare', 'Scaduto'], default: 'Attivo', showInList: true },
      ],
    },
    {
      key: 'prenotazioni-spiaggia',
      label: 'Prenotazione giornaliera',
      labelPlural: 'Prenotazioni giornaliere',
      icon: 'Sun',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'titolo', label: 'Prenotazione', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', showInList: true },
        { key: 'postazione', label: 'Postazione', type: 'relation', relation: 'postazioni-spiaggia', showInList: true },
        { key: 'data', label: 'Giorno', type: 'date', required: true, showInList: true },
        { key: 'fascia', label: 'Fascia', type: 'select', options: ['Giornata intera', 'Mattina', 'Pomeriggio'], default: 'Giornata intera', showInList: true },
        { key: 'importo', label: 'Importo', type: 'money', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Prenotata', 'Pagata', 'Annullata'], default: 'Prenotata', showInList: true },
      ],
    },
    {
      key: 'noleggi-spiaggia',
      label: 'Noleggio',
      labelPlural: 'Noleggi attrezzature',
      icon: 'Sailboat',
      titleField: 'descrizione',
      statusField: 'stato',
      dateField: 'inizio',
      fields: [
        { key: 'descrizione', label: 'Noleggio', type: 'text', required: true, showInList: true },
        { key: 'attrezzatura', label: 'Attrezzatura', type: 'select', options: ['Pedalò', 'SUP', 'Canoa', 'Lettino extra', 'Ombrellone extra'], showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti' },
        { key: 'inizio', label: 'Inizio', type: 'datetime', required: true, showInList: true },
        { key: 'durata', label: 'Durata', type: 'number', unit: 'ore', default: 1, showInList: true },
        { key: 'importo', label: 'Importo', type: 'money', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['In corso', 'Restituito', 'Prenotato'], default: 'In corso', showInList: true },
      ],
    },
  ],

  coreEntities: {
    appuntamenti: {
      label: 'Evento / servizio',
      labelPlural: 'Eventi e servizi',
      extraFields: [
        { key: 'tipoEvento', label: 'Tipo', type: 'select', options: ['Lezione di nuoto', 'Acquagym', 'Festa privata', 'Animazione', 'Altro'], showInList: true },
      ],
    },
  },

  agendaSources: [
    { entity: 'prenotazioni-spiaggia', dateField: 'data' },
    { entity: 'appuntamenti', dateField: 'data' },
    { entity: 'noleggi-spiaggia', dateField: 'inizio' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'postazioni-spiaggia', label: 'Mappa postazioni' },
    { id: 'prenotazioni-spiaggia' },
    { id: 'abbonamenti-spiaggia', label: 'Abbonamenti' },
    { id: 'noleggi-spiaggia', label: 'Noleggi' },
    { id: 'appuntamenti', label: 'Eventi e servizi' },
    { id: 'clienti' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'prenotazioni-oggi', title: 'Prenotazioni di oggi', type: 'kpi', entity: 'prenotazioni-spiaggia', metric: 'count', filters: [{ field: 'data', op: 'today' }], icon: 'Sun' },
    { id: 'postazioni-libere', title: 'Postazioni libere', type: 'kpi', entity: 'postazioni-spiaggia', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'Libera' }], icon: 'Umbrella' },
    { id: 'abbonamenti-attivi', title: 'Abbonamenti attivi', type: 'kpi', entity: 'abbonamenti-spiaggia', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'Attivo' }], icon: 'Ticket' },
    { id: 'incasso-giornalieri', title: 'Incassi giornalieri del mese', type: 'kpi', entity: 'prenotazioni-spiaggia', metric: 'sum', field: 'importo', format: 'money', filters: [{ field: 'data', op: 'thisMonth' }, { field: 'stato', op: 'eq', value: 'Pagata' }], icon: 'Euro' },
    { id: 'postazioni-stato', title: 'Postazioni per stato', type: 'pie', entity: 'postazioni-spiaggia', groupBy: 'stato', span: 2 },
    { id: 'prossime-prenotazioni', title: 'Prossime prenotazioni', type: 'list', entity: 'prenotazioni-spiaggia', filters: [{ field: 'data', op: 'future' }], sortBy: 'data', limit: 6, span: 2 },
    { id: 'abbonamenti-formula', title: 'Abbonamenti per formula', type: 'bar', entity: 'abbonamenti-spiaggia', groupBy: 'formula', span: 2 },
    { id: 'noleggi-recenti', title: 'Ultimi noleggi', type: 'list', entity: 'noleggi-spiaggia', sortBy: '-inizio', limit: 6, span: 2 },
  ],

  documents: [
    { id: 'ricevuta-spiaggia', name: 'Ricevuta giornaliera', kind: 'ricevuta', prefix: 'RIC', vatRate: 22, defaultLines: [{ descrizione: 'Ombrellone + 2 lettini (giornata)', quantita: 1, prezzo: 25 }] },
    { id: 'contratto-abbonamento', name: 'Contratto abbonamento stagionale', kind: 'contratto', prefix: 'ABB', vatRate: 22, defaultNotes: 'Il posto è riservato per tutta la durata indicata. Acconto del 30% alla firma, saldo entro il 30 giugno.', defaultLines: [{ descrizione: 'Abbonamento stagionale ombrellone + 2 lettini', quantita: 1, prezzo: 1200 }] },
    { id: 'fattura-spiaggia', name: 'Fattura', kind: 'fattura', prefix: 'FT', vatRate: 22 },
  ],

  automations: [
    { id: 'abbonamento-in-scadenza', name: 'Abbonamento in scadenza', description: 'Avvisa 7 giorni prima della scadenza di un abbonamento attivo.', enabled: true, trigger: { type: 'date.within', entity: 'abbonamenti-spiaggia', field: 'scadenza', days: 7, filters: [{ field: 'stato', op: 'eq', value: 'Attivo' }] }, action: { type: 'notify', message: 'Abbonamento in scadenza: {{title}}', level: 'info' } },
    { id: 'abbonamento-da-saldare', name: 'Abbonamento da saldare', description: 'Segnala gli abbonamenti con saldo ancora da incassare.', enabled: true, trigger: { type: 'field.equals', entity: 'abbonamenti-spiaggia', field: 'stato', value: 'Da saldare' }, action: { type: 'notify', message: 'Saldo da incassare: {{title}}', level: 'warning' } },
    { id: 'nuova-prenotazione', name: 'Nuova prenotazione', description: 'Notifica per ogni nuova prenotazione giornaliera.', enabled: false, trigger: { type: 'record.created', entity: 'prenotazioni-spiaggia' }, action: { type: 'notify', message: 'Nuova prenotazione: {{title}}', level: 'info' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Roberto Marchetti', tipo: 'Privato', email: 'roberto.marchetti@example.com', telefono: '333 7788991', citta: 'Rimini' },
      { id: 'c2', nome: 'Laura Fontana', tipo: 'Privato', email: 'laura.fontana@example.com', telefono: '349 2211334', citta: 'Bologna' },
      { id: 'c3', nome: 'Hotel Riviera Azzurra', tipo: 'Azienda', email: 'booking@rivieraazzurra.example', telefono: '0541 334455', citta: 'Riccione', piva: '02345678901' },
      { id: 'c4', nome: 'Stefano Greco', tipo: 'Privato', telefono: '320 6655443', citta: 'Cesena' },
      { id: 'c5', nome: 'Valentina Russo', tipo: 'Privato', email: 'valentina.russo@example.com', telefono: '366 9988112', citta: 'Forlì' },
    ],
    'postazioni-spiaggia': [
      { id: 'p1', codice: 'Fila 1 – n. 1', fila: 'Prima fila', dotazione: 'Ombrellone + 2 lettini', tariffaGiornaliera: 30, stato: 'Abbonata' },
      { id: 'p2', codice: 'Fila 1 – n. 2', fila: 'Prima fila', dotazione: 'Ombrellone + 2 lettini', tariffaGiornaliera: 30, stato: 'Prenotata oggi' },
      { id: 'p3', codice: 'Fila 2 – n. 5', fila: 'Seconda fila', dotazione: 'Ombrellone + lettino + sdraio', tariffaGiornaliera: 25, stato: 'Libera' },
      { id: 'p4', codice: 'Fila 2 – n. 6', fila: 'Seconda fila', dotazione: 'Ombrellone + 2 lettini', tariffaGiornaliera: 25, stato: 'Abbonata' },
      { id: 'p5', codice: 'Fila 3 – n. 9', fila: 'Terza fila', dotazione: 'Ombrellone + 2 lettini', tariffaGiornaliera: 22, stato: 'Prenotata oggi' },
      { id: 'p6', codice: 'Fila 5 – n. 18', fila: 'Quarta fila e oltre', dotazione: 'Ombrellone + lettino + sdraio', tariffaGiornaliera: 18, stato: 'Libera' },
      { id: 'p7', codice: 'Gazebo A', fila: 'Area gazebo', dotazione: 'Gazebo + 4 lettini', tariffaGiornaliera: 60, stato: 'Abbonata' },
      { id: 'p8', codice: 'Fila 4 – n. 14', fila: 'Quarta fila e oltre', dotazione: 'Ombrellone + 2 lettini', tariffaGiornaliera: 20, stato: 'Fuori servizio' },
    ],
    'abbonamenti-spiaggia': [
      { id: 'ab1', titolo: 'Stagionale Marchetti', cliente: 'c1', postazione: 'p1', formula: 'Stagionale', inizio: day(-60), scadenza: day(40), importo: 1350, stato: 'Attivo' },
      { id: 'ab2', titolo: 'Mensile Fontana', cliente: 'c2', postazione: 'p4', formula: 'Mensile', inizio: day(-25), scadenza: day(5), importo: 520, stato: 'Attivo' },
      { id: 'ab3', titolo: 'Convenzione Hotel Riviera Azzurra', cliente: 'c3', postazione: 'p7', formula: 'Stagionale', inizio: day(-60), scadenza: day(40), importo: 3200, stato: 'Da saldare' },
      { id: 'ab4', titolo: 'Quindicinale Russo', cliente: 'c5', formula: 'Quindicinale', inizio: day(-30), scadenza: day(-16), importo: 290, stato: 'Scaduto' },
      { id: 'ab5', titolo: 'Settimanale Greco', cliente: 'c4', formula: 'Settimanale', inizio: day(-2), scadenza: day(5), importo: 150, stato: 'Attivo' },
    ],
    'prenotazioni-spiaggia': [
      { id: 'pr1', titolo: 'Giornata — Greco', cliente: 'c4', postazione: 'p2', data: day(0), fascia: 'Giornata intera', importo: 30, stato: 'Pagata' },
      { id: 'pr2', titolo: 'Pomeriggio — Russo', cliente: 'c5', postazione: 'p5', data: day(0), fascia: 'Pomeriggio', importo: 15, stato: 'Prenotata' },
      { id: 'pr3', titolo: 'Mattina — Fontana (ospiti)', cliente: 'c2', postazione: 'p3', data: day(0), fascia: 'Mattina', importo: 15, stato: 'Pagata' },
      { id: 'pr4', titolo: 'Giornata — Russo', cliente: 'c5', postazione: 'p3', data: day(1), fascia: 'Giornata intera', importo: 25, stato: 'Prenotata' },
      { id: 'pr5', titolo: 'Giornata — ospiti Hotel Riviera', cliente: 'c3', postazione: 'p6', data: day(2), fascia: 'Giornata intera', importo: 18, stato: 'Prenotata' },
      { id: 'pr6', titolo: 'Giornata — Greco', cliente: 'c4', postazione: 'p6', data: day(-1), fascia: 'Giornata intera', importo: 18, stato: 'Annullata' },
    ],
    'noleggi-spiaggia': [
      { id: 'n1', descrizione: 'Pedalò — Marchetti', attrezzatura: 'Pedalò', cliente: 'c1', inizio: at(0, '10:30'), durata: 1, importo: 15, stato: 'Restituito' },
      { id: 'n2', descrizione: 'SUP — Russo', attrezzatura: 'SUP', cliente: 'c5', inizio: at(0, '11:00'), durata: 2, importo: 24, stato: 'In corso' },
      { id: 'n3', descrizione: 'Canoa — Greco', attrezzatura: 'Canoa', cliente: 'c4', inizio: at(0, '15:00'), durata: 1, importo: 12, stato: 'Prenotato' },
      { id: 'n4', descrizione: 'Lettino extra — Fontana', attrezzatura: 'Lettino extra', cliente: 'c2', inizio: at(-1, '09:00'), durata: 8, importo: 6, stato: 'Restituito' },
      { id: 'n5', descrizione: 'Pedalò — ospiti Hotel Riviera', attrezzatura: 'Pedalò', cliente: 'c3', inizio: at(-1, '16:00'), durata: 1, importo: 15, stato: 'Restituito' },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Acquagym di gruppo', data: at(0, '09:30'), durata: 45, operatore: 'Giada', stato: 'Completato', tipoEvento: 'Acquagym' },
      { id: 'a2', titolo: 'Lezione di nuoto — figli Fontana', cliente: 'c2', data: at(0, '11:00'), durata: 45, operatore: 'Giada', stato: 'Confermato', tipoEvento: 'Lezione di nuoto' },
      { id: 'a3', titolo: 'Animazione bambini', data: at(0, '16:30'), durata: 90, operatore: 'Simone', stato: 'Confermato', tipoEvento: 'Animazione' },
      { id: 'a4', titolo: 'Festa di compleanno — Marchetti', cliente: 'c1', data: at(3, '19:00'), durata: 180, operatore: 'Simone', stato: 'Confermato', tipoEvento: 'Festa privata' },
      { id: 'a5', titolo: 'Acquagym di gruppo', data: at(1, '09:30'), durata: 45, operatore: 'Giada', stato: 'Confermato', tipoEvento: 'Acquagym' },
      { id: 'a6', titolo: 'Aperitivo al tramonto — Hotel Riviera', cliente: 'c3', data: at(6, '19:30'), durata: 120, operatore: 'Simone', stato: 'In attesa', tipoEvento: 'Altro' },
    ],
    documenti: [
      { id: 'd1', numero: 'RIC-2026-001', tipo: 'ricevuta', template: 'ricevuta-spiaggia', cliente: 'c4', data: day(0), stato: 'Pagato', iva: 22, righe: [{ descrizione: 'Ombrellone prima fila + 2 lettini (giornata)', quantita: 1, prezzo: 30 }] },
      { id: 'd2', numero: 'ABB-2026-001', tipo: 'contratto', template: 'contratto-abbonamento', cliente: 'c1', data: day(-60), stato: 'Accettato', iva: 22, righe: [{ descrizione: 'Abbonamento stagionale prima fila', quantita: 1, prezzo: 1350 }] },
      { id: 'd3', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura-spiaggia', cliente: 'c3', data: day(-10), stato: 'Inviato', iva: 22, righe: [{ descrizione: 'Convenzione stagionale gazebo ospiti', quantita: 1, prezzo: 3200 }] },
    ],
  }),
});
