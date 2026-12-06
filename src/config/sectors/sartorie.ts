import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 🧵 Sartorie e riparazioni — lavori su capi, prove, misure e merceria.
 */
export default defineSector({
  id: 'sartorie',
  name: 'Sartorie e riparazioni',
  emoji: '🧵',
  family: 'tecnici',
  description: 'Sartorie e laboratori di riparazione: capi ricevuti, prove, misure dei clienti e scorte di tessuti e merceria.',
  accent: '#86198f',

  entities: [
    {
      key: 'lavori-sartoria',
      label: 'Lavoro',
      labelPlural: 'Lavori su capi',
      icon: 'Shirt',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'dataConsegna',
      fields: [
        { key: 'titolo', label: 'Lavoro', type: 'text', required: true, showInList: true, placeholder: 'Es. Orlo pantalone blu' },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'capo', label: 'Capo', type: 'select', options: ['Pantalone', 'Giacca', 'Abito', 'Gonna', 'Camicia', 'Cappotto', 'Abito da sposa', 'Jeans'], showInList: true },
        { key: 'tipoLavoro', label: 'Tipo di lavoro', type: 'select', options: ['Orlo', 'Stringere', 'Allargare', 'Cerniera', 'Rammendo', 'Su misura'], showInList: true },
        { key: 'dataConsegna', label: 'Consegna prevista', type: 'date', required: true, showInList: true },
        { key: 'prezzo', label: 'Prezzo', type: 'money', required: true, showInList: true },
        { key: 'acconto', label: 'Acconto ricevuto', type: 'money' },
        { key: 'sarta', label: 'Sarta / sarto', type: 'text' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Ricevuto', 'In lavorazione', 'Pronto', 'Consegnato'], default: 'Ricevuto', showInList: true },
        { key: 'note', label: 'Note', type: 'textarea' },
      ],
    },
    {
      key: 'prove-abito',
      label: 'Prova',
      labelPlural: 'Prove abito',
      icon: 'Ruler',
      titleField: 'titolo',
      statusField: 'esito',
      dateField: 'data',
      fields: [
        { key: 'titolo', label: 'Prova', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'lavoro', label: 'Lavoro', type: 'relation', relation: 'lavori-sartoria', showInList: true },
        { key: 'data', label: 'Data e ora', type: 'datetime', required: true, showInList: true },
        { key: 'numeroProva', label: 'Numero prova', type: 'number', default: 1 },
        { key: 'esito', label: 'Esito', type: 'select', options: ['Da fare', 'Ok', 'Modifiche richieste'], default: 'Da fare', showInList: true },
        { key: 'note', label: 'Modifiche da fare', type: 'textarea' },
      ],
    },
    {
      key: 'misure-clienti',
      label: 'Scheda misure',
      labelPlural: 'Misure clienti',
      icon: 'ClipboardList',
      titleField: 'titolo',
      dateField: 'dataRilievo',
      fields: [
        { key: 'titolo', label: 'Scheda', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'torace', label: 'Torace', type: 'number', unit: 'cm', showInList: true },
        { key: 'vita', label: 'Vita', type: 'number', unit: 'cm', showInList: true },
        { key: 'fianchi', label: 'Fianchi', type: 'number', unit: 'cm' },
        { key: 'spalle', label: 'Spalle', type: 'number', unit: 'cm' },
        { key: 'manica', label: 'Lunghezza manica', type: 'number', unit: 'cm' },
        { key: 'gamba', label: 'Lunghezza gamba interna', type: 'number', unit: 'cm' },
        { key: 'dataRilievo', label: 'Data rilievo', type: 'date', showInList: true },
      ],
    },
    {
      key: 'merceria',
      label: 'Articolo di merceria',
      labelPlural: 'Tessuti e merceria',
      icon: 'Layers',
      titleField: 'nome',
      fields: [
        { key: 'nome', label: 'Articolo', type: 'text', required: true, showInList: true },
        { key: 'categoria', label: 'Categoria', type: 'select', options: ['Tessuto', 'Fodera', 'Filo', 'Cerniere', 'Bottoni', 'Teletta'], showInList: true },
        { key: 'colore', label: 'Colore', type: 'text', showInList: true },
        { key: 'quantita', label: 'Giacenza', type: 'number', unit: 'pz/m', showInList: true },
        { key: 'scortaMinima', label: 'Scorta minima', type: 'number', unit: 'pz/m' },
        { key: 'costo', label: 'Costo unitario', type: 'money' },
      ],
    },
  ],

  coreEntities: {
    appuntamenti: {
      extraFields: [
        { key: 'lavoro', label: 'Lavoro', type: 'relation', relation: 'lavori-sartoria', showInList: true },
      ],
    },
  },

  agendaSources: [
    { entity: 'appuntamenti', dateField: 'data' },
    { entity: 'prove-abito', dateField: 'data' },
    { entity: 'lavori-sartoria', dateField: 'dataConsegna' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'lavori-sartoria', label: 'Lavori su capi' },
    { id: 'prove-abito' },
    { id: 'misure-clienti' },
    { id: 'merceria', label: 'Tessuti e merceria' },
    { id: 'appuntamenti', label: 'Ritiri e consegne' },
    { id: 'clienti' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'app-oggi', title: 'Appuntamenti oggi', type: 'kpi', entity: 'appuntamenti', metric: 'count', filters: [{ field: 'data', op: 'today' }], icon: 'CalendarCheck' },
    { id: 'lavori-corso', title: 'Capi in lavorazione', type: 'kpi', entity: 'lavori-sartoria', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'In lavorazione' }], icon: 'Scissors' },
    { id: 'capi-pronti', title: 'Capi pronti da ritirare', type: 'kpi', entity: 'lavori-sartoria', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'Pronto' }], icon: 'CircleCheck' },
    { id: 'valore-aperti', title: 'Valore lavori aperti', type: 'kpi', entity: 'lavori-sartoria', metric: 'sum', field: 'prezzo', format: 'money', filters: [{ field: 'stato', op: 'neq', value: 'Consegnato' }], icon: 'Euro' },
    { id: 'prossime-consegne', title: 'Prossime consegne', type: 'list', entity: 'lavori-sartoria', filters: [{ field: 'dataConsegna', op: 'future' }], sortBy: 'dataConsegna', limit: 6, span: 2 },
    { id: 'lavori-tipo', title: 'Lavori per tipo', type: 'pie', entity: 'lavori-sartoria', groupBy: 'tipoLavoro', span: 2 },
    { id: 'lavori-stato', title: 'Lavori per stato', type: 'bar', entity: 'lavori-sartoria', groupBy: 'stato', span: 2 },
    { id: 'prossime-prove', title: 'Prossime prove', type: 'list', entity: 'prove-abito', filters: [{ field: 'data', op: 'future' }], sortBy: 'data', limit: 6, span: 2 },
  ],

  documents: [
    { id: 'ricevuta', name: 'Ricevuta riparazione', kind: 'ricevuta', prefix: 'RIC', vatRate: 22, defaultLines: [{ descrizione: 'Orlo pantalone', quantita: 1, prezzo: 12 }] },
    { id: 'preventivo-misura', name: 'Preventivo capo su misura', kind: 'preventivo', prefix: 'PRV', vatRate: 22, defaultLines: [{ descrizione: 'Confezione abito su misura', quantita: 1, prezzo: 650 }, { descrizione: 'Tessuto (al metro)', quantita: 3, prezzo: 45 }] },
    { id: 'fattura', name: 'Fattura', kind: 'fattura', prefix: 'FT', vatRate: 22 },
  ],

  automations: [
    { id: 'consegna-vicina', name: 'Consegna in arrivo', description: 'Avvisa due giorni prima della consegna di un capo non ancora pronto.', enabled: true, trigger: { type: 'date.within', entity: 'lavori-sartoria', field: 'dataConsegna', days: 2, filters: [{ field: 'stato', op: 'neq', value: 'Consegnato' }] }, action: { type: 'notify', message: 'Consegna vicina: {{title}}', level: 'warning' } },
    { id: 'capo-pronto', name: 'Capo pronto', description: 'Ricorda di avvisare il cliente quando un capo è pronto.', enabled: true, trigger: { type: 'field.equals', entity: 'lavori-sartoria', field: 'stato', value: 'Pronto' }, action: { type: 'notify', message: 'Avvisare il cliente, capo pronto: {{title}}', level: 'success' } },
    { id: 'scorta-merceria', name: 'Merceria in esaurimento', description: 'Avvisa quando un articolo scende sotto la scorta minima.', enabled: false, trigger: { type: 'threshold.below', entity: 'merceria', field: 'quantita', thresholdField: 'scortaMinima' }, action: { type: 'notify', message: 'Riordinare: {{title}}', level: 'warning' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Francesca Lombardi', tipo: 'Privato', email: 'francesca.lombardi@example.com', telefono: '333 2211445', citta: 'Bologna' },
      { id: 'c2', nome: 'Matteo Serra', tipo: 'Privato', email: 'matteo.serra@example.com', telefono: '347 8899001', citta: 'Bologna' },
      { id: 'c3', nome: 'Giorgia Fabbri', tipo: 'Privato', telefono: '320 5566778', citta: 'Casalecchio di Reno' },
      { id: 'c4', nome: 'Boutique Le Due Torri', tipo: 'Azienda', email: 'ordini@leduetorri.example', telefono: '051 2233445', citta: 'Bologna', piva: '03456789012' },
      { id: 'c5', nome: 'Luca Benassi', tipo: 'Privato', email: 'luca.benassi@example.com', telefono: '339 6677889', citta: 'San Lazzaro di Savena' },
    ],
    'lavori-sartoria': [
      { id: 'l1', titolo: 'Orlo pantalone grigio', cliente: 'c2', capo: 'Pantalone', tipoLavoro: 'Orlo', dataConsegna: day(1), prezzo: 12, sarta: 'Anna', stato: 'Pronto' },
      { id: 'l2', titolo: 'Stringere giacca blu', cliente: 'c5', capo: 'Giacca', tipoLavoro: 'Stringere', dataConsegna: day(3), prezzo: 45, acconto: 20, sarta: 'Anna', stato: 'In lavorazione' },
      { id: 'l3', titolo: 'Abito da sposa — adattamento', cliente: 'c1', capo: 'Abito da sposa', tipoLavoro: 'Stringere', dataConsegna: day(20), prezzo: 280, acconto: 100, sarta: 'Rosa', stato: 'In lavorazione', note: 'Seconda prova prevista la prossima settimana.' },
      { id: 'l4', titolo: 'Cerniera jeans', cliente: 'c3', capo: 'Jeans', tipoLavoro: 'Cerniera', dataConsegna: day(2), prezzo: 15, sarta: 'Anna', stato: 'Ricevuto' },
      { id: 'l5', titolo: 'Orli 10 pantaloni vetrina', cliente: 'c4', capo: 'Pantalone', tipoLavoro: 'Orlo', dataConsegna: day(4), prezzo: 100, sarta: 'Rosa', stato: 'In lavorazione' },
      { id: 'l6', titolo: 'Rammendo cappotto cammello', cliente: 'c2', capo: 'Cappotto', tipoLavoro: 'Rammendo', dataConsegna: day(-2), prezzo: 30, sarta: 'Anna', stato: 'Consegnato' },
      { id: 'l7', titolo: 'Camicia su misura', cliente: 'c5', capo: 'Camicia', tipoLavoro: 'Su misura', dataConsegna: day(12), prezzo: 120, acconto: 50, sarta: 'Rosa', stato: 'Ricevuto' },
      { id: 'l8', titolo: 'Allargare gonna nera', cliente: 'c3', capo: 'Gonna', tipoLavoro: 'Allargare', dataConsegna: day(0), prezzo: 22, sarta: 'Anna', stato: 'Pronto' },
    ],
    'prove-abito': [
      { id: 'p1', titolo: 'Prima prova abito sposa', cliente: 'c1', lavoro: 'l3', data: at(-6, '17:00'), numeroProva: 1, esito: 'Modifiche richieste', note: 'Stringere in vita 2 cm, accorciare strascico.' },
      { id: 'p2', titolo: 'Seconda prova abito sposa', cliente: 'c1', lavoro: 'l3', data: at(5, '17:00'), numeroProva: 2, esito: 'Da fare' },
      { id: 'p3', titolo: 'Prova giacca blu', cliente: 'c5', lavoro: 'l2', data: at(0, '18:00'), numeroProva: 1, esito: 'Da fare' },
      { id: 'p4', titolo: 'Prova camicia su misura', cliente: 'c5', lavoro: 'l7', data: at(7, '12:30'), numeroProva: 1, esito: 'Da fare' },
      { id: 'p5', titolo: 'Prova gonna', cliente: 'c3', lavoro: 'l8', data: at(-1, '16:00'), numeroProva: 1, esito: 'Ok' },
    ],
    'misure-clienti': [
      { id: 'mi1', titolo: 'Misure Francesca Lombardi', cliente: 'c1', torace: 88, vita: 68, fianchi: 94, spalle: 39, manica: 58, gamba: 78, dataRilievo: day(-40) },
      { id: 'mi2', titolo: 'Misure Matteo Serra', cliente: 'c2', torace: 100, vita: 86, fianchi: 100, spalle: 46, manica: 64, gamba: 82, dataRilievo: day(-120) },
      { id: 'mi3', titolo: 'Misure Giorgia Fabbri', cliente: 'c3', torace: 90, vita: 72, fianchi: 98, spalle: 40, gamba: 76, dataRilievo: day(-15) },
      { id: 'mi4', titolo: 'Misure Luca Benassi', cliente: 'c5', torace: 104, vita: 90, fianchi: 102, spalle: 47, manica: 65, gamba: 84, dataRilievo: day(-10) },
      { id: 'mi5', titolo: 'Taglie standard Boutique Le Due Torri', cliente: 'c4', gamba: 80, dataRilievo: day(-60) },
    ],
    merceria: [
      { id: 'me1', nome: 'Lana fresca 120s', categoria: 'Tessuto', colore: 'Blu notte', quantita: 6, scortaMinima: 3, costo: 38 },
      { id: 'me2', nome: 'Fodera viscosa', categoria: 'Fodera', colore: 'Nero', quantita: 2, scortaMinima: 5, costo: 9 },
      { id: 'me3', nome: 'Filo poliestere 500 m', categoria: 'Filo', colore: 'Assortiti', quantita: 40, scortaMinima: 15, costo: 2.5 },
      { id: 'me4', nome: 'Cerniera metallo 18 cm', categoria: 'Cerniere', colore: 'Ottone', quantita: 4, scortaMinima: 10, costo: 1.8 },
      { id: 'me5', nome: 'Bottoni corno 20 mm', categoria: 'Bottoni', colore: 'Marrone', quantita: 60, scortaMinima: 24, costo: 0.9 },
      { id: 'me6', nome: 'Teletta adesiva', categoria: 'Teletta', colore: 'Bianco', quantita: 8, scortaMinima: 4, costo: 6 },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Ritiro orlo pantalone — Serra', cliente: 'c2', lavoro: 'l1', data: at(0, '09:30'), durata: 15, operatore: 'Anna', stato: 'Confermato' },
      { id: 'a2', titolo: 'Consegna capi vetrina — Boutique', cliente: 'c4', lavoro: 'l5', data: at(0, '11:00'), durata: 30, operatore: 'Rosa', stato: 'Completato' },
      { id: 'a3', titolo: 'Ritiro gonna — Fabbri', cliente: 'c3', lavoro: 'l8', data: at(0, '15:00'), durata: 15, operatore: 'Anna', stato: 'Confermato' },
      { id: 'a4', titolo: 'Presa misure camicia — Benassi', cliente: 'c5', lavoro: 'l7', data: at(0, '18:30'), durata: 30, operatore: 'Rosa', stato: 'In attesa' },
      { id: 'a5', titolo: 'Consegna cerniera jeans — Fabbri', cliente: 'c3', lavoro: 'l4', data: at(2, '10:00'), durata: 15, operatore: 'Anna', stato: 'Confermato' },
      { id: 'a6', titolo: 'Ritiro giacca — Benassi', cliente: 'c5', lavoro: 'l2', data: at(3, '17:30'), durata: 15, operatore: 'Anna', stato: 'Confermato' },
      { id: 'a7', titolo: 'Consulenza abito cerimonia — Lombardi', cliente: 'c1', data: at(6, '16:00'), durata: 45, operatore: 'Rosa', stato: 'In attesa' },
    ],
    documenti: [
      { id: 'd1', numero: 'RIC-2026-001', tipo: 'ricevuta', template: 'ricevuta', cliente: 'c2', data: day(-2), stato: 'Pagato', iva: 22, righe: [{ descrizione: 'Rammendo cappotto', quantita: 1, prezzo: 30 }] },
      { id: 'd2', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-misura', cliente: 'c5', data: day(-9), stato: 'Accettato', iva: 22, righe: [{ descrizione: 'Camicia su misura', quantita: 1, prezzo: 120 }] },
      { id: 'd3', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura', cliente: 'c4', data: day(-20), stato: 'Inviato', iva: 22, righe: [{ descrizione: 'Orli pantaloni vetrina', quantita: 10, prezzo: 10 }, { descrizione: 'Stringere giacche', quantita: 3, prezzo: 40 }] },
    ],
  }),
});
