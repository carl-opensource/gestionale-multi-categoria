import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 🎉 Eventi / Wedding planner — eventi, fornitori, voci di budget e scalette di giornata.
 */
export default defineSector({
  id: 'eventi-wedding',
  name: 'Eventi / Wedding planner',
  emoji: '🎉',
  family: 'creativi-eventi',
  description: 'Organizzatori di eventi e wedding planner: eventi, fornitori, budget con speso e scalette operative.',
  accent: '#be185d',

  entities: [
    {
      key: 'eventi',
      label: 'Evento',
      labelPlural: 'Eventi',
      icon: 'PartyPopper',
      titleField: 'nome',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'nome', label: 'Evento', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', showInList: true },
        { key: 'tipo', label: 'Tipo', type: 'select', options: ['Matrimonio', 'Compleanno', 'Evento aziendale', 'Battesimo / Comunione', 'Laurea'], showInList: true },
        { key: 'data', label: 'Data e ora', type: 'datetime', required: true, showInList: true },
        { key: 'location', label: 'Location', type: 'text' },
        { key: 'invitati', label: 'Invitati', type: 'number', showInList: true },
        { key: 'budget', label: 'Budget', type: 'money', showInList: true },
        { key: 'speso', label: 'Speso', type: 'money', showInList: true },
        { key: 'preparazione', label: 'Preparazione', type: 'number', unit: '%' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Preventivo', 'Confermato', 'In organizzazione', 'Concluso'], default: 'Preventivo', showInList: true },
      ],
    },
    {
      key: 'fornitori',
      label: 'Fornitore',
      labelPlural: 'Fornitori',
      icon: 'Store',
      titleField: 'nome',
      fields: [
        { key: 'nome', label: 'Fornitore', type: 'text', required: true, showInList: true },
        { key: 'categoria', label: 'Categoria', type: 'select', options: ['Catering', 'Fiori e allestimenti', 'Musica / DJ', 'Foto e video', 'Location', 'Abiti e accessori', 'Trasporti'], showInList: true },
        { key: 'referente', label: 'Referente', type: 'text' },
        { key: 'telefono', label: 'Telefono', type: 'phone', showInList: true },
        { key: 'email', label: 'Email', type: 'email', showInList: true },
        { key: 'valutazione', label: 'Valutazione (1-5)', type: 'number', showInList: true },
      ],
    },
    {
      key: 'voci-budget',
      label: 'Voce di budget',
      labelPlural: 'Budget',
      icon: 'Wallet',
      titleField: 'voce',
      statusField: 'stato',
      dateField: 'scadenza',
      fields: [
        { key: 'voce', label: 'Voce', type: 'text', required: true, showInList: true },
        { key: 'evento', label: 'Evento', type: 'relation', relation: 'eventi', showInList: true },
        { key: 'fornitore', label: 'Fornitore', type: 'relation', relation: 'fornitori', showInList: true },
        { key: 'importo', label: 'Importo', type: 'money', required: true, showInList: true },
        { key: 'scadenza', label: 'Scadenza pagamento', type: 'date', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Preventivato', 'Acconto versato', 'Saldato'], default: 'Preventivato', showInList: true },
      ],
    },
    {
      key: 'scalette',
      label: 'Momento della scaletta',
      labelPlural: 'Scalette',
      icon: 'ListChecks',
      titleField: 'attivita',
      statusField: 'stato',
      dateField: 'orario',
      fields: [
        { key: 'attivita', label: 'Attività', type: 'text', required: true, showInList: true },
        { key: 'evento', label: 'Evento', type: 'relation', relation: 'eventi', showInList: true },
        { key: 'orario', label: 'Orario', type: 'datetime', required: true, showInList: true },
        { key: 'responsabile', label: 'Responsabile', type: 'text', showInList: true },
        { key: 'note', label: 'Note', type: 'textarea' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Da fare', 'In corso', 'Fatto'], default: 'Da fare', showInList: true },
      ],
    },
  ],

  agendaSources: [
    { entity: 'eventi', dateField: 'data' },
    { entity: 'scalette', dateField: 'orario' },
    { entity: 'voci-budget', dateField: 'scadenza' },
    { entity: 'appuntamenti', dateField: 'data' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'eventi' },
    { id: 'fornitori' },
    { id: 'voci-budget' },
    { id: 'scalette' },
    { id: 'clienti' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'eventi-prossimi', title: 'Eventi in programma', type: 'kpi', entity: 'eventi', metric: 'count', filters: [{ field: 'data', op: 'future' }], icon: 'PartyPopper' },
    { id: 'budget-totale', title: 'Budget totale gestito', type: 'kpi', entity: 'eventi', metric: 'sum', field: 'budget', format: 'money', icon: 'Wallet' },
    { id: 'speso-totale', title: 'Speso finora', type: 'kpi', entity: 'eventi', metric: 'sum', field: 'speso', format: 'money', icon: 'Banknote' },
    { id: 'pagamenti-aperti', title: 'Pagamenti fornitori da saldare', type: 'kpi', entity: 'voci-budget', metric: 'count', filters: [{ field: 'stato', op: 'neq', value: 'Saldato' }], icon: 'HandCoins' },
    { id: 'prossimi-eventi', title: 'Prossimi eventi', type: 'list', entity: 'eventi', filters: [{ field: 'data', op: 'future' }], sortBy: 'data', limit: 6, span: 2 },
    { id: 'eventi-tipo', title: 'Eventi per tipo', type: 'pie', entity: 'eventi', groupBy: 'tipo', span: 2 },
    { id: 'fornitori-categoria', title: 'Fornitori per categoria', type: 'bar', entity: 'fornitori', groupBy: 'categoria', span: 2 },
    { id: 'preparazione-eventi', title: 'Preparazione eventi', type: 'progress', entity: 'eventi', field: 'preparazione', filters: [{ field: 'data', op: 'future' }], limit: 5, span: 2 },
  ],

  documents: [
    { id: 'preventivo-evento', name: 'Preventivo organizzazione evento', kind: 'preventivo', prefix: 'PRV', vatRate: 22, defaultLines: [{ descrizione: 'Coordinamento e organizzazione evento', quantita: 1, prezzo: 2500 }] },
    { id: 'contratto-evento', name: 'Contratto di servizio', kind: 'contratto', prefix: 'CTR', vatRate: 22 },
    { id: 'fattura', name: 'Fattura', kind: 'fattura', prefix: 'FT', vatRate: 22 },
    { id: 'ordine-fornitore', name: 'Ordine a fornitore', kind: 'ordine', prefix: 'ORD', vatRate: 22 },
  ],

  automations: [
    { id: 'pagamenti-in-scadenza', name: 'Pagamenti fornitori in scadenza', description: 'Avvisa 7 giorni prima della scadenza di un pagamento non saldato.', enabled: true, trigger: { type: 'date.within', entity: 'voci-budget', field: 'scadenza', days: 7, filters: [{ field: 'stato', op: 'neq', value: 'Saldato' }] }, action: { type: 'notify', message: 'Pagamento in scadenza: {{title}}', level: 'warning' } },
    { id: 'evento-imminente', name: 'Evento imminente', description: 'Avvisa 14 giorni prima di un evento.', enabled: true, trigger: { type: 'date.within', entity: 'eventi', field: 'data', days: 14 }, action: { type: 'notify', message: 'Evento tra poco: {{title}}', level: 'info' } },
    { id: 'preventivi-senza-risposta', name: 'Preventivi senza risposta', description: 'Eventi ancora in stato Preventivo da oltre 10 giorni.', enabled: false, trigger: { type: 'record.stale', entity: 'eventi', dateField: 'data', days: 10, filters: [{ field: 'stato', op: 'eq', value: 'Preventivo' }] }, action: { type: 'notify', message: 'Preventivo da sollecitare: {{title}}', level: 'info' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Giulia Moretti e Andrea Villa', tipo: 'Privato', email: 'giulia.andrea@example.com', telefono: '339 8801122', citta: 'Verona' },
      { id: 'c2', nome: 'Vinicola Tenuta Rossetti', tipo: 'Azienda', email: 'marketing@tenutarossetti.example', telefono: '045 7701234', citta: 'Soave', piva: '05678901234' },
      { id: 'c3', nome: 'Famiglia Ferrara', tipo: 'Privato', email: 'ferrara.famiglia@example.com', telefono: '347 3322110', citta: 'Vicenza' },
      { id: 'c4', nome: 'Software Lab S.r.l.', tipo: 'Azienda', email: 'hr@softwarelab.example', telefono: '045 8812345', citta: 'Verona', piva: '05678901245' },
      { id: 'c5', nome: 'Marta Zanini', tipo: 'Privato', email: 'marta.zanini@example.com', telefono: '328 5566778', citta: 'Padova' },
    ],
    eventi: [
      { id: 'e1', nome: 'Matrimonio Moretti - Villa', cliente: 'c1', tipo: 'Matrimonio', data: at(45, '15:30'), location: 'Villa Tre Querce, Lazise', invitati: 110, budget: 32000, speso: 14500, preparazione: 55, stato: 'In organizzazione' },
      { id: 'e2', nome: 'Cena di gala 20 anni Tenuta Rossetti', cliente: 'c2', tipo: 'Evento aziendale', data: at(12, '20:00'), location: 'Cantina storica, Soave', invitati: 80, budget: 18000, speso: 12800, preparazione: 80, stato: 'In organizzazione' },
      { id: 'e3', nome: 'Battesimo Sofia Ferrara', cliente: 'c3', tipo: 'Battesimo / Comunione', data: at(25, '12:30'), location: 'Agriturismo Colle Verde', invitati: 45, budget: 5500, speso: 1200, preparazione: 30, stato: 'Confermato' },
      { id: 'e4', nome: 'Team building annuale Software Lab', cliente: 'c4', tipo: 'Evento aziendale', data: at(70, '09:00'), location: 'Lago di Garda', invitati: 60, budget: 14000, speso: 0, preparazione: 5, stato: 'Preventivo' },
      { id: 'e5', nome: 'Festa dei 50 anni di Marta', cliente: 'c5', tipo: 'Compleanno', data: at(-14, '19:30'), location: 'Terrazza sul Brenta, Padova', invitati: 70, budget: 6500, speso: 6300, preparazione: 100, stato: 'Concluso' },
    ],
    fornitori: [
      { id: 'f1', nome: 'Delizie del Garda Catering', categoria: 'Catering', referente: 'Paolo Zorzi', telefono: '045 6401122', email: 'info@delizie.example', valutazione: 5 },
      { id: 'f2', nome: 'Fiori & Fantasia', categoria: 'Fiori e allestimenti', referente: 'Anna Bellotti', telefono: '045 5502233', email: 'ordini@fiorifantasia.example', valutazione: 4 },
      { id: 'f3', nome: 'DJ Marco Soundlab', categoria: 'Musica / DJ', referente: 'Marco Lenzi', telefono: '333 9900112', email: 'booking@soundlab.example', valutazione: 5 },
      { id: 'f4', nome: 'Studio Fotografico Luce', categoria: 'Foto e video', referente: 'Elisa Gatti', telefono: '347 1100223', email: 'studio@fotoluce.example', valutazione: 5 },
      { id: 'f5', nome: 'Villa Tre Querce', categoria: 'Location', referente: 'Direzione eventi', telefono: '045 7580011', email: 'eventi@trequerce.example', valutazione: 4 },
      { id: 'f6', nome: 'Limousine Garda Service', categoria: 'Trasporti', referente: 'Fabio Ricci', telefono: '348 6677001', email: 'prenota@gardalimo.example', valutazione: 3 },
    ],
    'voci-budget': [
      { id: 'b1', voce: 'Affitto villa e allestimento sala', evento: 'e1', fornitore: 'f5', importo: 9000, scadenza: day(5), stato: 'Acconto versato' },
      { id: 'b2', voce: 'Catering 110 coperti', evento: 'e1', fornitore: 'f1', importo: 11000, scadenza: day(30), stato: 'Preventivato' },
      { id: 'b3', voce: 'Addobbi floreali cerimonia', evento: 'e1', fornitore: 'f2', importo: 2800, scadenza: day(38), stato: 'Preventivato' },
      { id: 'b4', voce: 'Servizio fotografico e video', evento: 'e1', fornitore: 'f4', importo: 2400, scadenza: day(-3), stato: 'Acconto versato' },
      { id: 'b5', voce: 'Catering cena di gala', evento: 'e2', fornitore: 'f1', importo: 7200, scadenza: day(6), stato: 'Acconto versato' },
      { id: 'b6', voce: 'DJ e impianto audio', evento: 'e2', fornitore: 'f3', importo: 1200, scadenza: day(-5), stato: 'Saldato' },
      { id: 'b7', voce: 'Navetta ospiti', evento: 'e3', fornitore: 'f6', importo: 650, scadenza: day(20), stato: 'Preventivato' },
    ],
    scalette: [
      { id: 's1', attivita: 'Arrivo allestitori in cantina', evento: 'e2', orario: at(12, '12:00'), responsabile: 'Chiara (coordinatrice)', stato: 'Da fare' },
      { id: 's2', attivita: 'Prova audio e luci', evento: 'e2', orario: at(12, '16:30'), responsabile: 'DJ Marco', stato: 'Da fare' },
      { id: 's3', attivita: 'Accoglienza ospiti e aperitivo', evento: 'e2', orario: at(12, '19:30'), responsabile: 'Delizie del Garda', stato: 'Da fare' },
      { id: 's4', attivita: 'Sopralluogo finale villa con sposi', evento: 'e1', orario: at(20, '11:00'), responsabile: 'Chiara (coordinatrice)', stato: 'Da fare' },
      { id: 's5', attivita: 'Conferma tableau e piano tavoli', evento: 'e1', orario: at(3, '10:00'), responsabile: 'Luca (assistente)', stato: 'In corso' },
      { id: 's6', attivita: 'Smontaggio e consegna location', evento: 'e5', orario: at(-14, '23:30'), responsabile: 'Luca (assistente)', stato: 'Fatto' },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Degustazione menu matrimonio', cliente: 'c1', data: at(8, '17:00'), durata: 120, stato: 'Confermato' },
      { id: 'a2', titolo: 'Colloquio conoscitivo team building', cliente: 'c4', data: at(2, '11:00'), durata: 60, stato: 'In attesa' },
      { id: 'a3', titolo: 'Revisione finale festa 50 anni', cliente: 'c5', data: at(-16, '18:00'), durata: 45, stato: 'Completato' },
    ],
    documenti: [
      { id: 'd1', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-evento', cliente: 'c4', data: day(-3), stato: 'Inviato', iva: 22, righe: [{ descrizione: 'Organizzazione team building (coordinamento)', quantita: 1, prezzo: 3500 }, { descrizione: 'Gestione fornitori e logistica', quantita: 1, prezzo: 1800 }] },
      { id: 'd2', numero: 'CTR-2026-001', tipo: 'contratto', template: 'contratto-evento', cliente: 'c1', data: day(-60), stato: 'Accettato', iva: 22, righe: [{ descrizione: 'Wedding planning completo', quantita: 1, prezzo: 4800 }] },
      { id: 'd3', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura', cliente: 'c5', data: day(-10), stato: 'Pagato', iva: 22, righe: [{ descrizione: 'Organizzazione festa 50 anni', quantita: 1, prezzo: 1200 }] },
    ],
  }),
});
