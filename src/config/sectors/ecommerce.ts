import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 🛒 Negozi online — catalogo, ordini multicanale, spedizioni, resi e codici sconto.
 */
export default defineSector({
  id: 'ecommerce',
  name: 'Negozi online',
  emoji: '🛒',
  family: 'commercio',
  description: 'Chi vende online su sito, marketplace o social: catalogo prodotti, ordini da spedire, resi e codici sconto in un unico posto.',
  accent: '#4338ca',

  entities: [
    {
      key: 'ordini-online',
      label: 'Ordine',
      labelPlural: 'Ordini',
      icon: 'ShoppingCart',
      titleField: 'numeroOrdine',
      statusField: 'stato',
      dateField: 'dataOrdine',
      fields: [
        { key: 'numeroOrdine', label: 'N. ordine', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'dataOrdine', label: 'Data ordine', type: 'datetime', required: true, showInList: true },
        { key: 'canale', label: 'Canale', type: 'select', options: ['Sito web', 'Amazon', 'eBay', 'Instagram', 'Etsy'], default: 'Sito web', showInList: true },
        { key: 'articoli', label: 'Articoli', type: 'textarea', placeholder: 'Es. 2 × Tazza in ceramica blu' },
        { key: 'totale', label: 'Totale', type: 'money', required: true, showInList: true },
        { key: 'pagamento', label: 'Pagamento', type: 'select', options: ['Carta', 'PayPal', 'Bonifico', 'Contrassegno'], default: 'Carta' },
        { key: 'corriere', label: 'Corriere', type: 'select', options: ['BRT', 'GLS', 'SDA', 'Poste Italiane', 'DHL'] },
        { key: 'tracking', label: 'Codice tracking', type: 'text' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Nuovo', 'In preparazione', 'Spedito', 'Consegnato', 'Annullato'], default: 'Nuovo', showInList: true },
      ],
    },
    {
      key: 'catalogo-shop',
      label: 'Prodotto',
      labelPlural: 'Catalogo',
      icon: 'Tag',
      titleField: 'nome',
      statusField: 'pubblicazione',
      fields: [
        { key: 'nome', label: 'Prodotto', type: 'text', required: true, showInList: true },
        { key: 'sku', label: 'Codice (SKU)', type: 'text', showInList: true },
        { key: 'categoria', label: 'Categoria', type: 'select', options: ['Casa', 'Abbigliamento', 'Accessori', 'Cosmetica', 'Alimentari'], showInList: true },
        { key: 'prezzo', label: 'Prezzo di vendita', type: 'money', required: true, showInList: true },
        { key: 'costo', label: 'Costo di acquisto', type: 'money' },
        { key: 'giacenza', label: 'Giacenza', type: 'number', unit: 'pz', showInList: true },
        { key: 'scortaMinima', label: 'Scorta minima', type: 'number', unit: 'pz' },
        { key: 'peso', label: 'Peso di spedizione', type: 'number', unit: 'kg' },
        { key: 'pubblicazione', label: 'Pubblicazione', type: 'select', options: ['Online', 'Bozza', 'Nascosto'], default: 'Bozza', showInList: true },
      ],
    },
    {
      key: 'resi-online',
      label: 'Reso',
      labelPlural: 'Resi',
      icon: 'Repeat',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'dataRichiesta',
      fields: [
        { key: 'titolo', label: 'Reso', type: 'text', required: true, showInList: true },
        { key: 'ordine', label: 'Ordine', type: 'relation', relation: 'ordini-online', required: true, showInList: true },
        { key: 'dataRichiesta', label: 'Data richiesta', type: 'date', required: true, showInList: true },
        { key: 'motivo', label: 'Motivo', type: 'select', options: ['Taglia errata', 'Prodotto difettoso', 'Non conforme alla foto', 'Ripensamento', 'Danneggiato nel trasporto'], showInList: true },
        { key: 'rimborso', label: 'Importo da rimborsare', type: 'money', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Richiesto', 'Autorizzato', 'Ricevuto', 'Rimborsato', 'Rifiutato'], default: 'Richiesto', showInList: true },
        { key: 'note', label: 'Note', type: 'textarea' },
      ],
    },
    {
      key: 'codici-sconto',
      label: 'Codice sconto',
      labelPlural: 'Codici sconto',
      icon: 'Percent',
      titleField: 'codice',
      statusField: 'stato',
      dateField: 'scadenza',
      fields: [
        { key: 'codice', label: 'Codice', type: 'text', required: true, showInList: true },
        { key: 'sconto', label: 'Sconto', type: 'number', unit: '%', required: true, showInList: true },
        { key: 'minimoOrdine', label: 'Spesa minima', type: 'money' },
        { key: 'scadenza', label: 'Scadenza', type: 'date', showInList: true },
        { key: 'utilizzi', label: 'Utilizzi', type: 'number', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Attivo', 'Programmato', 'Scaduto'], default: 'Attivo', showInList: true },
      ],
    },
  ],

  coreEntities: {
    appuntamenti: {
      label: 'Attività',
      labelPlural: 'Attività',
      extraFields: [
        { key: 'tipoAttivita', label: 'Tipo di attività', type: 'select', options: ['Ritiro corriere', 'Shooting prodotti', 'Call fornitore', 'Assistenza cliente'], showInList: true },
      ],
    },
  },

  agendaSources: [
    { entity: 'ordini-online', dateField: 'dataOrdine' },
    { entity: 'appuntamenti', dateField: 'data' },
    { entity: 'codici-sconto', dateField: 'scadenza' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'ordini-online', label: 'Ordini e spedizioni' },
    { id: 'catalogo-shop', label: 'Catalogo prodotti' },
    { id: 'resi-online' },
    { id: 'codici-sconto' },
    { id: 'clienti' },
    { id: 'appuntamenti', label: 'Attività' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'ordini-oggi', title: 'Ordini di oggi', type: 'kpi', entity: 'ordini-online', metric: 'count', filters: [{ field: 'dataOrdine', op: 'today' }], icon: 'ShoppingCart' },
    { id: 'venduto-mese', title: 'Venduto del mese', type: 'kpi', entity: 'ordini-online', metric: 'sum', field: 'totale', format: 'money', filters: [{ field: 'dataOrdine', op: 'thisMonth' }, { field: 'stato', op: 'neq', value: 'Annullato' }], icon: 'Euro' },
    { id: 'da-spedire', title: 'Ordini da spedire', type: 'kpi', entity: 'ordini-online', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'In preparazione' }], icon: 'Package' },
    { id: 'resi-aperti', title: 'Resi da gestire', type: 'kpi', entity: 'resi-online', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'Richiesto' }], icon: 'Repeat' },
    { id: 'ultimi-ordini', title: 'Ultimi ordini', type: 'list', entity: 'ordini-online', sortBy: '-dataOrdine', limit: 6, span: 2 },
    { id: 'ordini-canale', title: 'Ordini per canale', type: 'pie', entity: 'ordini-online', groupBy: 'canale', span: 2 },
    { id: 'catalogo-categoria', title: 'Prodotti per categoria', type: 'bar', entity: 'catalogo-shop', groupBy: 'categoria', span: 2 },
    { id: 'resi-motivo', title: 'Resi per motivo', type: 'bar', entity: 'resi-online', groupBy: 'motivo', span: 2 },
  ],

  documents: [
    { id: 'fattura', name: 'Fattura', kind: 'fattura', prefix: 'FT', vatRate: 22 },
    { id: 'ricevuta', name: 'Ricevuta ordine', kind: 'ricevuta', prefix: 'RIC', vatRate: 22, defaultLines: [{ descrizione: 'Spese di spedizione', quantita: 1, prezzo: 6.9 }] },
    { id: 'ddt', name: 'Documento di trasporto', kind: 'ddt', prefix: 'DDT', vatRate: 22 },
  ],

  automations: [
    { id: 'scorta-catalogo', name: 'Prodotto in esaurimento', description: 'Avvisa quando la giacenza di un prodotto scende sotto la scorta minima.', enabled: true, trigger: { type: 'threshold.below', entity: 'catalogo-shop', field: 'giacenza', thresholdField: 'scortaMinima' }, action: { type: 'notify', message: 'Prodotto in esaurimento: {{title}}', level: 'warning' } },
    { id: 'ordini-fermi', name: 'Ordini fermi', description: 'Segnala gli ordini ancora in preparazione dopo 2 giorni.', enabled: true, trigger: { type: 'record.stale', entity: 'ordini-online', dateField: 'dataOrdine', days: 2, filters: [{ field: 'stato', op: 'eq', value: 'In preparazione' }] }, action: { type: 'notify', message: 'Ordine da spedire in ritardo: {{title}}', level: 'warning' } },
    { id: 'nuovo-reso', name: 'Nuova richiesta di reso', description: 'Notifica per ogni nuova richiesta di reso.', enabled: false, trigger: { type: 'record.created', entity: 'resi-online' }, action: { type: 'notify', message: 'Nuova richiesta di reso: {{title}}', level: 'info' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Valentina Russo', tipo: 'Privato', email: 'valentina.russo@example.com', telefono: '333 6677889', citta: 'Milano', indirizzo: 'Via Padova 120' },
      { id: 'c2', nome: 'Stefano Marchetti', tipo: 'Privato', email: 'stefano.marchetti@example.com', telefono: '347 9988776', citta: 'Bologna', indirizzo: 'Via Emilia 45' },
      { id: 'c3', nome: 'Federica Colombo', tipo: 'Privato', email: 'federica.colombo@example.com', citta: 'Napoli', indirizzo: 'Corso Umberto I 210' },
      { id: 'c4', nome: 'Bottega Verde Casa snc', tipo: 'Azienda', email: 'ordini@bottegaverdecasa.example', telefono: '06 5566778', citta: 'Roma', piva: '12345678901' },
      { id: 'c5', nome: 'Paolo De Santis', tipo: 'Privato', email: 'paolo.desantis@example.com', telefono: '320 4433221', citta: 'Bari' },
    ],
    'catalogo-shop': [
      { id: 'p1', nome: 'Tazza in ceramica fatta a mano', sku: 'CAS-TAZ-01', categoria: 'Casa', prezzo: 18, costo: 6, giacenza: 42, scortaMinima: 10, peso: 0.4, pubblicazione: 'Online' },
      { id: 'p2', nome: 'Candela profumata fico e vaniglia', sku: 'CAS-CAN-03', categoria: 'Casa', prezzo: 24, costo: 8, giacenza: 6, scortaMinima: 12, peso: 0.5, pubblicazione: 'Online' },
      { id: 'p3', nome: 'Felpa in cotone biologico', sku: 'ABB-FEL-02', categoria: 'Abbigliamento', prezzo: 59, costo: 22, giacenza: 18, scortaMinima: 8, peso: 0.6, pubblicazione: 'Online' },
      { id: 'p4', nome: 'Borsa tote in canvas', sku: 'ACC-TOT-01', categoria: 'Accessori', prezzo: 29, costo: 9, giacenza: 30, scortaMinima: 10, peso: 0.3, pubblicazione: 'Online' },
      { id: 'p5', nome: 'Crema mani alla calendula', sku: 'COS-CRE-05', categoria: 'Cosmetica', prezzo: 12.5, costo: 4, giacenza: 3, scortaMinima: 15, peso: 0.1, pubblicazione: 'Online' },
      { id: 'p6', nome: 'Confettura extra di fichi 250 g', sku: 'ALI-CON-02', categoria: 'Alimentari', prezzo: 7.9, costo: 3, giacenza: 60, scortaMinima: 20, peso: 0.4, pubblicazione: 'Online' },
      { id: 'p7', nome: 'Sciarpa in lana merino', sku: 'ABB-SCI-01', categoria: 'Abbigliamento', prezzo: 45, costo: 16, giacenza: 0, scortaMinima: 5, peso: 0.2, pubblicazione: 'Bozza' },
    ],
    'ordini-online': [
      { id: 'o1', numeroOrdine: '#10482', cliente: 'c1', dataOrdine: at(0, '08:12'), canale: 'Sito web', articoli: '2 × Tazza in ceramica, 1 × Candela fico e vaniglia', totale: 60, pagamento: 'Carta', stato: 'Nuovo' },
      { id: 'o2', numeroOrdine: '#10481', cliente: 'c5', dataOrdine: at(0, '07:40'), canale: 'Instagram', articoli: '1 × Felpa in cotone biologico', totale: 59, pagamento: 'PayPal', stato: 'In preparazione' },
      { id: 'o3', numeroOrdine: 'AMZ-305-7781', cliente: 'c3', dataOrdine: at(-1, '21:15'), canale: 'Amazon', articoli: '3 × Crema mani alla calendula', totale: 37.5, pagamento: 'Carta', corriere: 'BRT', stato: 'In preparazione' },
      { id: 'o4', numeroOrdine: '#10479', cliente: 'c2', dataOrdine: at(-2, '13:05'), canale: 'Sito web', articoli: '1 × Borsa tote, 1 × Felpa', totale: 88, pagamento: 'Carta', corriere: 'GLS', tracking: 'GLS-55120044', stato: 'Spedito' },
      { id: 'o5', numeroOrdine: '#10475', cliente: 'c4', dataOrdine: at(-4, '10:30'), canale: 'Sito web', articoli: '24 × Confettura di fichi, 12 × Tazza in ceramica', totale: 405.6, pagamento: 'Bonifico', corriere: 'SDA', tracking: 'SDA-88123401', stato: 'Consegnato' },
      { id: 'o6', numeroOrdine: 'EBY-22-91001', cliente: 'c5', dataOrdine: at(-5, '18:20'), canale: 'eBay', articoli: '1 × Borsa tote in canvas', totale: 29, pagamento: 'PayPal', corriere: 'Poste Italiane', stato: 'Consegnato' },
      { id: 'o7', numeroOrdine: '#10470', cliente: 'c1', dataOrdine: at(-9, '09:00'), canale: 'Etsy', articoli: '2 × Candela profumata', totale: 48, pagamento: 'Carta', stato: 'Annullato' },
    ],
    'resi-online': [
      { id: 'r1', titolo: 'Reso felpa — Marchetti', ordine: 'o4', dataRichiesta: day(0), motivo: 'Taglia errata', rimborso: 59, stato: 'Richiesto' },
      { id: 'r2', titolo: 'Reso tazze — Bottega Verde', ordine: 'o5', dataRichiesta: day(-1), motivo: 'Danneggiato nel trasporto', rimborso: 36, stato: 'Autorizzato', note: 'Foto dei cocci ricevute via email.' },
      { id: 'r3', titolo: 'Reso borsa — De Santis', ordine: 'o6', dataRichiesta: day(-2), motivo: 'Non conforme alla foto', rimborso: 29, stato: 'Richiesto' },
      { id: 'r4', titolo: 'Reso confetture — Bottega Verde', ordine: 'o5', dataRichiesta: day(-3), motivo: 'Ripensamento', rimborso: 15.8, stato: 'Rimborsato' },
      { id: 'r5', titolo: 'Reso crema — Colombo', ordine: 'o3', dataRichiesta: day(0), motivo: 'Prodotto difettoso', rimborso: 12.5, stato: 'Rifiutato', note: 'Prodotto aperto e usato.' },
    ],
    'codici-sconto': [
      { id: 's1', codice: 'BENVENUTO10', sconto: 10, minimoOrdine: 30, scadenza: day(90), utilizzi: 64, stato: 'Attivo' },
      { id: 's2', codice: 'NATALE20', sconto: 20, minimoOrdine: 50, scadenza: day(20), utilizzi: 12, stato: 'Attivo' },
      { id: 's3', codice: 'SPEDIZIONEGRATIS', sconto: 5, minimoOrdine: 40, scadenza: day(30), utilizzi: 31, stato: 'Attivo' },
      { id: 's4', codice: 'SALDI30', sconto: 30, scadenza: day(60), utilizzi: 0, stato: 'Programmato' },
      { id: 's5', codice: 'ESTATE15', sconto: 15, scadenza: day(-60), utilizzi: 88, stato: 'Scaduto' },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Ritiro pacchi BRT', data: at(0, '11:00'), durata: 15, operatore: 'Giorgio', stato: 'Confermato', tipoAttivita: 'Ritiro corriere' },
      { id: 'a2', titolo: 'Shooting nuova collezione', data: at(0, '14:30'), durata: 120, operatore: 'Elisa', stato: 'Confermato', tipoAttivita: 'Shooting prodotti' },
      { id: 'a3', titolo: 'Richiamare cliente per reso', cliente: 'c2', data: at(0, '17:00'), durata: 15, operatore: 'Elisa', stato: 'In attesa', tipoAttivita: 'Assistenza cliente' },
      { id: 'a4', titolo: 'Call fornitore ceramiche', data: at(-1, '10:00'), durata: 30, operatore: 'Giorgio', stato: 'Completato', tipoAttivita: 'Call fornitore' },
      { id: 'a5', titolo: 'Ritiro pacchi GLS', data: at(1, '11:00'), durata: 15, operatore: 'Giorgio', stato: 'Confermato', tipoAttivita: 'Ritiro corriere' },
      { id: 'a6', titolo: 'Ordine all\'ingrosso — Bottega Verde', cliente: 'c4', data: at(3, '15:00'), durata: 45, operatore: 'Elisa', stato: 'Confermato', tipoAttivita: 'Assistenza cliente' },
    ],
    documenti: [
      { id: 'd1', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura', cliente: 'c4', data: day(-4), stato: 'Pagato', iva: 22, righe: [{ descrizione: 'Confettura extra di fichi 250 g', quantita: 24, prezzo: 6.5 }, { descrizione: 'Tazza in ceramica fatta a mano', quantita: 12, prezzo: 15 }] },
      { id: 'd2', numero: 'RIC-2026-001', tipo: 'ricevuta', template: 'ricevuta', cliente: 'c2', data: day(-2), stato: 'Pagato', iva: 22, righe: [{ descrizione: 'Borsa tote in canvas', quantita: 1, prezzo: 29 }, { descrizione: 'Felpa in cotone biologico', quantita: 1, prezzo: 59 }] },
      { id: 'd3', numero: 'DDT-2026-001', tipo: 'ddt', template: 'ddt', cliente: 'c4', data: day(-4), stato: 'Inviato', iva: 22, righe: [{ descrizione: 'Confettura extra di fichi 250 g', quantita: 24, prezzo: 6.5 }, { descrizione: 'Tazza in ceramica fatta a mano', quantita: 12, prezzo: 15 }] },
    ],
  }),
});
