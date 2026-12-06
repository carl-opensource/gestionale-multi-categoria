import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 🛒 Negozi / Retail — prodotti, varianti, inventario, scontrini e fidelity.
 */
export default defineSector({
  id: 'negozi-retail',
  name: 'Negozi / Retail',
  emoji: '🛒',
  family: 'commercio',
  description: 'Negozi al dettaglio e boutique: catalogo prodotti e varianti, inventario, scontrini di vendita e programma fedeltà.',
  accent: '#7c3aed',

  entities: [
    {
      key: 'prodotti-retail',
      label: 'Prodotto',
      labelPlural: 'Prodotti',
      icon: 'Tag',
      titleField: 'nome',
      fields: [
        { key: 'nome', label: 'Prodotto', type: 'text', required: true, showInList: true },
        { key: 'sku', label: 'SKU', type: 'text', showInList: true },
        { key: 'categoria', label: 'Categoria', type: 'select', options: ['Abbigliamento', 'Calzature', 'Accessori', 'Casa', 'Cosmesi'], showInList: true },
        { key: 'prezzo', label: 'Prezzo', type: 'money', required: true, showInList: true },
        { key: 'costo', label: 'Costo acquisto', type: 'money' },
        { key: 'attivo', label: 'In catalogo', type: 'boolean', default: true, showInList: true },
      ],
    },
    {
      key: 'varianti',
      label: 'Variante',
      labelPlural: 'Varianti',
      icon: 'Layers',
      titleField: 'nome',
      fields: [
        { key: 'nome', label: 'Variante', type: 'text', required: true, showInList: true },
        { key: 'prodotto', label: 'Prodotto', type: 'relation', relation: 'prodotti-retail', required: true, showInList: true },
        { key: 'taglia', label: 'Taglia / Formato', type: 'text', showInList: true },
        { key: 'colore', label: 'Colore', type: 'text', showInList: true },
        { key: 'barcode', label: 'Codice a barre', type: 'text' },
      ],
    },
    {
      key: 'inventario',
      label: 'Articolo in giacenza',
      labelPlural: 'Inventario',
      icon: 'Warehouse',
      titleField: 'articolo',
      dateField: 'ultimoCarico',
      fields: [
        { key: 'articolo', label: 'Articolo', type: 'text', required: true, showInList: true },
        { key: 'variante', label: 'Variante', type: 'relation', relation: 'varianti', showInList: true },
        { key: 'quantita', label: 'Giacenza', type: 'number', unit: 'pz', required: true, showInList: true },
        { key: 'scortaMinima', label: 'Scorta minima', type: 'number', unit: 'pz', showInList: true },
        { key: 'ubicazione', label: 'Ubicazione', type: 'select', options: ['Negozio', 'Magazzino', 'Vetrina'] },
        { key: 'ultimoCarico', label: 'Ultimo carico', type: 'date' },
      ],
    },
    {
      key: 'scontrini',
      label: 'Scontrino',
      labelPlural: 'Scontrini',
      icon: 'Receipt',
      titleField: 'numero',
      statusField: 'metodo',
      dateField: 'data',
      fields: [
        { key: 'numero', label: 'Scontrino', type: 'text', required: true, showInList: true },
        { key: 'data', label: 'Data e ora', type: 'datetime', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', showInList: true },
        { key: 'articoli', label: 'Articoli', type: 'textarea', placeholder: '1x Camicia lino M, 2x Calze…' },
        { key: 'totale', label: 'Totale', type: 'money', required: true, showInList: true },
        { key: 'metodo', label: 'Pagamento', type: 'select', options: ['Contanti', 'Carta', 'Satispay', 'Buono regalo'], default: 'Carta', showInList: true },
        { key: 'puntiGuadagnati', label: 'Punti fidelity', type: 'number' },
      ],
    },
    {
      key: 'fidelity',
      label: 'Tessera fedeltà',
      labelPlural: 'Fidelity',
      icon: 'Gift',
      titleField: 'tessera',
      statusField: 'livello',
      dateField: 'scadenza',
      fields: [
        { key: 'tessera', label: 'Tessera', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', showInList: true },
        { key: 'punti', label: 'Punti', type: 'number', default: 0, showInList: true },
        { key: 'livello', label: 'Livello', type: 'select', options: ['Base', 'Silver', 'Gold'], default: 'Base', showInList: true },
        { key: 'scadenza', label: 'Scadenza punti', type: 'date', showInList: true },
      ],
    },
  ],

  agendaSources: [
    { entity: 'appuntamenti', dateField: 'data' },
    { entity: 'fidelity', dateField: 'scadenza' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'scontrini', label: 'Vendite' },
    { id: 'prodotti-retail' },
    { id: 'varianti' },
    { id: 'inventario' },
    { id: 'fidelity' },
    { id: 'clienti' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'vendite-oggi', title: 'Incasso di oggi', type: 'kpi', entity: 'scontrini', metric: 'sum', field: 'totale', format: 'money', filters: [{ field: 'data', op: 'today' }], icon: 'Euro' },
    { id: 'scontrini-oggi', title: 'Scontrini oggi', type: 'kpi', entity: 'scontrini', metric: 'count', filters: [{ field: 'data', op: 'today' }], icon: 'Receipt' },
    { id: 'vendite-mese', title: 'Vendite del mese', type: 'kpi', entity: 'scontrini', metric: 'sum', field: 'totale', format: 'money', filters: [{ field: 'data', op: 'thisMonth' }], icon: 'TrendingUp' },
    { id: 'tessere-attive', title: 'Tessere fedeltà', type: 'kpi', entity: 'fidelity', metric: 'count', icon: 'Gift' },
    { id: 'ultimi-scontrini', title: 'Ultime vendite', type: 'list', entity: 'scontrini', sortBy: '-data', limit: 6, span: 2 },
    { id: 'prodotti-categoria', title: 'Prodotti per categoria', type: 'pie', entity: 'prodotti-retail', groupBy: 'categoria', span: 2 },
    { id: 'scontrini-metodo', title: 'Vendite per metodo di pagamento', type: 'bar', entity: 'scontrini', groupBy: 'metodo', span: 2 },
    { id: 'giacenze', title: 'Giacenze più basse', type: 'list', entity: 'inventario', sortBy: 'quantita', limit: 6, span: 2 },
  ],

  documents: [
    { id: 'ricevuta', name: 'Ricevuta di vendita', kind: 'ricevuta', prefix: 'RIC', vatRate: 22 },
    { id: 'fattura', name: 'Fattura', kind: 'fattura', prefix: 'FT', vatRate: 22 },
    { id: 'ordine-fornitore', name: 'Ordine fornitore', kind: 'ordine', prefix: 'ORD', vatRate: 22, defaultLines: [{ descrizione: 'Riassortimento collezione', quantita: 20, prezzo: 25 }] },
    { id: 'ddt', name: 'Documento di trasporto', kind: 'ddt', prefix: 'DDT', vatRate: 22 },
  ],

  automations: [
    { id: 'scorta-bassa', name: 'Scorta bassa', description: 'Notifica quando una giacenza scende sotto la scorta minima.', enabled: true, trigger: { type: 'threshold.below', entity: 'inventario', field: 'quantita', thresholdField: 'scortaMinima' }, action: { type: 'notify', message: 'Scorta bassa: {{title}}', level: 'warning' } },
    { id: 'punti-in-scadenza', name: 'Punti fidelity in scadenza', description: 'Avvisa 30 giorni prima della scadenza dei punti.', enabled: true, trigger: { type: 'date.within', entity: 'fidelity', field: 'scadenza', days: 30 }, action: { type: 'notify', message: 'Punti in scadenza per la tessera {{title}} ({{field:scadenza}})', level: 'info' } },
    { id: 'nuova-tessera', name: 'Nuova tessera', description: 'Notifica ogni nuova tessera fedeltà.', enabled: false, trigger: { type: 'record.created', entity: 'fidelity' }, action: { type: 'notify', message: 'Nuova tessera: {{title}}', level: 'success' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Federica Longo', tipo: 'Privato', email: 'federica.longo@example.com', telefono: '333 8001001', citta: 'Firenze' },
      { id: 'c2', nome: 'Matteo Barbieri', tipo: 'Privato', email: 'matteo.b@example.com', telefono: '347 8002002', citta: 'Prato' },
      { id: 'c3', nome: 'Silvia Greco', tipo: 'Privato', telefono: '320 8003003', citta: 'Firenze' },
      { id: 'c4', nome: 'Studio Dentistico Arno', tipo: 'Azienda', email: 'info@studioarno.example', telefono: '055 220044', citta: 'Firenze', piva: '05544332211' },
      { id: 'c5', nome: 'Roberta Fabbri', tipo: 'Privato', email: 'roberta.fabbri@example.com', telefono: '339 8005005', citta: 'Sesto Fiorentino' },
    ],
    'prodotti-retail': [
      { id: 'p1', nome: 'Camicia in lino', sku: 'CAM-LIN', categoria: 'Abbigliamento', prezzo: 59, costo: 24, attivo: true },
      { id: 'p2', nome: 'Jeans slim', sku: 'JEA-SLM', categoria: 'Abbigliamento', prezzo: 79, costo: 31, attivo: true },
      { id: 'p3', nome: 'Sneakers pelle', sku: 'SNK-PEL', categoria: 'Calzature', prezzo: 95, costo: 42, attivo: true },
      { id: 'p4', nome: 'Borsa a tracolla', sku: 'BOR-TRC', categoria: 'Accessori', prezzo: 69, costo: 28, attivo: true },
      { id: 'p5', nome: 'Candela profumata', sku: 'CAS-CAN', categoria: 'Casa', prezzo: 18, costo: 6, attivo: true },
      { id: 'p6', nome: 'Crema viso idratante', sku: 'COS-CRV', categoria: 'Cosmesi', prezzo: 32, costo: 12, attivo: true },
      { id: 'p7', nome: 'Cappotto lana (collezione scorsa)', sku: 'CAP-LAN', categoria: 'Abbigliamento', prezzo: 149, costo: 70, attivo: false },
    ],
    varianti: [
      { id: 'v1', nome: 'Camicia lino — M bianco', prodotto: 'p1', taglia: 'M', colore: 'Bianco', barcode: '8000000000011' },
      { id: 'v2', nome: 'Camicia lino — L azzurro', prodotto: 'p1', taglia: 'L', colore: 'Azzurro', barcode: '8000000000028' },
      { id: 'v3', nome: 'Jeans slim — 32 blu', prodotto: 'p2', taglia: '32', colore: 'Blu', barcode: '8000000000035' },
      { id: 'v4', nome: 'Sneakers — 42 bianco', prodotto: 'p3', taglia: '42', colore: 'Bianco', barcode: '8000000000042' },
      { id: 'v5', nome: 'Sneakers — 40 nero', prodotto: 'p3', taglia: '40', colore: 'Nero', barcode: '8000000000059' },
      { id: 'v6', nome: 'Candela — lavanda 200 g', prodotto: 'p5', taglia: '200 g', colore: 'Viola', barcode: '8000000000066' },
    ],
    inventario: [
      { id: 'i1', articolo: 'Camicia lino M bianco', variante: 'v1', quantita: 14, scortaMinima: 5, ubicazione: 'Negozio', ultimoCarico: day(-20) },
      { id: 'i2', articolo: 'Camicia lino L azzurro', variante: 'v2', quantita: 3, scortaMinima: 5, ubicazione: 'Negozio', ultimoCarico: day(-20) },
      { id: 'i3', articolo: 'Jeans slim 32 blu', variante: 'v3', quantita: 9, scortaMinima: 4, ubicazione: 'Magazzino', ultimoCarico: day(-35) },
      { id: 'i4', articolo: 'Sneakers 42 bianco', variante: 'v4', quantita: 2, scortaMinima: 3, ubicazione: 'Vetrina', ultimoCarico: day(-12) },
      { id: 'i5', articolo: 'Sneakers 40 nero', variante: 'v5', quantita: 7, scortaMinima: 3, ubicazione: 'Magazzino', ultimoCarico: day(-12) },
      { id: 'i6', articolo: 'Candela lavanda 200 g', variante: 'v6', quantita: 30, scortaMinima: 10, ubicazione: 'Negozio', ultimoCarico: day(-6) },
    ],
    scontrini: [
      { id: 'sc1', numero: 'SC-0451', data: at(0, '10:15'), cliente: 'c1', articoli: '1x Camicia lino M bianco, 1x Candela lavanda', totale: 77, metodo: 'Carta', puntiGuadagnati: 77 },
      { id: 'sc2', numero: 'SC-0452', data: at(0, '11:40'), articoli: '1x Sneakers 42 bianco', totale: 95, metodo: 'Contanti', puntiGuadagnati: 0 },
      { id: 'sc3', numero: 'SC-0453', data: at(0, '12:10'), cliente: 'c3', articoli: '1x Crema viso, 2x Candela lavanda', totale: 68, metodo: 'Satispay', puntiGuadagnati: 68 },
      { id: 'sc4', numero: 'SC-0449', data: at(-1, '17:30'), cliente: 'c2', articoli: '2x Jeans slim 32 blu', totale: 158, metodo: 'Carta', puntiGuadagnati: 158 },
      { id: 'sc5', numero: 'SC-0447', data: at(-2, '16:05'), cliente: 'c5', articoli: '1x Borsa a tracolla', totale: 69, metodo: 'Buono regalo', puntiGuadagnati: 69 },
      { id: 'sc6', numero: 'SC-0440', data: at(-5, '18:45'), cliente: 'c1', articoli: '2x Camicia lino L azzurro', totale: 118, metodo: 'Carta', puntiGuadagnati: 118 },
    ],
    fidelity: [
      { id: 'f1', tessera: 'FID-1001', cliente: 'c1', punti: 420, livello: 'Gold', scadenza: day(200) },
      { id: 'f2', tessera: 'FID-1002', cliente: 'c2', punti: 180, livello: 'Silver', scadenza: day(18) },
      { id: 'f3', tessera: 'FID-1003', cliente: 'c3', punti: 68, livello: 'Base', scadenza: day(300) },
      { id: 'f4', tessera: 'FID-1004', cliente: 'c5', punti: 215, livello: 'Silver', scadenza: day(25) },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Personal shopping — Longo', cliente: 'c1', data: at(2, '16:00'), durata: 60, operatore: 'Elisa', stato: 'Confermato' },
      { id: 'a2', titolo: 'Visita agente collezione primavera', data: at(4, '10:00'), durata: 90, stato: 'Confermato' },
    ],
    documenti: [
      { id: 'd1', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura', cliente: 'c4', data: day(-9), stato: 'Pagato', iva: 22, righe: [{ descrizione: 'Camicie divisa studio', quantita: 8, prezzo: 45 }] },
      { id: 'd2', numero: 'ORD-2026-001', tipo: 'ordine', template: 'ordine-fornitore', data: day(-3), stato: 'Inviato', iva: 22, righe: [{ descrizione: 'Riassortimento camicie lino', quantita: 30, prezzo: 24 }, { descrizione: 'Riassortimento sneakers', quantita: 12, prezzo: 42 }] },
      { id: 'd3', numero: 'RIC-2026-001', tipo: 'ricevuta', template: 'ricevuta', cliente: 'c2', data: day(-1), stato: 'Pagato', iva: 22, righe: [{ descrizione: 'Jeans slim', quantita: 2, prezzo: 79 }] },
    ],
  }),
});
