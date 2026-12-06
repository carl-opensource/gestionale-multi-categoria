import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 🍞 Panifici / Pasticcerie — produzione, ricette, ordini su prenotazione e incassi del banco.
 */
export default defineSector({
  id: 'panifici-pasticcerie',
  name: 'Panifici / Pasticcerie',
  emoji: '🍞',
  family: 'commercio',
  description: 'Panifici, pasticcerie e forni: piano di produzione, ricette, ordini su prenotazione, ingredienti e banco.',
  accent: '#b45309',

  entities: [
    {
      key: 'ricette-forno',
      label: 'Ricetta',
      labelPlural: 'Ricette',
      icon: 'BookOpen',
      titleField: 'nome',
      fields: [
        { key: 'nome', label: 'Ricetta', type: 'text', required: true, showInList: true },
        { key: 'categoria', label: 'Categoria', type: 'select', options: ['Pane', 'Pizze e focacce', 'Lievitati', 'Dolci', 'Biscotti'], showInList: true },
        { key: 'resa', label: 'Resa per impasto', type: 'number', unit: 'pz', showInList: true },
        { key: 'tempo', label: 'Tempo di lavorazione', type: 'number', unit: 'min' },
        { key: 'costo', label: 'Costo ingredienti', type: 'money', showInList: true },
        { key: 'allergeni', label: 'Allergeni', type: 'text' },
        { key: 'attiva', label: 'In produzione', type: 'boolean', default: true, showInList: true },
      ],
    },
    {
      key: 'produzioni',
      label: 'Produzione',
      labelPlural: 'Produzione',
      icon: 'Factory',
      titleField: 'lotto',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'lotto', label: 'Lotto', type: 'text', required: true, showInList: true },
        { key: 'ricetta', label: 'Ricetta', type: 'relation', relation: 'ricette-forno', showInList: true },
        { key: 'data', label: 'Inizio', type: 'datetime', required: true, showInList: true },
        { key: 'quantita', label: 'Quantità', type: 'number', unit: 'pz', showInList: true },
        { key: 'avanzamento', label: 'Avanzamento', type: 'number', unit: '%' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Pianificata', 'In lavorazione', 'Completata'], default: 'Pianificata', showInList: true },
      ],
    },
    {
      key: 'ordini-forno',
      label: 'Ordine',
      labelPlural: 'Ordini',
      icon: 'ClipboardList',
      titleField: 'codice',
      statusField: 'stato',
      dateField: 'ritiro',
      fields: [
        { key: 'codice', label: 'Ordine', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', showInList: true },
        { key: 'prodotti', label: 'Prodotti', type: 'textarea', placeholder: 'Torta nuziale 3 piani, 40 mignon…' },
        { key: 'ritiro', label: 'Ritiro / consegna', type: 'datetime', required: true, showInList: true },
        { key: 'importo', label: 'Importo', type: 'money', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Ricevuto', 'In preparazione', 'Pronto', 'Ritirato'], default: 'Ricevuto', showInList: true },
      ],
    },
    {
      key: 'ingredienti',
      label: 'Ingrediente',
      labelPlural: 'Ingredienti',
      icon: 'Warehouse',
      titleField: 'nome',
      fields: [
        { key: 'nome', label: 'Ingrediente', type: 'text', required: true, showInList: true },
        { key: 'categoria', label: 'Categoria', type: 'select', options: ['Farine', 'Latticini e uova', 'Zuccheri', 'Lieviti', 'Frutta e creme'], showInList: true },
        { key: 'quantita', label: 'Quantità', type: 'number', showInList: true },
        { key: 'unita', label: 'Unità', type: 'select', options: ['kg', 'lt', 'pz'] },
        { key: 'scortaMinima', label: 'Scorta minima', type: 'number', showInList: true },
        { key: 'scadenza', label: 'Scadenza', type: 'date', showInList: true },
      ],
    },
    {
      key: 'incassi-banco',
      label: 'Incasso banco',
      labelPlural: 'Banco',
      icon: 'Store',
      titleField: 'giorno',
      dateField: 'data',
      fields: [
        { key: 'giorno', label: 'Giornata', type: 'text', required: true, showInList: true },
        { key: 'data', label: 'Data', type: 'date', required: true, showInList: true },
        { key: 'scontrini', label: 'Scontrini', type: 'number', showInList: true },
        { key: 'incasso', label: 'Incasso', type: 'money', required: true, showInList: true },
        { key: 'invenduto', label: 'Invenduto', type: 'number', unit: 'kg', showInList: true },
      ],
    },
  ],

  agendaSources: [
    { entity: 'produzioni', dateField: 'data' },
    { entity: 'ordini-forno', dateField: 'ritiro' },
    { entity: 'appuntamenti', dateField: 'data' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'produzioni', label: 'Piano di produzione' },
    { id: 'ordini-forno' },
    { id: 'ricette-forno' },
    { id: 'ingredienti' },
    { id: 'incassi-banco' },
    { id: 'clienti' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'ordini-aperti', title: 'Ordini da evadere', type: 'kpi', entity: 'ordini-forno', metric: 'count', filters: [{ field: 'stato', op: 'neq', value: 'Ritirato' }], icon: 'ClipboardList' },
    { id: 'produzioni-oggi', title: 'Produzioni di oggi', type: 'kpi', entity: 'produzioni', metric: 'count', filters: [{ field: 'data', op: 'today' }], icon: 'Croissant' },
    { id: 'incasso-banco', title: 'Incasso banco del mese', type: 'kpi', entity: 'incassi-banco', metric: 'sum', field: 'incasso', format: 'money', filters: [{ field: 'data', op: 'thisMonth' }], icon: 'Euro' },
    { id: 'invenduto', title: 'Invenduto del mese (kg)', type: 'kpi', entity: 'incassi-banco', metric: 'sum', field: 'invenduto', filters: [{ field: 'data', op: 'thisMonth' }], icon: 'Scale' },
    { id: 'prossimi-ritiri', title: 'Prossimi ritiri', type: 'list', entity: 'ordini-forno', filters: [{ field: 'ritiro', op: 'future' }], sortBy: 'ritiro', limit: 6, span: 2 },
    { id: 'ricette-cat', title: 'Ricette per categoria', type: 'pie', entity: 'ricette-forno', groupBy: 'categoria', span: 2 },
    { id: 'ordini-stato', title: 'Ordini per stato', type: 'bar', entity: 'ordini-forno', groupBy: 'stato', span: 2 },
    { id: 'avanzamento-prod', title: 'Avanzamento produzioni', type: 'progress', entity: 'produzioni', field: 'avanzamento', limit: 5, span: 2 },
  ],

  documents: [
    { id: 'preventivo-torta', name: 'Preventivo torte e buffet', kind: 'preventivo', prefix: 'PRV', vatRate: 10, defaultLines: [{ descrizione: 'Torta personalizzata (kg)', quantita: 5, prezzo: 38 }] },
    { id: 'ricevuta', name: 'Ricevuta di vendita', kind: 'ricevuta', prefix: 'RIC', vatRate: 4 },
    { id: 'fattura', name: 'Fattura forniture', kind: 'fattura', prefix: 'FT', vatRate: 10 },
    { id: 'ordine-fornitore', name: 'Ordine fornitore materie prime', kind: 'ordine', prefix: 'ORD', vatRate: 10 },
  ],

  automations: [
    { id: 'scorte-ingredienti', name: 'Scorte ingredienti basse', description: 'Notifica quando un ingrediente scende sotto la scorta minima.', enabled: true, trigger: { type: 'threshold.below', entity: 'ingredienti', field: 'quantita', thresholdField: 'scortaMinima' }, action: { type: 'notify', message: 'Scorta bassa: {{title}} ({{field:quantita}} rimasti)', level: 'warning' } },
    { id: 'ritiri-imminenti', name: 'Ritiri in arrivo', description: 'Avvisa 2 giorni prima del ritiro di un ordine.', enabled: true, trigger: { type: 'date.within', entity: 'ordini-forno', field: 'ritiro', days: 2, filters: [{ field: 'stato', op: 'neq', value: 'Ritirato' }] }, action: { type: 'notify', message: 'Ordine in consegna a breve: {{title}}', level: 'info' } },
    { id: 'nuovo-ordine', name: 'Nuovo ordine', description: 'Notifica ad ogni nuovo ordine su prenotazione.', enabled: false, trigger: { type: 'record.created', entity: 'ordini-forno' }, action: { type: 'notify', message: 'Nuovo ordine: {{title}}', level: 'info' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Elena Marchetti', tipo: 'Privato', email: 'elena.marchetti@example.com', telefono: '339 1112233', citta: 'Torino' },
      { id: 'c2', nome: 'Bar Pasticceria Centrale', tipo: 'Azienda', email: 'ordini@barcentrale.example', telefono: '011 5551234', citta: 'Torino', piva: '09876543210' },
      { id: 'c3', nome: 'Caffè del Corso', tipo: 'Azienda', email: 'info@caffedelcorso.example', telefono: '011 5559876', citta: 'Moncalieri', piva: '09876543221' },
      { id: 'c4', nome: 'Andrea Gallo', tipo: 'Privato', email: 'andrea.gallo@example.com', telefono: '348 4445566', citta: 'Torino' },
      { id: 'c5', nome: 'Scuola Materna Arcobaleno', tipo: 'Azienda', email: 'segreteria@arcobaleno.example', telefono: '011 5557788', citta: 'Torino' },
    ],
    'ricette-forno': [
      { id: 'rc1', nome: 'Pane casereccio a lievitazione naturale', categoria: 'Pane', resa: 40, tempo: 720, costo: 18, allergeni: 'Glutine', attiva: true },
      { id: 'rc2', nome: 'Focaccia genovese', categoria: 'Pizze e focacce', resa: 24, tempo: 180, costo: 14, allergeni: 'Glutine', attiva: true },
      { id: 'rc3', nome: 'Croissant al burro', categoria: 'Lievitati', resa: 60, tempo: 480, costo: 42, allergeni: 'Glutine, latte, uova', attiva: true },
      { id: 'rc4', nome: 'Torta Sacher', categoria: 'Dolci', resa: 8, tempo: 150, costo: 16, allergeni: 'Glutine, latte, uova, frutta a guscio', attiva: true },
      { id: 'rc5', nome: 'Baci di dama', categoria: 'Biscotti', resa: 80, tempo: 120, costo: 20, allergeni: 'Glutine, uova, frutta a guscio', attiva: true },
      { id: 'rc6', nome: 'Panettone artigianale', categoria: 'Lievitati', resa: 12, tempo: 1800, costo: 55, allergeni: 'Glutine, latte, uova', attiva: false },
    ],
    produzioni: [
      { id: 'pr1', lotto: 'L-0412 Pane casereccio', ricetta: 'rc1', data: at(0, '03:00'), quantita: 120, avanzamento: 80, stato: 'In lavorazione' },
      { id: 'pr2', lotto: 'L-0413 Croissant', ricetta: 'rc3', data: at(0, '04:30'), quantita: 180, avanzamento: 50, stato: 'In lavorazione' },
      { id: 'pr3', lotto: 'L-0414 Focaccia', ricetta: 'rc2', data: at(1, '05:00'), quantita: 72, avanzamento: 0, stato: 'Pianificata' },
      { id: 'pr4', lotto: 'L-0410 Baci di dama', ricetta: 'rc5', data: at(-1, '14:00'), quantita: 240, avanzamento: 100, stato: 'Completata' },
      { id: 'pr5', lotto: 'L-0415 Torta Sacher', ricetta: 'rc4', data: at(2, '13:00'), quantita: 16, avanzamento: 0, stato: 'Pianificata' },
    ],
    'ordini-forno': [
      { id: 'or1', codice: 'ORD-301', cliente: 'c1', prodotti: 'Torta compleanno 2 kg con panna e fragole', ritiro: at(1, '17:30'), importo: 52, stato: 'In preparazione' },
      { id: 'or2', codice: 'ORD-302', cliente: 'c2', prodotti: '100 croissant assortiti, 20 kg pane', ritiro: at(0, '06:30'), importo: 215, stato: 'Pronto' },
      { id: 'or3', codice: 'ORD-303', cliente: 'c5', prodotti: 'Rinfresco festa: 60 mignon, 3 pizze al taglio', ritiro: at(3, '10:00'), importo: 130, stato: 'Ricevuto' },
      { id: 'or4', codice: 'ORD-299', cliente: 'c4', prodotti: 'Vassoio dolci assortiti 3 kg', ritiro: at(-2, '18:00'), importo: 64, stato: 'Ritirato' },
      { id: 'or5', codice: 'ORD-304', cliente: 'c3', prodotti: 'Fornitura settimanale brioche e pane', ritiro: at(5, '07:00'), importo: 340, stato: 'Ricevuto' },
    ],
    ingredienti: [
      { id: 'ig1', nome: 'Farina tipo 0', categoria: 'Farine', quantita: 60, unita: 'kg', scortaMinima: 100, scadenza: day(90) },
      { id: 'ig2', nome: 'Burro (panetti 1 kg)', categoria: 'Latticini e uova', quantita: 14, unita: 'kg', scortaMinima: 10, scadenza: day(5) },
      { id: 'ig3', nome: 'Uova fresche', categoria: 'Latticini e uova', quantita: 120, unita: 'pz', scortaMinima: 150, scadenza: day(9) },
      { id: 'ig4', nome: 'Zucchero semolato', categoria: 'Zuccheri', quantita: 45, unita: 'kg', scortaMinima: 30 },
      { id: 'ig5', nome: 'Lievito madre rinfrescato', categoria: 'Lieviti', quantita: 6, unita: 'kg', scortaMinima: 4, scadenza: day(2) },
      { id: 'ig6', nome: 'Crema pasticcera', categoria: 'Frutta e creme', quantita: 8, unita: 'kg', scortaMinima: 5, scadenza: day(3) },
    ],
    'incassi-banco': [
      { id: 'ib1', giorno: 'Ieri', data: day(-1), scontrini: 210, incasso: 1180, invenduto: 4.5 },
      { id: 'ib2', giorno: 'Due giorni fa', data: day(-2), scontrini: 195, incasso: 1040, invenduto: 6 },
      { id: 'ib3', giorno: 'Tre giorni fa', data: day(-3), scontrini: 285, incasso: 1650, invenduto: 3 },
      { id: 'ib4', giorno: 'Quattro giorni fa', data: day(-4), scontrini: 170, incasso: 905, invenduto: 7.5 },
      { id: 'ib5', giorno: 'Cinque giorni fa', data: day(-5), scontrini: 188, incasso: 990, invenduto: 5 },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Degustazione torta nuziale', cliente: 'c1', data: at(4, '11:00'), durata: 60, stato: 'Confermato' },
      { id: 'a2', titolo: 'Consegna farine dal mulino', data: at(1, '08:00'), durata: 30, stato: 'Confermato' },
      { id: 'a3', titolo: 'Sopralluogo rinfresco scuola', cliente: 'c5', data: at(-2, '15:00'), durata: 45, stato: 'Completato' },
    ],
    documenti: [
      { id: 'd1', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-torta', cliente: 'c1', data: day(-3), stato: 'Inviato', iva: 10, righe: [{ descrizione: 'Torta nuziale 3 piani (kg)', quantita: 8, prezzo: 45 }, { descrizione: 'Confettata e mignon', quantita: 1, prezzo: 120 }] },
      { id: 'd2', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura', cliente: 'c2', data: day(-15), stato: 'Pagato', iva: 10, righe: [{ descrizione: 'Fornitura croissant e pane (mensile)', quantita: 1, prezzo: 880 }] },
      { id: 'd3', numero: 'ORD-2026-001', tipo: 'ordine', template: 'ordine-fornitore', data: day(-1), stato: 'Inviato', iva: 10, righe: [{ descrizione: 'Farina tipo 0 (sacchi 25 kg)', quantita: 8, prezzo: 21 }, { descrizione: 'Burro (kg)', quantita: 20, prezzo: 9.5 }] },
    ],
  }),
});
