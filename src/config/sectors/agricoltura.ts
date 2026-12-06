import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 🌱 Agricoltura — appezzamenti, raccolti, trattamenti e vendite per aziende agricole.
 */
export default defineSector({
  id: 'agricoltura',
  name: 'Agricoltura',
  emoji: '🌱',
  family: 'logistica-agricoltura',
  description: 'Aziende agricole: appezzamenti, raccolti, trattamenti in campo e vendite dei prodotti.',
  accent: '#4d7c0f',

  entities: [
    {
      key: 'appezzamenti',
      label: 'Appezzamento',
      labelPlural: 'Appezzamenti',
      icon: 'Map',
      titleField: 'nome',
      statusField: 'stato',
      fields: [
        { key: 'nome', label: 'Appezzamento', type: 'text', required: true, showInList: true },
        { key: 'coltura', label: 'Coltura', type: 'select', options: ['Grano', 'Mais', 'Vite', 'Olivo', 'Ortaggi', 'Frutteto'], showInList: true },
        { key: 'superficie', label: 'Superficie', type: 'number', unit: 'ha', required: true, showInList: true },
        { key: 'stato', label: 'Fase', type: 'select', options: ['A riposo', 'Semina', 'Crescita', 'Raccolta'], default: 'Crescita', showInList: true },
        { key: 'avanzamento', label: 'Avanzamento ciclo', type: 'number', unit: '%', showInList: true },
        { key: 'localita', label: 'Località', type: 'text' },
      ],
    },
    {
      key: 'raccolti',
      label: 'Raccolto',
      labelPlural: 'Raccolti',
      icon: 'Wheat',
      titleField: 'prodotto',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'prodotto', label: 'Prodotto', type: 'text', required: true, showInList: true },
        { key: 'appezzamento', label: 'Appezzamento', type: 'relation', relation: 'appezzamenti', showInList: true },
        { key: 'data', label: 'Data raccolta', type: 'date', required: true, showInList: true },
        { key: 'quantita', label: 'Quantità', type: 'number', unit: 'q.li', showInList: true },
        { key: 'destinazione', label: 'Destinazione', type: 'select', options: ['Vendita diretta', 'Cooperativa', 'Frantoio / Cantina', 'Autoconsumo'] },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Previsto', 'In corso', 'Completato'], default: 'Previsto', showInList: true },
      ],
    },
    {
      key: 'trattamenti',
      label: 'Trattamento',
      labelPlural: 'Trattamenti',
      icon: 'SprayCan',
      titleField: 'descrizione',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'descrizione', label: 'Trattamento', type: 'text', required: true, showInList: true },
        { key: 'appezzamento', label: 'Appezzamento', type: 'relation', relation: 'appezzamenti', showInList: true },
        { key: 'tipo', label: 'Tipo', type: 'select', options: ['Fitosanitario', 'Concimazione', 'Irrigazione', 'Diserbo'], showInList: true },
        { key: 'data', label: 'Data', type: 'date', required: true, showInList: true },
        { key: 'prodotto', label: 'Prodotto utilizzato', type: 'text' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Programmato', 'Eseguito', 'Rimandato'], default: 'Programmato', showInList: true },
      ],
    },
    {
      key: 'vendite-agricole',
      label: 'Vendita',
      labelPlural: 'Vendite',
      icon: 'ShoppingCart',
      titleField: 'descrizione',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'descrizione', label: 'Descrizione', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', showInList: true },
        { key: 'data', label: 'Data', type: 'date', required: true, showInList: true },
        { key: 'importo', label: 'Importo', type: 'money', required: true, showInList: true },
        { key: 'stato', label: 'Pagamento', type: 'select', options: ['Da incassare', 'Incassata'], default: 'Da incassare', showInList: true },
      ],
    },
  ],

  agendaSources: [
    { entity: 'trattamenti', dateField: 'data' },
    { entity: 'raccolti', dateField: 'data' },
    { entity: 'appuntamenti', dateField: 'data' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'appezzamenti', label: 'Campi' },
    { id: 'raccolti' },
    { id: 'trattamenti', label: 'Quaderno di campagna' },
    { id: 'vendite-agricole' },
    { id: 'clienti' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'superficie-tot', title: 'Superficie coltivata (ha)', type: 'kpi', entity: 'appezzamenti', metric: 'sum', field: 'superficie', icon: 'Sprout' },
    { id: 'raccolto-tot', title: 'Raccolto completato (q.li)', type: 'kpi', entity: 'raccolti', metric: 'sum', field: 'quantita', filters: [{ field: 'stato', op: 'eq', value: 'Completato' }], icon: 'Wheat' },
    { id: 'trattamenti-prog', title: 'Trattamenti programmati', type: 'kpi', entity: 'trattamenti', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'Programmato' }], icon: 'SprayCan' },
    { id: 'vendite-incassate', title: 'Vendite incassate', type: 'kpi', entity: 'vendite-agricole', metric: 'sum', field: 'importo', format: 'money', filters: [{ field: 'stato', op: 'eq', value: 'Incassata' }], icon: 'Euro' },
    { id: 'prossimi-trattamenti', title: 'Prossimi trattamenti', type: 'list', entity: 'trattamenti', filters: [{ field: 'data', op: 'future' }], sortBy: 'data', limit: 6, span: 2 },
    { id: 'colture', title: 'Appezzamenti per coltura', type: 'pie', entity: 'appezzamenti', groupBy: 'coltura', span: 2 },
    { id: 'raccolti-stato', title: 'Raccolti per stato', type: 'bar', entity: 'raccolti', groupBy: 'stato', span: 2 },
    { id: 'ciclo-colturale', title: 'Avanzamento cicli colturali', type: 'progress', entity: 'appezzamenti', field: 'avanzamento', limit: 6, span: 2 },
  ],

  documents: [
    { id: 'preventivo-fornitura', name: 'Preventivo fornitura prodotti', kind: 'preventivo', prefix: 'PRV', vatRate: 10, defaultLines: [{ descrizione: 'Olio extravergine (lt)', quantita: 50, prezzo: 12 }] },
    { id: 'ddt-consegna', name: 'DDT consegna merce', kind: 'ddt', prefix: 'DDT', vatRate: 10 },
    { id: 'fattura', name: 'Fattura vendita', kind: 'fattura', prefix: 'FT', vatRate: 10 },
    { id: 'ricevuta', name: 'Ricevuta vendita diretta', kind: 'ricevuta', prefix: 'RIC', vatRate: 4 },
  ],

  automations: [
    { id: 'trattamenti-imminenti', name: 'Trattamenti in arrivo', description: 'Avvisa 3 giorni prima di un trattamento programmato.', enabled: true, trigger: { type: 'date.within', entity: 'trattamenti', field: 'data', days: 3, filters: [{ field: 'stato', op: 'eq', value: 'Programmato' }] }, action: { type: 'notify', message: 'Trattamento in programma: {{title}}', level: 'warning' } },
    { id: 'raccolto-completato', name: 'Raccolto completato', description: 'Notifica quando un raccolto passa a Completato.', enabled: true, trigger: { type: 'field.equals', entity: 'raccolti', field: 'stato', value: 'Completato' }, action: { type: 'notify', message: 'Raccolto completato: {{title}}', level: 'success' } },
    { id: 'vendite-non-incassate', name: 'Vendite da sollecitare', description: 'Vendite non incassate da oltre 30 giorni.', enabled: false, trigger: { type: 'record.stale', entity: 'vendite-agricole', dateField: 'data', days: 30, filters: [{ field: 'stato', op: 'eq', value: 'Da incassare' }] }, action: { type: 'notify', message: 'Pagamento in ritardo: {{title}}', level: 'warning' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Agriturismo La Quercia', tipo: 'Azienda', email: 'ordini@laquercia.example', telefono: '0577 112233', citta: 'Siena', piva: '01234500011' },
      { id: 'c2', nome: "Cooperativa Agricola Val d'Orcia", tipo: 'Azienda', email: 'conferimenti@coopvaldorcia.example', telefono: '0577 445566', citta: 'Pienza', piva: '01234500022' },
      { id: 'c3', nome: 'Paola Ricci', tipo: 'Privato', email: 'paola.ricci@example.com', telefono: '338 2223344', citta: 'Montepulciano' },
      { id: 'c4', nome: 'Ristorante Il Podere', tipo: 'Azienda', email: 'info@ilpodere.example', telefono: '0577 778899', citta: 'Siena', piva: '01234500033' },
      { id: 'c5', nome: 'Giorgio Neri', tipo: 'Privato', telefono: '349 6677889', citta: 'Siena' },
    ],
    appezzamenti: [
      { id: 'ap1', nome: 'Podere Alto', coltura: 'Vite', superficie: 6.5, stato: 'Raccolta', avanzamento: 90, localita: 'Montalcino' },
      { id: 'ap2', nome: 'Campo del Mulino', coltura: 'Grano', superficie: 12, stato: 'Semina', avanzamento: 15, localita: 'Pienza' },
      { id: 'ap3', nome: 'Oliveto Sud', coltura: 'Olivo', superficie: 4.2, stato: 'Raccolta', avanzamento: 70, localita: 'Montepulciano' },
      { id: 'ap4', nome: 'Orto della Fonte', coltura: 'Ortaggi', superficie: 1.8, stato: 'Crescita', avanzamento: 45, localita: 'Siena' },
      { id: 'ap5', nome: 'Prato Basso', coltura: 'Mais', superficie: 8, stato: 'A riposo', avanzamento: 5, localita: 'Pienza' },
      { id: 'ap6', nome: 'Frutteto Nuovo', coltura: 'Frutteto', superficie: 2.5, stato: 'Crescita', avanzamento: 55, localita: 'Siena' },
    ],
    raccolti: [
      { id: 'r1', prodotto: 'Uva Sangiovese', appezzamento: 'ap1', data: day(-20), quantita: 420, destinazione: 'Frantoio / Cantina', stato: 'Completato' },
      { id: 'r2', prodotto: 'Olive Frantoio', appezzamento: 'ap3', data: day(-3), quantita: 95, destinazione: 'Frantoio / Cantina', stato: 'In corso' },
      { id: 'r3', prodotto: 'Pomodori', appezzamento: 'ap4', data: day(-45), quantita: 60, destinazione: 'Vendita diretta', stato: 'Completato' },
      { id: 'r4', prodotto: 'Grano duro', appezzamento: 'ap2', data: day(150), quantita: 700, destinazione: 'Cooperativa', stato: 'Previsto' },
      { id: 'r5', prodotto: 'Mele e pere', appezzamento: 'ap6', data: day(12), quantita: 45, destinazione: 'Vendita diretta', stato: 'Previsto' },
      { id: 'r6', prodotto: 'Mais da granella', appezzamento: 'ap5', data: day(-60), quantita: 380, destinazione: 'Cooperativa', stato: 'Completato' },
    ],
    trattamenti: [
      { id: 'tr1', descrizione: 'Trattamento rameico vigneto', appezzamento: 'ap1', tipo: 'Fitosanitario', data: day(2), prodotto: 'Poltiglia bordolese', stato: 'Programmato' },
      { id: 'tr2', descrizione: 'Concimazione di copertura grano', appezzamento: 'ap2', tipo: 'Concimazione', data: day(6), prodotto: 'Urea 46%', stato: 'Programmato' },
      { id: 'tr3', descrizione: 'Irrigazione di soccorso orto', appezzamento: 'ap4', tipo: 'Irrigazione', data: day(1), stato: 'Programmato' },
      { id: 'tr4', descrizione: 'Diserbo interfila frutteto', appezzamento: 'ap6', tipo: 'Diserbo', data: day(-7), prodotto: 'Glifosate', stato: 'Eseguito' },
      { id: 'tr5', descrizione: 'Trattamento mosca olearia', appezzamento: 'ap3', tipo: 'Fitosanitario', data: day(-14), prodotto: 'Caolino', stato: 'Eseguito' },
      { id: 'tr6', descrizione: 'Concimazione organica mais', appezzamento: 'ap5', tipo: 'Concimazione', data: day(20), prodotto: 'Letame maturo', stato: 'Rimandato' },
    ],
    'vendite-agricole': [
      { id: 'v1', descrizione: 'Olio EVO 100 lt', cliente: 'c1', data: day(-8), importo: 1200, stato: 'Incassata' },
      { id: 'v2', descrizione: 'Conferimento mais', cliente: 'c2', data: day(-40), importo: 4560, stato: 'Da incassare' },
      { id: 'v3', descrizione: 'Cassetta ortaggi stagionali', cliente: 'c3', data: day(-2), importo: 35, stato: 'Incassata' },
      { id: 'v4', descrizione: 'Fornitura ortaggi mensile', cliente: 'c4', data: day(-5), importo: 480, stato: 'Da incassare' },
      { id: 'v5', descrizione: 'Vino sfuso 200 lt', cliente: 'c5', data: day(-15), importo: 440, stato: 'Incassata' },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Visita agronomo in campo', cliente: 'c2', data: at(2, '09:00'), durata: 120, stato: 'Confermato' },
      { id: 'a2', titolo: 'Consegna olio ad agriturismo', cliente: 'c1', data: at(4, '15:00'), durata: 45, stato: 'In attesa' },
      { id: 'a3', titolo: 'Ritiro sementi dal consorzio', data: at(-3, '08:30'), durata: 60, stato: 'Completato' },
    ],
    documenti: [
      { id: 'd1', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-fornitura', cliente: 'c4', data: day(-4), stato: 'Inviato', iva: 10, righe: [{ descrizione: 'Ortaggi di stagione (kg)', quantita: 80, prezzo: 3.5 }, { descrizione: 'Olio extravergine (lt)', quantita: 20, prezzo: 12 }] },
      { id: 'd2', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura', cliente: 'c1', data: day(-8), stato: 'Pagato', iva: 10, righe: [{ descrizione: 'Olio extravergine (lt)', quantita: 100, prezzo: 12 }] },
      { id: 'd3', numero: 'DDT-2026-001', tipo: 'ddt', template: 'ddt-consegna', cliente: 'c2', data: day(-40), stato: 'Inviato', iva: 10, righe: [{ descrizione: 'Mais da granella (q.li)', quantita: 38, prezzo: 120 }] },
    ],
  }),
});
