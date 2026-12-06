import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 🍷 Enoteche e vinerie — cantina, degustazioni, mescita e ordini alle cantine.
 */
export default defineSector({
  id: 'enoteche',
  name: 'Enoteche e vinerie',
  emoji: '🍷',
  family: 'commercio',
  description: 'Enoteche, vinerie e wine bar: bottiglie in cantina, serate di degustazione, incassi della mescita e ordini ai produttori.',
  accent: '#7f1d1d',

  entities: [
    {
      key: 'cantina-vini',
      label: 'Etichetta',
      labelPlural: 'Cantina',
      icon: 'Wine',
      titleField: 'nome',
      fields: [
        { key: 'nome', label: 'Vino', type: 'text', required: true, showInList: true },
        { key: 'produttore', label: 'Produttore', type: 'text', showInList: true },
        { key: 'tipologia', label: 'Tipologia', type: 'select', options: ['Rosso', 'Bianco', 'Rosato', 'Bollicine', 'Dolce / Passito'], showInList: true },
        { key: 'regione', label: 'Regione', type: 'select', options: ['Piemonte', 'Veneto', 'Toscana', 'Friuli Venezia Giulia', 'Lombardia', 'Sicilia', 'Puglia', 'Campania', 'Estero'], showInList: true },
        { key: 'annata', label: 'Annata', type: 'number' },
        { key: 'bottiglie', label: 'Bottiglie', type: 'number', unit: 'bt', showInList: true },
        { key: 'scortaMinima', label: 'Scorta minima', type: 'number', unit: 'bt' },
        { key: 'prezzoScaffale', label: 'Prezzo a scaffale', type: 'money', required: true, showInList: true },
        { key: 'prezzoCalice', label: 'Prezzo al calice', type: 'money' },
        { key: 'ubicazione', label: 'Posizione in cantina', type: 'text', placeholder: 'Es. Scaffale B3' },
      ],
    },
    {
      key: 'degustazioni',
      label: 'Degustazione',
      labelPlural: 'Degustazioni',
      icon: 'Grape',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'titolo', label: 'Serata', type: 'text', required: true, showInList: true },
        { key: 'data', label: 'Data e ora', type: 'datetime', required: true, showInList: true },
        { key: 'tema', label: 'Tema', type: 'textarea', placeholder: 'Es. Verticale di Barolo 2015–2019' },
        { key: 'posti', label: 'Posti disponibili', type: 'number', unit: 'posti', default: 20 },
        { key: 'prenotati', label: 'Prenotati', type: 'number', unit: 'pers.', showInList: true },
        { key: 'prezzo', label: 'Prezzo a persona', type: 'money', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['In programma', 'Al completo', 'Conclusa', 'Annullata'], default: 'In programma', showInList: true },
      ],
    },
    {
      key: 'mescita',
      label: 'Conto mescita',
      labelPlural: 'Mescita',
      icon: 'Receipt',
      titleField: 'descrizione',
      dateField: 'data',
      fields: [
        { key: 'descrizione', label: 'Conto', type: 'text', required: true, showInList: true },
        { key: 'data', label: 'Data e ora', type: 'datetime', required: true, showInList: true },
        { key: 'tavolo', label: 'Tavolo / banco', type: 'text', showInList: true },
        { key: 'calici', label: 'Calici serviti', type: 'number', unit: 'calici' },
        { key: 'importo', label: 'Importo', type: 'money', required: true, showInList: true },
        { key: 'metodo', label: 'Pagamento', type: 'select', options: ['Contanti', 'Carta', 'Satispay'], default: 'Carta', showInList: true },
      ],
    },
    {
      key: 'ordini-cantine',
      label: 'Ordine al produttore',
      labelPlural: 'Ordini ai produttori',
      icon: 'Truck',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'consegnaPrevista',
      fields: [
        { key: 'titolo', label: 'Ordine', type: 'text', required: true, showInList: true },
        { key: 'produttore', label: 'Produttore / distributore', type: 'text', required: true, showInList: true },
        { key: 'dataOrdine', label: 'Data ordine', type: 'date' },
        { key: 'consegnaPrevista', label: 'Consegna prevista', type: 'date', showInList: true },
        { key: 'casse', label: 'Casse', type: 'number', unit: 'casse' },
        { key: 'importo', label: 'Importo', type: 'money', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Da inviare', 'Inviato', 'Consegnato'], default: 'Da inviare', showInList: true },
      ],
    },
  ],

  coreEntities: {
    appuntamenti: {
      label: 'Prenotazione',
      labelPlural: 'Prenotazioni',
      extraFields: [
        { key: 'persone', label: 'Persone', type: 'number', unit: 'pers.', default: 2, showInList: true },
        { key: 'degustazione', label: 'Degustazione', type: 'relation', relation: 'degustazioni' },
      ],
    },
  },

  agendaSources: [
    { entity: 'appuntamenti', dateField: 'data' },
    { entity: 'degustazioni', dateField: 'data' },
    { entity: 'ordini-cantine', dateField: 'consegnaPrevista' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'cantina-vini', label: 'Cantina' },
    { id: 'degustazioni' },
    { id: 'appuntamenti', label: 'Prenotazioni tavoli' },
    { id: 'mescita' },
    { id: 'ordini-cantine' },
    { id: 'clienti' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'prenotazioni-oggi', title: 'Prenotazioni oggi', type: 'kpi', entity: 'appuntamenti', metric: 'count', filters: [{ field: 'data', op: 'today' }], icon: 'CalendarCheck' },
    { id: 'mescita-oggi', title: 'Incasso mescita oggi', type: 'kpi', entity: 'mescita', metric: 'sum', field: 'importo', format: 'money', filters: [{ field: 'data', op: 'today' }], icon: 'Euro' },
    { id: 'bottiglie-tot', title: 'Bottiglie in cantina', type: 'kpi', entity: 'cantina-vini', metric: 'sum', field: 'bottiglie', icon: 'Wine' },
    { id: 'degustazioni-future', title: 'Degustazioni in programma', type: 'kpi', entity: 'degustazioni', metric: 'count', filters: [{ field: 'data', op: 'future' }], icon: 'Grape' },
    { id: 'prossime-degustazioni', title: 'Prossime degustazioni', type: 'list', entity: 'degustazioni', filters: [{ field: 'data', op: 'future' }], sortBy: 'data', limit: 5, span: 2 },
    { id: 'vini-tipologia', title: 'Etichette per tipologia', type: 'pie', entity: 'cantina-vini', groupBy: 'tipologia', span: 2 },
    { id: 'vini-regione', title: 'Etichette per regione', type: 'bar', entity: 'cantina-vini', groupBy: 'regione', span: 2 },
    { id: 'ultimi-conti', title: 'Ultimi conti di mescita', type: 'list', entity: 'mescita', sortBy: '-data', limit: 6, span: 2 },
  ],

  documents: [
    { id: 'ricevuta-mescita', name: 'Ricevuta mescita', kind: 'ricevuta', prefix: 'RIC', vatRate: 10, defaultLines: [{ descrizione: 'Calice di vino', quantita: 2, prezzo: 7 }, { descrizione: 'Tagliere salumi e formaggi', quantita: 1, prezzo: 16 }] },
    { id: 'fattura', name: 'Fattura vendita bottiglie', kind: 'fattura', prefix: 'FT', vatRate: 22 },
    { id: 'preventivo-evento', name: 'Preventivo degustazione privata', kind: 'preventivo', prefix: 'PRV', vatRate: 10, defaultLines: [{ descrizione: 'Degustazione guidata 4 vini con abbinamenti', quantita: 15, prezzo: 35 }] },
  ],

  automations: [
    { id: 'scorta-vini', name: 'Etichetta in esaurimento', description: 'Avvisa quando le bottiglie di un vino scendono sotto la scorta minima.', enabled: true, trigger: { type: 'threshold.below', entity: 'cantina-vini', field: 'bottiglie', thresholdField: 'scortaMinima' }, action: { type: 'notify', message: 'Riordinare: {{title}}', level: 'warning' } },
    { id: 'degustazione-vicina', name: 'Degustazione in arrivo', description: 'Promemoria 3 giorni prima di una degustazione per confermare vini e prenotati.', enabled: true, trigger: { type: 'date.within', entity: 'degustazioni', field: 'data', days: 3, filters: [{ field: 'stato', op: 'neq', value: 'Annullata' }] }, action: { type: 'notify', message: 'Degustazione tra pochi giorni: {{title}}', level: 'info' } },
    { id: 'consegna-cantina', name: 'Ordine consegnato', description: 'Notifica quando un ordine a un produttore viene segnato come consegnato, per caricare le bottiglie.', enabled: false, trigger: { type: 'field.equals', entity: 'ordini-cantine', field: 'stato', value: 'Consegnato' }, action: { type: 'notify', message: 'Merce arrivata, aggiornare la cantina: {{title}}', level: 'success' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Roberto Ferraris', tipo: 'Privato', email: 'roberto.ferraris@example.com', telefono: '335 1122445', citta: 'Asti' },
      { id: 'c2', nome: 'Alessia Martini', tipo: 'Privato', email: 'alessia.martini@example.com', telefono: '348 7766554', citta: 'Alba' },
      { id: 'c3', nome: 'Giuseppe Lombardo', tipo: 'Privato', telefono: '329 3344556', citta: 'Bra' },
      { id: 'c4', nome: 'Studio Associato Gallo & Rinaldi', tipo: 'Azienda', email: 'segreteria@gallorinaldi.example', telefono: '0173 445566', citta: 'Alba', piva: '03456789012' },
      { id: 'c5', nome: 'Martina Villa', tipo: 'Privato', email: 'martina.villa@example.com', telefono: '340 9988112', citta: 'Torino' },
    ],
    'cantina-vini': [
      { id: 'v1', nome: 'Barolo DOCG 2019', produttore: 'Cantina Colle Alto', tipologia: 'Rosso', regione: 'Piemonte', annata: 2019, bottiglie: 18, scortaMinima: 6, prezzoScaffale: 42, ubicazione: 'Scaffale A1' },
      { id: 'v2', nome: 'Barbera d\'Asti Superiore 2021', produttore: 'Tenuta San Lorenzo', tipologia: 'Rosso', regione: 'Piemonte', annata: 2021, bottiglie: 36, scortaMinima: 12, prezzoScaffale: 16, prezzoCalice: 6, ubicazione: 'Scaffale A3' },
      { id: 'v3', nome: 'Soave Classico 2023', produttore: 'Corte dei Gelsi', tipologia: 'Bianco', regione: 'Veneto', annata: 2023, bottiglie: 24, scortaMinima: 10, prezzoScaffale: 13, prezzoCalice: 5, ubicazione: 'Frigo 1' },
      { id: 'v4', nome: 'Franciacorta Brut', produttore: 'Cascina dei Ronchi', tipologia: 'Bollicine', regione: 'Lombardia', bottiglie: 4, scortaMinima: 8, prezzoScaffale: 28, prezzoCalice: 8, ubicazione: 'Frigo 2' },
      { id: 'v5', nome: 'Chianti Classico 2020', produttore: 'Podere Le Querce', tipologia: 'Rosso', regione: 'Toscana', annata: 2020, bottiglie: 30, scortaMinima: 10, prezzoScaffale: 19, prezzoCalice: 6.5, ubicazione: 'Scaffale B2' },
      { id: 'v6', nome: 'Friulano 2023', produttore: 'Vigne di Ponente', tipologia: 'Bianco', regione: 'Friuli Venezia Giulia', annata: 2023, bottiglie: 15, scortaMinima: 6, prezzoScaffale: 15, prezzoCalice: 5.5, ubicazione: 'Frigo 1' },
      { id: 'v7', nome: 'Etna Rosato 2023', produttore: 'Terre del Vulcano', tipologia: 'Rosato', regione: 'Sicilia', annata: 2023, bottiglie: 12, scortaMinima: 4, prezzoScaffale: 18, prezzoCalice: 6, ubicazione: 'Frigo 2' },
      { id: 'v8', nome: 'Moscato d\'Asti 2024', produttore: 'Tenuta San Lorenzo', tipologia: 'Dolce / Passito', regione: 'Piemonte', annata: 2024, bottiglie: 3, scortaMinima: 6, prezzoScaffale: 12, prezzoCalice: 5, ubicazione: 'Frigo 2' },
    ],
    degustazioni: [
      { id: 'g1', titolo: 'Nebbiolo a confronto', data: at(-6, '20:30'), tema: 'Barolo, Barbaresco e Roero a confronto', posti: 20, prenotati: 18, prezzo: 35, stato: 'Conclusa' },
      { id: 'g2', titolo: 'Bollicine italiane', data: at(2, '20:30'), tema: 'Franciacorta, Trento DOC e Prosecco di Valdobbiadene', posti: 20, prenotati: 20, prezzo: 30, stato: 'Al completo' },
      { id: 'g3', titolo: 'Vini dell\'Etna', data: at(9, '20:30'), tema: 'Quattro vini vulcanici con abbinamenti', posti: 16, prenotati: 9, prezzo: 32, stato: 'In programma' },
      { id: 'g4', titolo: 'Bianchi del Nord-Est', data: at(16, '20:00'), tema: 'Soave, Friulano e Ribolla Gialla', posti: 20, prenotati: 4, prezzo: 28, stato: 'In programma' },
      { id: 'g5', titolo: 'Vini dolci e cioccolato', data: at(23, '20:30'), tema: 'Passiti e Moscato in abbinamento al cioccolato', posti: 18, prenotati: 0, prezzo: 30, stato: 'In programma' },
    ],
    mescita: [
      { id: 'm1', descrizione: 'Aperitivo tavolo 3', data: at(0, '18:40'), tavolo: 'Tavolo 3', calici: 4, importo: 38, metodo: 'Carta' },
      { id: 'm2', descrizione: 'Calici al banco', data: at(0, '19:10'), tavolo: 'Banco', calici: 2, importo: 12, metodo: 'Contanti' },
      { id: 'm3', descrizione: 'Cena tavolo 5', data: at(0, '21:30'), tavolo: 'Tavolo 5', calici: 6, importo: 86, metodo: 'Satispay' },
      { id: 'm4', descrizione: 'Aperitivo tavolo 1', data: at(-1, '19:00'), tavolo: 'Tavolo 1', calici: 3, importo: 29, metodo: 'Carta' },
      { id: 'm5', descrizione: 'Bottiglia Chianti tavolo 2', data: at(-1, '21:15'), tavolo: 'Tavolo 2', calici: 0, importo: 44, metodo: 'Carta' },
      { id: 'm6', descrizione: 'Calici al banco', data: at(-2, '18:30'), tavolo: 'Banco', calici: 5, importo: 31, metodo: 'Contanti' },
    ],
    'ordini-cantine': [
      { id: 'o1', titolo: 'Riassortimento Franciacorta', produttore: 'Cascina dei Ronchi', dataOrdine: day(-3), consegnaPrevista: day(2), casse: 3, importo: 324, stato: 'Inviato' },
      { id: 'o2', titolo: 'Moscato per le feste', produttore: 'Tenuta San Lorenzo', dataOrdine: day(0), consegnaPrevista: day(5), casse: 4, importo: 168, stato: 'Da inviare' },
      { id: 'o3', titolo: 'Vini dell\'Etna per degustazione', produttore: 'Terre del Vulcano', dataOrdine: day(-5), consegnaPrevista: day(4), casse: 2, importo: 260, stato: 'Inviato' },
      { id: 'o4', titolo: 'Barolo 2019', produttore: 'Cantina Colle Alto', dataOrdine: day(-20), consegnaPrevista: day(-12), casse: 3, importo: 504, stato: 'Consegnato' },
      { id: 'o5', titolo: 'Bianchi friulani', produttore: 'Vigne di Ponente', dataOrdine: day(-15), consegnaPrevista: day(-8), casse: 2, importo: 132, stato: 'Consegnato' },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Tavolo Ferraris', cliente: 'c1', data: at(0, '19:30'), durata: 120, persone: 4, stato: 'Confermato' },
      { id: 'a2', titolo: 'Tavolo Martini', cliente: 'c2', data: at(0, '20:00'), durata: 90, persone: 2, stato: 'Confermato' },
      { id: 'a3', titolo: 'Aperitivo aziendale Gallo & Rinaldi', cliente: 'c4', data: at(0, '18:30'), durata: 120, persone: 10, stato: 'Confermato', note: 'Tagliere grande e Barbera.' },
      { id: 'a4', titolo: 'Tavolo Lombardo', cliente: 'c3', data: at(0, '21:00'), durata: 90, persone: 3, stato: 'In attesa' },
      { id: 'a5', titolo: 'Degustazione bollicine — Villa', cliente: 'c5', data: at(2, '20:30'), durata: 150, persone: 2, degustazione: 'g2', stato: 'Confermato' },
      { id: 'a6', titolo: 'Degustazione Etna — Ferraris', cliente: 'c1', data: at(9, '20:30'), durata: 150, persone: 2, degustazione: 'g3', stato: 'Confermato' },
      { id: 'a7', titolo: 'Tavolo Martini', cliente: 'c2', data: at(-3, '20:00'), durata: 90, persone: 2, stato: 'Completato' },
    ],
    documenti: [
      { id: 'd1', numero: 'RIC-2026-001', tipo: 'ricevuta', template: 'ricevuta-mescita', cliente: 'c1', data: day(-1), stato: 'Pagato', iva: 10, righe: [{ descrizione: 'Calice Barbera d\'Asti', quantita: 3, prezzo: 6 }, { descrizione: 'Tagliere salumi e formaggi', quantita: 1, prezzo: 16 }] },
      { id: 'd2', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura', cliente: 'c4', data: day(-10), stato: 'Pagato', iva: 22, righe: [{ descrizione: 'Barolo DOCG 2019 — confezione regalo', quantita: 12, prezzo: 42 }] },
      { id: 'd3', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-evento', cliente: 'c4', data: day(-2), stato: 'Inviato', iva: 10, righe: [{ descrizione: 'Degustazione guidata 4 vini con abbinamenti', quantita: 15, prezzo: 35 }] },
    ],
  }),
});
