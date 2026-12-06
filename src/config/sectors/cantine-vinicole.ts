import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 🍷 Cantine vinicole — vini in cantina, vasche e botti, ordini e degustazioni.
 */
export default defineSector({
  id: 'cantine-vinicole',
  name: 'Cantine vinicole',
  emoji: '🍷',
  family: 'logistica-agricoltura',
  description: 'Cantine e aziende vitivinicole: bottiglie in magazzino, vino in vasca e in botte, ordini dei clienti e visite con degustazione.',
  accent: '#881337',

  entities: [
    {
      key: 'vini-cantina',
      label: 'Vino',
      labelPlural: 'Vini in cantina',
      icon: 'Wine',
      titleField: 'nome',
      fields: [
        { key: 'nome', label: 'Vino', type: 'text', required: true, showInList: true },
        { key: 'tipologia', label: 'Tipologia', type: 'select', options: ['Rosso', 'Bianco', 'Rosato', 'Spumante', 'Passito'], showInList: true },
        { key: 'denominazione', label: 'Denominazione', type: 'select', options: ['DOCG', 'DOC', 'IGT', 'Vino da tavola'], showInList: true },
        { key: 'annata', label: 'Annata', type: 'number', showInList: true },
        { key: 'formato', label: 'Formato', type: 'select', options: ['0,375 L', '0,75 L', '1,5 L'], default: '0,75 L' },
        { key: 'bottiglie', label: 'Bottiglie in magazzino', type: 'number', unit: 'bt', showInList: true },
        { key: 'scortaMinima', label: 'Scorta minima', type: 'number', unit: 'bt' },
        { key: 'prezzoIngrosso', label: 'Prezzo ingrosso', type: 'money' },
        { key: 'prezzoPubblico', label: 'Prezzo al pubblico', type: 'money', showInList: true },
      ],
    },
    {
      key: 'vasche-botti',
      label: 'Vasca / botte',
      labelPlural: 'Vasche e botti',
      icon: 'FlaskConical',
      titleField: 'nome',
      statusField: 'stato',
      dateField: 'prossimoControllo',
      fields: [
        { key: 'nome', label: 'Contenitore', type: 'text', required: true, showInList: true },
        { key: 'contenitore', label: 'Tipo', type: 'select', options: ['Acciaio', 'Barrique', 'Botte grande', 'Anfora', 'Cemento'], showInList: true },
        { key: 'vino', label: 'Vino / uvaggio', type: 'text', showInList: true },
        { key: 'capacita', label: 'Capacità', type: 'number', unit: 'hl' },
        { key: 'volume', label: 'Volume presente', type: 'number', unit: 'hl', showInList: true },
        { key: 'dataInizio', label: 'Inizio fase', type: 'date' },
        { key: 'prossimoControllo', label: 'Prossimo controllo', type: 'date', showInList: true },
        { key: 'stato', label: 'Fase', type: 'select', options: ['In fermentazione', 'In affinamento', 'Pronto per imbottigliare', 'Vuota'], showInList: true },
      ],
    },
    {
      key: 'ordini-vino',
      label: 'Ordine',
      labelPlural: 'Ordini clienti',
      icon: 'ShoppingCart',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'titolo', label: 'Ordine', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'data', label: 'Data ordine', type: 'date', required: true, showInList: true },
        { key: 'canale', label: 'Canale', type: 'select', options: ['Enoteca', 'Ristorazione', 'Privato', 'Export', 'Online'], showInList: true },
        { key: 'bottiglie', label: 'Bottiglie', type: 'number', unit: 'bt', showInList: true },
        { key: 'importo', label: 'Importo', type: 'money', required: true, showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Ricevuto', 'In preparazione', 'Spedito', 'Consegnato'], default: 'Ricevuto', showInList: true },
        { key: 'note', label: 'Note', type: 'textarea' },
      ],
    },
    {
      key: 'visite-degustazioni',
      label: 'Visita e degustazione',
      labelPlural: 'Visite e degustazioni',
      icon: 'Grape',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'titolo', label: 'Visita', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', showInList: true },
        { key: 'data', label: 'Data e ora', type: 'datetime', required: true, showInList: true },
        { key: 'pacchetto', label: 'Pacchetto', type: 'select', options: ['Classica (3 vini)', 'Premium (5 vini)', 'Con pranzo in vigna'], showInList: true },
        { key: 'persone', label: 'Persone', type: 'number', unit: 'pers.', showInList: true },
        { key: 'prezzoPersona', label: 'Prezzo a persona', type: 'money' },
        { key: 'lingua', label: 'Lingua', type: 'select', options: ['Italiano', 'Inglese', 'Tedesco'], default: 'Italiano' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Prenotata', 'Confermata', 'Svolta', 'Annullata'], default: 'Prenotata', showInList: true },
      ],
    },
  ],

  coreEntities: {
    appuntamenti: {
      extraFields: [
        { key: 'luogo', label: 'Luogo', type: 'select', options: ['In cantina', 'Presso il cliente', 'Fiera / evento'], default: 'In cantina' },
      ],
    },
  },

  agendaSources: [
    { entity: 'visite-degustazioni', dateField: 'data' },
    { entity: 'appuntamenti', dateField: 'data' },
    { entity: 'vasche-botti', dateField: 'prossimoControllo' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'ordini-vino', label: 'Ordini' },
    { id: 'vini-cantina', label: 'Magazzino vini' },
    { id: 'vasche-botti' },
    { id: 'visite-degustazioni', label: 'Degustazioni' },
    { id: 'appuntamenti' },
    { id: 'clienti' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'degustazioni-oggi', title: 'Degustazioni oggi', type: 'kpi', entity: 'visite-degustazioni', metric: 'count', filters: [{ field: 'data', op: 'today' }], icon: 'Grape' },
    { id: 'ordini-preparazione', title: 'Ordini in preparazione', type: 'kpi', entity: 'ordini-vino', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'In preparazione' }], icon: 'Package' },
    { id: 'bottiglie-tot', title: 'Bottiglie in magazzino', type: 'kpi', entity: 'vini-cantina', metric: 'sum', field: 'bottiglie', format: 'number', icon: 'Wine' },
    { id: 'valore-aperti', title: 'Ordini da consegnare', type: 'kpi', entity: 'ordini-vino', metric: 'sum', field: 'importo', format: 'money', filters: [{ field: 'stato', op: 'neq', value: 'Consegnato' }], icon: 'Euro' },
    { id: 'prossime-visite', title: 'Prossime degustazioni', type: 'list', entity: 'visite-degustazioni', filters: [{ field: 'data', op: 'future' }], sortBy: 'data', limit: 6, span: 2 },
    { id: 'vini-tipologia', title: 'Vini per tipologia', type: 'pie', entity: 'vini-cantina', groupBy: 'tipologia', span: 2 },
    { id: 'ordini-canale', title: 'Ordini per canale', type: 'bar', entity: 'ordini-vino', groupBy: 'canale', span: 2 },
    { id: 'controlli-vasche', title: 'Prossimi controlli in cantina', type: 'list', entity: 'vasche-botti', filters: [{ field: 'prossimoControllo', op: 'notEmpty' }], sortBy: 'prossimoControllo', limit: 6, span: 2 },
  ],

  documents: [
    { id: 'fattura', name: 'Fattura vendita vino', kind: 'fattura', prefix: 'FT', vatRate: 22 },
    { id: 'ddt', name: 'Documento di trasporto', kind: 'ddt', prefix: 'DDT', vatRate: 22, defaultNotes: 'Trasporto a cura del mittente. Merce viaggiante con DDT.', defaultLines: [{ descrizione: 'Cartone 6 bottiglie 0,75 L', quantita: 10, prezzo: 54 }] },
    { id: 'preventivo-eventi', name: 'Preventivo degustazione per gruppi', kind: 'preventivo', prefix: 'PRV', vatRate: 22, defaultLines: [{ descrizione: 'Visita cantina e degustazione 5 vini (a persona)', quantita: 20, prezzo: 30 }, { descrizione: 'Tagliere salumi e formaggi', quantita: 20, prezzo: 10 }] },
  ],

  automations: [
    { id: 'scorta-vini', name: 'Vino in esaurimento', description: 'Avvisa quando un vino scende sotto la scorta minima di bottiglie.', enabled: true, trigger: { type: 'threshold.below', entity: 'vini-cantina', field: 'bottiglie', thresholdField: 'scortaMinima' }, action: { type: 'notify', message: 'Scorta bassa: {{title}}', level: 'warning' } },
    { id: 'controllo-vasche', name: 'Controllo in cantina', description: 'Ricorda i controlli su vasche e botti nei prossimi 7 giorni.', enabled: true, trigger: { type: 'date.within', entity: 'vasche-botti', field: 'prossimoControllo', days: 7 }, action: { type: 'notify', message: 'Controllo da fare: {{title}}', level: 'info' } },
    { id: 'ordine-spedito', name: 'Ordine spedito', description: 'Notifica quando un ordine viene segnato come spedito.', enabled: false, trigger: { type: 'field.equals', entity: 'ordini-vino', field: 'stato', value: 'Spedito' }, action: { type: 'notify', message: 'Ordine spedito: {{title}}', level: 'success' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Enoteca Il Calice', tipo: 'Azienda', email: 'ordini@ilcalice.example', telefono: '055 2345678', citta: 'Firenze', piva: '05678901234' },
      { id: 'c2', nome: 'Trattoria Da Beppe', tipo: 'Azienda', email: 'info@dabeppe.example', telefono: '0577 123456', citta: 'Siena', piva: '01234567890' },
      { id: 'c3', nome: 'Laura Bianchi', tipo: 'Privato', email: 'laura.bianchi@example.com', telefono: '333 7788665', citta: 'Milano' },
      { id: 'c4', nome: 'Weinhaus Keller GmbH', tipo: 'Azienda', email: 'einkauf@weinhauskeller.example', telefono: '+49 89 1234567', citta: 'Monaco di Baviera' },
      { id: 'c5', nome: 'Stefano Rinaldi', tipo: 'Privato', email: 'stefano.rinaldi@example.com', telefono: '347 3344556', citta: 'Greve in Chianti' },
    ],
    'vini-cantina': [
      { id: 'w1', nome: 'Chianti Classico', tipologia: 'Rosso', denominazione: 'DOCG', annata: 2022, formato: '0,75 L', bottiglie: 2400, scortaMinima: 600, prezzoIngrosso: 9, prezzoPubblico: 16 },
      { id: 'w2', nome: 'Chianti Classico Riserva', tipologia: 'Rosso', denominazione: 'DOCG', annata: 2020, formato: '0,75 L', bottiglie: 380, scortaMinima: 400, prezzoIngrosso: 15, prezzoPubblico: 28 },
      { id: 'w3', nome: 'Toscana Rosso Supertuscan', tipologia: 'Rosso', denominazione: 'IGT', annata: 2021, formato: '1,5 L', bottiglie: 120, scortaMinima: 50, prezzoIngrosso: 38, prezzoPubblico: 70 },
      { id: 'w4', nome: 'Vermentino di Toscana', tipologia: 'Bianco', denominazione: 'IGT', annata: 2024, formato: '0,75 L', bottiglie: 1500, scortaMinima: 300, prezzoIngrosso: 7, prezzoPubblico: 13 },
      { id: 'w5', nome: 'Rosato di Sangiovese', tipologia: 'Rosato', denominazione: 'IGT', annata: 2024, formato: '0,75 L', bottiglie: 640, scortaMinima: 200, prezzoIngrosso: 6.5, prezzoPubblico: 12 },
      { id: 'w6', nome: 'Spumante Brut Metodo Classico', tipologia: 'Spumante', denominazione: 'Vino da tavola', annata: 2021, formato: '0,75 L', bottiglie: 90, scortaMinima: 120, prezzoIngrosso: 14, prezzoPubblico: 25 },
      { id: 'w7', nome: 'Vin Santo del Chianti', tipologia: 'Passito', denominazione: 'DOC', annata: 2017, formato: '0,375 L', bottiglie: 310, scortaMinima: 100, prezzoIngrosso: 16, prezzoPubblico: 30 },
    ],
    'vasche-botti': [
      { id: 'v1', nome: 'Vasca acciaio V1', contenitore: 'Acciaio', vino: 'Sangiovese 2025', capacita: 150, volume: 140, dataInizio: day(-45), prossimoControllo: day(2), stato: 'In fermentazione' },
      { id: 'v2', nome: 'Vasca acciaio V2', contenitore: 'Acciaio', vino: 'Vermentino 2025', capacita: 80, volume: 75, dataInizio: day(-50), prossimoControllo: day(5), stato: 'In affinamento' },
      { id: 'v3', nome: 'Barrique B07', contenitore: 'Barrique', vino: 'Supertuscan 2024', capacita: 2.25, volume: 2.25, dataInizio: day(-300), prossimoControllo: day(10), stato: 'In affinamento' },
      { id: 'v4', nome: 'Botte grande G2', contenitore: 'Botte grande', vino: 'Chianti Classico Riserva 2023', capacita: 30, volume: 28, dataInizio: day(-500), prossimoControllo: day(1), stato: 'Pronto per imbottigliare' },
      { id: 'v5', nome: 'Anfora A1', contenitore: 'Anfora', vino: 'Trebbiano macerato 2025', capacita: 8, volume: 7.5, dataInizio: day(-40), prossimoControllo: day(14), stato: 'In fermentazione' },
      { id: 'v6', nome: 'Vasca cemento C1', contenitore: 'Cemento', capacita: 100, volume: 0, stato: 'Vuota' },
    ],
    'ordini-vino': [
      { id: 'o1', titolo: 'Riassortimento enoteca', cliente: 'c1', data: day(-1), canale: 'Enoteca', bottiglie: 120, importo: 1260, stato: 'In preparazione' },
      { id: 'o2', titolo: 'Carta vini inverno', cliente: 'c2', data: day(-3), canale: 'Ristorazione', bottiglie: 60, importo: 690, stato: 'Spedito' },
      { id: 'o3', titolo: 'Regali di Natale', cliente: 'c3', data: day(0), canale: 'Online', bottiglie: 18, importo: 342, stato: 'Ricevuto' },
      { id: 'o4', titolo: 'Ordine export pallet', cliente: 'c4', data: day(-6), canale: 'Export', bottiglie: 600, importo: 6300, stato: 'In preparazione', note: 'Pallet EUR, documenti accise da preparare.' },
      { id: 'o5', titolo: 'Acquisto dopo degustazione', cliente: 'c5', data: day(-10), canale: 'Privato', bottiglie: 12, importo: 228, stato: 'Consegnato' },
      { id: 'o6', titolo: 'Magnum per evento', cliente: 'c1', data: day(-15), canale: 'Enoteca', bottiglie: 24, importo: 912, stato: 'Consegnato' },
    ],
    'visite-degustazioni': [
      { id: 'g1', titolo: 'Degustazione coppia Bianchi', cliente: 'c3', data: at(0, '11:00'), pacchetto: 'Premium (5 vini)', persone: 2, prezzoPersona: 30, lingua: 'Italiano', stato: 'Confermata' },
      { id: 'g2', titolo: 'Gruppo turisti tedeschi', cliente: 'c4', data: at(0, '15:30'), pacchetto: 'Classica (3 vini)', persone: 12, prezzoPersona: 20, lingua: 'Tedesco', stato: 'Confermata' },
      { id: 'g3', titolo: 'Pranzo in vigna Rinaldi', cliente: 'c5', data: at(2, '12:30'), pacchetto: 'Con pranzo in vigna', persone: 6, prezzoPersona: 65, lingua: 'Italiano', stato: 'Prenotata' },
      { id: 'g4', titolo: 'Visita walk-in', data: at(4, '16:00'), pacchetto: 'Classica (3 vini)', persone: 4, prezzoPersona: 20, lingua: 'Inglese', stato: 'Prenotata' },
      { id: 'g5', titolo: 'Formazione staff Trattoria Da Beppe', cliente: 'c2', data: at(-5, '10:00'), pacchetto: 'Premium (5 vini)', persone: 5, prezzoPersona: 25, lingua: 'Italiano', stato: 'Svolta' },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Ritiro ordine — Enoteca Il Calice', cliente: 'c1', luogo: 'In cantina', data: at(0, '09:00'), durata: 30, operatore: 'Marco', stato: 'Confermato' },
      { id: 'a2', titolo: 'Imbottigliamento Riserva G2', luogo: 'In cantina', data: at(0, '14:00'), durata: 180, operatore: 'Enologo Ferri', stato: 'Confermato' },
      { id: 'a3', titolo: 'Presentazione nuove annate — Da Beppe', cliente: 'c2', luogo: 'Presso il cliente', data: at(0, '18:00'), durata: 60, operatore: 'Marco', stato: 'In attesa' },
      { id: 'a4', titolo: 'Ritiro pallet export — Weinhaus Keller', cliente: 'c4', luogo: 'In cantina', data: at(3, '08:00'), durata: 60, operatore: 'Marco', stato: 'Confermato' },
      { id: 'a5', titolo: 'Fiera vini di Toscana', luogo: 'Fiera / evento', data: at(8, '10:00'), durata: 480, operatore: 'Marco', stato: 'Confermato' },
      { id: 'a6', titolo: 'Consegna Regali di Natale — Bianchi', cliente: 'c3', luogo: 'Presso il cliente', data: at(5, '15:00'), durata: 30, operatore: 'Corriere', stato: 'In attesa' },
    ],
    documenti: [
      { id: 'd1', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura', cliente: 'c2', data: day(-3), stato: 'Inviato', iva: 22, righe: [{ descrizione: 'Chianti Classico DOCG 2022', quantita: 36, prezzo: 9 }, { descrizione: 'Chianti Classico Riserva DOCG 2020', quantita: 24, prezzo: 15 }] },
      { id: 'd2', numero: 'DDT-2026-001', tipo: 'ddt', template: 'ddt', cliente: 'c1', data: day(0), stato: 'Bozza', iva: 22, righe: [{ descrizione: 'Cartone 6 bt Chianti Classico', quantita: 10, prezzo: 54 }, { descrizione: 'Cartone 6 bt Vermentino', quantita: 10, prezzo: 42 }] },
      { id: 'd3', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-eventi', cliente: 'c4', data: day(-12), stato: 'Accettato', iva: 22, righe: [{ descrizione: 'Degustazione 3 vini (a persona)', quantita: 12, prezzo: 20 }] },
    ],
  }),
});
