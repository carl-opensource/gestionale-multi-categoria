import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 🍽️ Catering e banqueting — eventi, proposte di menu, personale di sala e attrezzature.
 */
export default defineSector({
  id: 'catering',
  name: 'Catering e banqueting',
  emoji: '🍽️',
  family: 'ospitalita',
  description: 'Catering e banqueting per matrimoni, aziende e feste private: eventi, menu proposti, personale di servizio, attrezzature e preventivi.',
  accent: '#9f1239',

  entities: [
    {
      key: 'eventi-catering',
      label: 'Evento',
      labelPlural: 'Eventi catering',
      icon: 'PartyPopper',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'titolo', label: 'Evento', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'tipo', label: 'Tipo di evento', type: 'select', options: ['Matrimonio', 'Evento aziendale', 'Comunione / battesimo', 'Compleanno', 'Coffee break', 'Altro'], showInList: true },
        { key: 'data', label: 'Data e ora', type: 'datetime', required: true, showInList: true },
        { key: 'location', label: 'Location', type: 'text', showInList: true },
        { key: 'ospiti', label: 'Ospiti', type: 'number', unit: 'pers.', showInList: true },
        { key: 'menu', label: 'Menu', type: 'relation', relation: 'menu-catering' },
        { key: 'importo', label: 'Importo concordato', type: 'money', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Richiesta', 'Preventivo inviato', 'Confermato', 'Svolto', 'Annullato'], default: 'Richiesta', showInList: true },
      ],
    },
    {
      key: 'menu-catering',
      label: 'Proposta di menu',
      labelPlural: 'Proposte di menu',
      icon: 'ChefHat',
      titleField: 'nome',
      fields: [
        { key: 'nome', label: 'Menu', type: 'text', required: true, showInList: true },
        { key: 'formula', label: 'Formula', type: 'select', options: ['Buffet', 'Servito al tavolo', 'Finger food', 'Coffee break', 'Aperitivo rinforzato'], showInList: true },
        { key: 'prezzoPersona', label: 'Prezzo a persona', type: 'money', required: true, showInList: true },
        { key: 'minimoOspiti', label: 'Minimo ospiti', type: 'number', unit: 'pers.', showInList: true },
        { key: 'portate', label: 'Portate', type: 'textarea' },
        { key: 'opzioniDieta', label: 'Opzioni dietetiche', type: 'text', placeholder: 'Es. vegetariano, senza glutine' },
      ],
    },
    {
      key: 'staff-catering',
      label: 'Collaboratore',
      labelPlural: 'Personale di servizio',
      icon: 'UserRound',
      titleField: 'nome',
      statusField: 'disponibilita',
      fields: [
        { key: 'nome', label: 'Nome', type: 'text', required: true, showInList: true },
        { key: 'ruolo', label: 'Ruolo', type: 'select', options: ['Cuoco', 'Aiuto cuoco', 'Cameriere', 'Barman', 'Maître', 'Autista'], showInList: true },
        { key: 'telefono', label: 'Telefono', type: 'phone', showInList: true },
        { key: 'tariffaOraria', label: 'Tariffa oraria', type: 'money', showInList: true },
        { key: 'disponibilita', label: 'Disponibilità', type: 'select', options: ['Disponibile', 'Impegnato', 'In ferie'], default: 'Disponibile', showInList: true },
      ],
    },
    {
      key: 'attrezzature-catering',
      label: 'Attrezzatura',
      labelPlural: 'Attrezzature',
      icon: 'Boxes',
      titleField: 'nome',
      fields: [
        { key: 'nome', label: 'Attrezzatura', type: 'text', required: true, showInList: true },
        { key: 'categoria', label: 'Categoria', type: 'select', options: ['Stoviglie', 'Bicchieri', 'Tovagliato', 'Arredi', 'Cucina mobile'], showInList: true },
        { key: 'quantita', label: 'Disponibili', type: 'number', unit: 'pz', showInList: true },
        { key: 'quantitaMinima', label: 'Quantità minima', type: 'number', unit: 'pz', showInList: true },
        { key: 'note', label: 'Note', type: 'textarea' },
      ],
    },
  ],

  coreEntities: {
    appuntamenti: {
      label: 'Sopralluogo / degustazione',
      labelPlural: 'Sopralluoghi e degustazioni',
      extraFields: [
        { key: 'tipoIncontro', label: 'Tipo di incontro', type: 'select', options: ['Degustazione', 'Sopralluogo location', 'Riunione organizzativa'], showInList: true },
        { key: 'evento', label: 'Evento', type: 'relation', relation: 'eventi-catering', showInList: true },
      ],
    },
  },

  agendaSources: [
    { entity: 'eventi-catering', dateField: 'data' },
    { entity: 'appuntamenti', dateField: 'data' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'eventi-catering', label: 'Eventi' },
    { id: 'menu-catering', label: 'Menu e proposte' },
    { id: 'staff-catering', label: 'Personale' },
    { id: 'attrezzature-catering' },
    { id: 'appuntamenti', label: 'Sopralluoghi e degustazioni' },
    { id: 'clienti' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'eventi-confermati', title: 'Eventi confermati in arrivo', type: 'kpi', entity: 'eventi-catering', metric: 'count', filters: [{ field: 'data', op: 'future' }, { field: 'stato', op: 'eq', value: 'Confermato' }], icon: 'PartyPopper' },
    { id: 'valore-confermati', title: 'Valore eventi confermati', type: 'kpi', entity: 'eventi-catering', metric: 'sum', field: 'importo', format: 'money', filters: [{ field: 'stato', op: 'eq', value: 'Confermato' }], icon: 'Euro' },
    { id: 'ospiti-30gg', title: 'Ospiti nei prossimi 30 giorni', type: 'kpi', entity: 'eventi-catering', metric: 'sum', field: 'ospiti', filters: [{ field: 'data', op: 'within', value: 30 }], icon: 'Users' },
    { id: 'incontri-oggi', title: 'Degustazioni e sopralluoghi oggi', type: 'kpi', entity: 'appuntamenti', metric: 'count', filters: [{ field: 'data', op: 'today' }], icon: 'CalendarCheck' },
    { id: 'prossimi-eventi', title: 'Prossimi eventi', type: 'list', entity: 'eventi-catering', filters: [{ field: 'data', op: 'future' }], sortBy: 'data', limit: 6, span: 2 },
    { id: 'eventi-tipo', title: 'Eventi per tipo', type: 'pie', entity: 'eventi-catering', groupBy: 'tipo', span: 2 },
    { id: 'eventi-stato', title: 'Eventi per stato', type: 'bar', entity: 'eventi-catering', groupBy: 'stato', span: 2 },
    { id: 'staff-ruolo', title: 'Personale per ruolo', type: 'bar', entity: 'staff-catering', groupBy: 'ruolo', span: 2 },
  ],

  documents: [
    { id: 'preventivo-evento', name: 'Preventivo evento', kind: 'preventivo', prefix: 'PRV', vatRate: 10, defaultNotes: 'Prezzi a persona, servizio e allestimento inclusi. Acconto del 30% alla conferma.', defaultLines: [{ descrizione: 'Menu buffet (a persona)', quantita: 80, prezzo: 38 }, { descrizione: 'Servizio camerieri (a ora)', quantita: 12, prezzo: 25 }] },
    { id: 'contratto-evento', name: 'Contratto di servizio catering', kind: 'contratto', prefix: 'CTR', vatRate: 10 },
    { id: 'fattura-catering', name: 'Fattura', kind: 'fattura', prefix: 'FT', vatRate: 10 },
  ],

  automations: [
    { id: 'evento-imminente', name: 'Evento imminente', description: 'Promemoria per gli eventi confermati nei prossimi 3 giorni (spesa, personale, attrezzature).', enabled: true, trigger: { type: 'date.within', entity: 'eventi-catering', field: 'data', days: 3, filters: [{ field: 'stato', op: 'eq', value: 'Confermato' }] }, action: { type: 'notify', message: 'Preparare l\'evento: {{title}}', level: 'warning' } },
    { id: 'attrezzatura-insufficiente', name: 'Attrezzatura insufficiente', description: 'Avvisa quando un\'attrezzatura scende sotto la quantità minima.', enabled: true, trigger: { type: 'threshold.below', entity: 'attrezzature-catering', field: 'quantita', thresholdField: 'quantitaMinima' }, action: { type: 'notify', message: 'Reintegrare: {{title}}', level: 'warning' } },
    { id: 'evento-confermato', name: 'Evento confermato', description: 'Notifica quando un evento passa a «Confermato».', enabled: false, trigger: { type: 'field.equals', entity: 'eventi-catering', field: 'stato', value: 'Confermato' }, action: { type: 'notify', message: 'Evento confermato: {{title}}', level: 'success' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Martina Colombo e Paolo Serra', tipo: 'Privato', email: 'martina.colombo@example.com', telefono: '340 1234321', citta: 'Bergamo' },
      { id: 'c2', nome: 'Meccanica Orobica S.r.l.', tipo: 'Azienda', email: 'eventi@meccanicaorobica.example', telefono: '035 778899', citta: 'Dalmine', piva: '05678901234' },
      { id: 'c3', nome: 'Federica Villa', tipo: 'Privato', email: 'federica.villa@example.com', telefono: '338 6655221', citta: 'Brescia' },
      { id: 'c4', nome: 'Fondazione Arte Viva', tipo: 'Azienda', email: 'segreteria@arteviva.example', telefono: '02 44556677', citta: 'Milano', piva: '97123450157' },
      { id: 'c5', nome: 'Alessandro Pellegrini', tipo: 'Privato', telefono: '329 4433221', citta: 'Lecco' },
    ],
    'menu-catering': [
      { id: 'm1', nome: 'Menu Nozze Classico', formula: 'Servito al tavolo', prezzoPersona: 85, minimoOspiti: 50, portate: 'Aperitivo di benvenuto, 2 primi, secondo di carne, torta nuziale', opzioniDieta: 'Vegetariano, senza glutine' },
      { id: 'm2', nome: 'Buffet Aziendale', formula: 'Buffet', prezzoPersona: 32, minimoOspiti: 30, portate: 'Antipasti misti, primo caldo, insalate, dolci', opzioniDieta: 'Vegetariano, vegano' },
      { id: 'm3', nome: 'Finger food Inaugurazione', formula: 'Finger food', prezzoPersona: 24, minimoOspiti: 40, portate: '12 assaggi salati, 3 dolci, bevande' },
      { id: 'm4', nome: 'Coffee break Convegno', formula: 'Coffee break', prezzoPersona: 8, minimoOspiti: 20, portate: 'Caffè, succhi, mini brioche, frutta' },
      { id: 'm5', nome: 'Aperitivo in giardino', formula: 'Aperitivo rinforzato', prezzoPersona: 28, minimoOspiti: 25, portate: 'Taglieri, fritti, mini primi, cocktail analcolici', opzioniDieta: 'Vegetariano' },
    ],
    'eventi-catering': [
      { id: 'e1', titolo: 'Matrimonio Colombo–Serra', cliente: 'c1', tipo: 'Matrimonio', data: at(12, '12:30'), location: 'Villa Sant\'Alessandro, Bergamo', ospiti: 120, menu: 'm1', importo: 10200, stato: 'Confermato' },
      { id: 'e2', titolo: 'Cena aziendale di fine anno', cliente: 'c2', tipo: 'Evento aziendale', data: at(4, '20:00'), location: 'Sede Meccanica Orobica, Dalmine', ospiti: 85, menu: 'm2', importo: 2720, stato: 'Confermato' },
      { id: 'e3', titolo: 'Inaugurazione mostra', cliente: 'c4', tipo: 'Evento aziendale', data: at(2, '18:30'), location: 'Fondazione Arte Viva, Milano', ospiti: 60, menu: 'm3', importo: 1440, stato: 'Confermato' },
      { id: 'e4', titolo: 'Comunione di Giulia', cliente: 'c3', tipo: 'Comunione / battesimo', data: at(20, '13:00'), location: 'Agriturismo Le Colline, Brescia', ospiti: 45, menu: 'm5', importo: 1260, stato: 'Preventivo inviato' },
      { id: 'e5', titolo: 'Coffee break convegno', cliente: 'c4', tipo: 'Coffee break', data: at(-6, '10:30'), location: 'Fondazione Arte Viva, Milano', ospiti: 70, menu: 'm4', importo: 560, stato: 'Svolto' },
      { id: 'e6', titolo: '50 anni di Alessandro', cliente: 'c5', tipo: 'Compleanno', data: at(35, '20:00'), location: 'Abitazione privata, Lecco', ospiti: 30, stato: 'Richiesta' },
    ],
    'staff-catering': [
      { id: 's1', nome: 'Giovanni Testa', ruolo: 'Cuoco', telefono: '333 2211445', tariffaOraria: 22, disponibilita: 'Disponibile' },
      { id: 's2', nome: 'Elisa Moretti', ruolo: 'Aiuto cuoco', telefono: '347 5566112', tariffaOraria: 15, disponibilita: 'Disponibile' },
      { id: 's3', nome: 'Davide Sala', ruolo: 'Cameriere', telefono: '348 9988771', tariffaOraria: 13, disponibilita: 'Impegnato' },
      { id: 's4', nome: 'Chiara Longhi', ruolo: 'Cameriere', telefono: '339 1100223', tariffaOraria: 13, disponibilita: 'Disponibile' },
      { id: 's5', nome: 'Nicola Ferri', ruolo: 'Barman', telefono: '320 4455998', tariffaOraria: 16, disponibilita: 'In ferie' },
      { id: 's6', nome: 'Laura Gatti', ruolo: 'Maître', telefono: '366 7788554', tariffaOraria: 20, disponibilita: 'Disponibile' },
    ],
    'attrezzature-catering': [
      { id: 't1', nome: 'Piatti piani in porcellana', categoria: 'Stoviglie', quantita: 220, quantitaMinima: 150 },
      { id: 't2', nome: 'Calici da vino', categoria: 'Bicchieri', quantita: 130, quantitaMinima: 150, note: '20 rotti all\'ultimo evento' },
      { id: 't3', nome: 'Tovaglie rotonde bianche', categoria: 'Tovagliato', quantita: 18, quantitaMinima: 15 },
      { id: 't4', nome: 'Tavoli rotondi 10 posti', categoria: 'Arredi', quantita: 14, quantitaMinima: 12 },
      { id: 't5', nome: 'Scaldavivande a induzione', categoria: 'Cucina mobile', quantita: 5, quantitaMinima: 6 },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Degustazione menu nozze — Colombo/Serra', cliente: 'c1', data: at(0, '11:00'), durata: 90, operatore: 'Giovanni', stato: 'Confermato', tipoIncontro: 'Degustazione', evento: 'e1' },
      { id: 'a2', titolo: 'Sopralluogo sede — Meccanica Orobica', cliente: 'c2', data: at(0, '15:00'), durata: 60, operatore: 'Laura', stato: 'Confermato', tipoIncontro: 'Sopralluogo location', evento: 'e2' },
      { id: 'a3', titolo: 'Riunione organizzativa mostra', cliente: 'c4', data: at(0, '17:30'), durata: 45, operatore: 'Laura', stato: 'In attesa', tipoIncontro: 'Riunione organizzativa', evento: 'e3' },
      { id: 'a4', titolo: 'Degustazione — Villa', cliente: 'c3', data: at(3, '18:00'), durata: 60, operatore: 'Giovanni', stato: 'Confermato', tipoIncontro: 'Degustazione', evento: 'e4' },
      { id: 'a5', titolo: 'Sopralluogo Villa Sant\'Alessandro', cliente: 'c1', data: at(6, '10:00'), durata: 90, operatore: 'Laura', stato: 'Confermato', tipoIncontro: 'Sopralluogo location', evento: 'e1' },
      { id: 'a6', titolo: 'Primo incontro — Pellegrini', cliente: 'c5', data: at(8, '17:00'), durata: 45, operatore: 'Laura', stato: 'In attesa', tipoIncontro: 'Riunione organizzativa', evento: 'e6' },
    ],
    documenti: [
      { id: 'd1', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-evento', cliente: 'c3', data: day(-3), stato: 'Inviato', iva: 10, righe: [{ descrizione: 'Aperitivo in giardino (a persona)', quantita: 45, prezzo: 28 }] },
      { id: 'd2', numero: 'CTR-2026-001', tipo: 'contratto', template: 'contratto-evento', cliente: 'c1', data: day(-45), stato: 'Accettato', iva: 10, righe: [{ descrizione: 'Menu Nozze Classico (a persona)', quantita: 120, prezzo: 85 }] },
      { id: 'd3', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura-catering', cliente: 'c4', data: day(-5), stato: 'Pagato', iva: 10, righe: [{ descrizione: 'Coffee break convegno (a persona)', quantita: 70, prezzo: 8 }] },
    ],
  }),
});
