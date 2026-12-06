import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 💊 Farmacie / Parafarmacie — prodotti, scadenze, ricette, ordini al grossista e consegne.
 */
export default defineSector({
  id: 'farmacie',
  name: 'Farmacie / Parafarmacie',
  emoji: '💊',
  family: 'benessere-salute',
  description: 'Farmacie e parafarmacie: prodotti con scadenze e scorte, ricette, ordini al grossista e consegne a domicilio.',
  accent: '#0d9488',

  coreEntities: {
    clienti: { label: 'Cliente', labelPlural: 'Clienti' },
  },

  entities: [
    {
      key: 'prodotti-farmacia',
      label: 'Prodotto',
      labelPlural: 'Prodotti',
      icon: 'Pill',
      titleField: 'nome',
      dateField: 'scadenza',
      fields: [
        { key: 'nome', label: 'Prodotto', type: 'text', required: true, showInList: true },
        { key: 'categoria', label: 'Categoria', type: 'select', options: ['Farmaco SOP/OTC', 'Integratore', 'Dermocosmesi', 'Igiene e prima infanzia', 'Dispositivo medico'], showInList: true },
        { key: 'lotto', label: 'Lotto', type: 'text' },
        { key: 'quantita', label: 'Quantità', type: 'number', unit: 'pz', required: true, showInList: true },
        { key: 'scortaMinima', label: 'Scorta minima', type: 'number', unit: 'pz', showInList: true },
        { key: 'prezzo', label: 'Prezzo', type: 'money', showInList: true },
        { key: 'scadenza', label: 'Scadenza', type: 'date', required: true, showInList: true },
      ],
    },
    {
      key: 'ricette-mediche',
      label: 'Ricetta',
      labelPlural: 'Ricette',
      icon: 'FileSignature',
      titleField: 'codice',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'codice', label: 'Codice ricetta', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Paziente', type: 'relation', relation: 'clienti', showInList: true },
        { key: 'tipo', label: 'Tipo', type: 'select', options: ['SSN', 'Bianca', 'Ripetibile', 'Galenica'], showInList: true },
        { key: 'data', label: 'Data presentazione', type: 'date', required: true, showInList: true },
        { key: 'medicinale', label: 'Medicinale', type: 'text' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Ricevuta', 'In preparazione', 'Pronta', 'Consegnata'], default: 'Ricevuta', showInList: true },
      ],
    },
    {
      key: 'ordini-grossista',
      label: 'Ordine al grossista',
      labelPlural: 'Ordini grossista',
      icon: 'Truck',
      titleField: 'codice',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'codice', label: 'Ordine', type: 'text', required: true, showInList: true },
        { key: 'grossista', label: 'Grossista', type: 'select', options: ['Alliance Distribuzione', 'Farmacentro', 'Comifar'], showInList: true },
        { key: 'data', label: 'Data consegna prevista', type: 'date', required: true, showInList: true },
        { key: 'importo', label: 'Importo', type: 'money', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Bozza', 'Inviato', 'In consegna', 'Ricevuto'], default: 'Bozza', showInList: true },
      ],
    },
    {
      key: 'consegne-domicilio',
      label: 'Consegna a domicilio',
      labelPlural: 'Consegne a domicilio',
      icon: 'Navigation',
      titleField: 'indirizzo',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'indirizzo', label: 'Indirizzo', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', showInList: true },
        { key: 'data', label: 'Data e ora', type: 'datetime', required: true, showInList: true },
        { key: 'fattorino', label: 'Fattorino', type: 'text' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Da consegnare', 'In viaggio', 'Consegnata'], default: 'Da consegnare', showInList: true },
      ],
    },
  ],

  agendaSources: [
    { entity: 'consegne-domicilio', dateField: 'data' },
    { entity: 'ordini-grossista', dateField: 'data' },
    { entity: 'appuntamenti', dateField: 'data' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'prodotti-farmacia', label: 'Prodotti & Scadenze' },
    { id: 'ricette-mediche' },
    { id: 'ordini-grossista' },
    { id: 'consegne-domicilio' },
    { id: 'clienti' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'in-scadenza', title: 'Prodotti in scadenza (60 gg)', type: 'kpi', entity: 'prodotti-farmacia', metric: 'count', filters: [{ field: 'scadenza', op: 'within', value: 60 }], icon: 'TriangleAlert' },
    { id: 'pezzi-magazzino', title: 'Pezzi a magazzino', type: 'kpi', entity: 'prodotti-farmacia', metric: 'sum', field: 'quantita', icon: 'Boxes' },
    { id: 'ricette-aperte', title: 'Ricette da evadere', type: 'kpi', entity: 'ricette-mediche', metric: 'count', filters: [{ field: 'stato', op: 'neq', value: 'Consegnata' }], icon: 'FileSignature' },
    { id: 'ordini-in-corso', title: 'Valore ordini in corso', type: 'kpi', entity: 'ordini-grossista', metric: 'sum', field: 'importo', format: 'money', filters: [{ field: 'stato', op: 'neq', value: 'Ricevuto' }], icon: 'Euro' },
    { id: 'scadenze-vicine', title: 'Prossime scadenze', type: 'list', entity: 'prodotti-farmacia', filters: [{ field: 'scadenza', op: 'future' }], sortBy: 'scadenza', limit: 6, span: 2 },
    { id: 'prodotti-categoria', title: 'Prodotti per categoria', type: 'pie', entity: 'prodotti-farmacia', groupBy: 'categoria', span: 2 },
    { id: 'ricette-stato', title: 'Ricette per stato', type: 'bar', entity: 'ricette-mediche', groupBy: 'stato', span: 2 },
    { id: 'consegne-programmate', title: 'Consegne a domicilio', type: 'list', entity: 'consegne-domicilio', filters: [{ field: 'stato', op: 'neq', value: 'Consegnata' }], sortBy: 'data', limit: 5, span: 2 },
  ],

  documents: [
    { id: 'ricevuta', name: 'Ricevuta / scontrino parlante', kind: 'ricevuta', prefix: 'RIC', vatRate: 10 },
    { id: 'fattura', name: 'Fattura', kind: 'fattura', prefix: 'FT', vatRate: 22 },
    { id: 'ordine-grossista', name: 'Ordine al grossista', kind: 'ordine', prefix: 'ORD', vatRate: 10 },
    { id: 'preventivo-galenico', name: 'Preventivo preparato galenico', kind: 'preventivo', prefix: 'PRV', vatRate: 10, defaultLines: [{ descrizione: 'Preparazione galenica magistrale', quantita: 1, prezzo: 25 }] },
  ],

  automations: [
    { id: 'prodotti-scadenza', name: 'Prodotti in scadenza', description: 'Avvisa 30 giorni prima della scadenza di un prodotto.', enabled: true, trigger: { type: 'date.within', entity: 'prodotti-farmacia', field: 'scadenza', days: 30 }, action: { type: 'notify', message: 'In scadenza: {{title}} (lotto {{field:lotto}})', level: 'warning' } },
    { id: 'scorta-minima', name: 'Scorta minima raggiunta', description: 'Notifica quando un prodotto scende sotto la scorta minima.', enabled: true, trigger: { type: 'threshold.below', entity: 'prodotti-farmacia', field: 'quantita', thresholdField: 'scortaMinima' }, action: { type: 'notify', message: 'Scorta bassa: {{title}} ({{field:quantita}} pz)', level: 'warning' } },
    { id: 'ricetta-pronta', name: 'Ricetta pronta al ritiro', description: 'Notifica quando una ricetta passa a Pronta.', enabled: true, trigger: { type: 'field.equals', entity: 'ricette-mediche', field: 'stato', value: 'Pronta' }, action: { type: 'notify', message: 'Ricetta pronta al ritiro: {{title}}', level: 'success' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Maria Lombardi', tipo: 'Privato', email: 'maria.lombardi@example.com', telefono: '333 4001122', citta: 'Parma' },
      { id: 'c2', nome: 'Franco Bertolini', tipo: 'Privato', telefono: '347 5552211', citta: 'Parma', note: 'Terapia cronica, consegna a domicilio' },
      { id: 'c3', nome: 'RSA Villa Serena', tipo: 'Azienda', email: 'farmacia@villaserena.example', telefono: '0521 334455', citta: 'Collecchio', piva: '02345678901' },
      { id: 'c4', nome: 'Chiara Fontana', tipo: 'Privato', email: 'chiara.fontana@example.com', telefono: '320 7788990', citta: 'Parma' },
      { id: 'c5', nome: 'Palestra FitLife', tipo: 'Azienda', email: 'info@fitlife.example', telefono: '0521 998877', citta: 'Parma', piva: '02345678912' },
    ],
    'prodotti-farmacia': [
      { id: 'pf1', nome: 'Paracetamolo 500 mg 20 cpr', categoria: 'Farmaco SOP/OTC', lotto: 'L24A117', quantita: 48, scortaMinima: 20, prezzo: 5.9, scadenza: day(240) },
      { id: 'pf2', nome: 'Ibuprofene 400 mg 12 cpr', categoria: 'Farmaco SOP/OTC', lotto: 'L24B032', quantita: 8, scortaMinima: 15, prezzo: 7.2, scadenza: day(20) },
      { id: 'pf3', nome: 'Vitamina D3 gocce 20 ml', categoria: 'Integratore', lotto: 'VD3-552', quantita: 25, scortaMinima: 10, prezzo: 14.5, scadenza: day(45) },
      { id: 'pf4', nome: 'Crema solare SPF 50+', categoria: 'Dermocosmesi', lotto: 'CS-2310', quantita: 12, scortaMinima: 6, prezzo: 18.9, scadenza: day(-5) },
      { id: 'pf5', nome: 'Misuratore di pressione da braccio', categoria: 'Dispositivo medico', lotto: 'MP-8891', quantita: 4, scortaMinima: 3, prezzo: 39, scadenza: day(700) },
      { id: 'pf6', nome: 'Latte in polvere 1 (800 g)', categoria: 'Igiene e prima infanzia', lotto: 'LP-1190', quantita: 14, scortaMinima: 8, prezzo: 21.5, scadenza: day(12) },
      { id: 'pf7', nome: 'Fermenti lattici 10 flaconcini', categoria: 'Integratore', lotto: 'FL-7421', quantita: 30, scortaMinima: 12, prezzo: 12.8, scadenza: day(150) },
    ],
    'ricette-mediche': [
      { id: 'rm1', codice: 'RX-2026-0481', cliente: 'c2', tipo: 'SSN', data: day(0), medicinale: 'Amlodipina 5 mg', stato: 'In preparazione' },
      { id: 'rm2', codice: 'RX-2026-0479', cliente: 'c1', tipo: 'Ripetibile', data: day(-1), medicinale: 'Levotiroxina 75 mcg', stato: 'Pronta' },
      { id: 'rm3', codice: 'RX-2026-0470', cliente: 'c3', tipo: 'SSN', data: day(-3), medicinale: 'Terapia mensile ospiti', stato: 'Consegnata' },
      { id: 'rm4', codice: 'RX-2026-0485', cliente: 'c4', tipo: 'Bianca', data: day(0), medicinale: 'Amoxicillina 1 g', stato: 'Ricevuta' },
      { id: 'rm5', codice: 'RX-2026-0462', cliente: 'c1', tipo: 'Galenica', data: day(-6), medicinale: 'Crema galenica al cortisone', stato: 'Consegnata' },
    ],
    'ordini-grossista': [
      { id: 'og1', codice: 'OG-0917', grossista: 'Alliance Distribuzione', data: day(1), importo: 1840, stato: 'In consegna' },
      { id: 'og2', codice: 'OG-0918', grossista: 'Farmacentro', data: day(3), importo: 620, stato: 'Inviato' },
      { id: 'og3', codice: 'OG-0914', grossista: 'Comifar', data: day(-4), importo: 2210, stato: 'Ricevuto' },
      { id: 'og4', codice: 'OG-0919', grossista: 'Alliance Distribuzione', data: day(5), importo: 380, stato: 'Bozza' },
    ],
    'consegne-domicilio': [
      { id: 'cd1', indirizzo: 'Via Garibaldi 12, Parma', cliente: 'c2', data: at(0, '17:30'), fattorino: 'Davide', stato: 'Da consegnare' },
      { id: 'cd2', indirizzo: 'Strada Farini 40, Parma', cliente: 'c1', data: at(1, '10:00'), fattorino: 'Davide', stato: 'Da consegnare' },
      { id: 'cd3', indirizzo: 'Via Roma 3, Collecchio', cliente: 'c3', data: at(0, '09:00'), fattorino: 'Luisa', stato: 'In viaggio' },
      { id: 'cd4', indirizzo: 'Via Mazzini 22, Parma', cliente: 'c4', data: at(-2, '18:00'), fattorino: 'Davide', stato: 'Consegnata' },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Misurazione pressione e glicemia', cliente: 'c1', data: at(1, '11:30'), durata: 20, stato: 'Confermato' },
      { id: 'a2', titolo: 'Consulenza dermocosmetica', cliente: 'c4', data: at(3, '16:00'), durata: 30, stato: 'In attesa' },
      { id: 'a3', titolo: 'Visita informatore scientifico', data: at(-2, '10:00'), durata: 30, stato: 'Completato' },
    ],
    documenti: [
      { id: 'd1', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura', cliente: 'c3', data: day(-10), stato: 'Pagato', iva: 22, righe: [{ descrizione: 'Fornitura presidi e parafarmaci mensile', quantita: 1, prezzo: 940 }] },
      { id: 'd2', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-galenico', cliente: 'c4', data: day(-2), stato: 'Inviato', iva: 10, righe: [{ descrizione: 'Preparazione galenica magistrale', quantita: 2, prezzo: 25 }] },
      { id: 'd3', numero: 'ORD-2026-001', tipo: 'ordine', template: 'ordine-grossista', data: day(-1), stato: 'Inviato', iva: 10, righe: [{ descrizione: 'Ordine settimanale farmaci OTC', quantita: 1, prezzo: 1840 }] },
    ],
  }),
});
