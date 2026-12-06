import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 🪚 Falegnamerie — commesse su misura, rilievi, lavorazioni in laboratorio e magazzino legname.
 */
export default defineSector({
  id: 'falegnamerie',
  name: 'Falegnamerie',
  emoji: '🪚',
  family: 'tecnici',
  description: 'Per falegnami e mobilifici artigianali: lavori su misura, misure prese dai clienti, fasi in laboratorio e scorte di legname.',
  accent: '#92400e',

  entities: [
    {
      key: 'commesse-falegnameria',
      label: 'Commessa',
      labelPlural: 'Commesse',
      icon: 'Hammer',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'consegnaPrevista',
      fields: [
        { key: 'titolo', label: 'Lavoro', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'tipo', label: 'Tipo', type: 'select', options: ['Cucina su misura', 'Armadio', 'Porte interne', 'Serramenti', 'Restauro', 'Arredo negozio'], showInList: true },
        { key: 'essenza', label: 'Legno', type: 'select', options: ['Rovere', 'Noce', 'Abete', 'Faggio', 'Castagno', 'Multistrato', 'MDF laccato'], showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Da progettare', 'In produzione', 'Verniciatura', 'Montaggio', 'Consegnata'], default: 'Da progettare', showInList: true },
        { key: 'consegnaPrevista', label: 'Consegna prevista', type: 'date', showInList: true },
        { key: 'importo', label: 'Importo', type: 'money', showInList: true },
        { key: 'acconto', label: 'Acconto ricevuto', type: 'money' },
        { key: 'avanzamento', label: 'Avanzamento', type: 'number', unit: '%', default: 0 },
        { key: 'note', label: 'Note', type: 'textarea' },
      ],
    },
    {
      key: 'rilievi-misure',
      label: 'Rilievo misure',
      labelPlural: 'Rilievi misure',
      icon: 'Ruler',
      titleField: 'titolo',
      dateField: 'data',
      fields: [
        { key: 'titolo', label: 'Rilievo', type: 'text', required: true, showInList: true },
        { key: 'commessa', label: 'Commessa', type: 'relation', relation: 'commesse-falegnameria', required: true, showInList: true },
        { key: 'ambiente', label: 'Ambiente', type: 'text', showInList: true, placeholder: 'Es. camera da letto, parete nord' },
        { key: 'larghezza', label: 'Larghezza', type: 'number', unit: 'cm', showInList: true },
        { key: 'altezza', label: 'Altezza', type: 'number', unit: 'cm', showInList: true },
        { key: 'profondita', label: 'Profondità', type: 'number', unit: 'cm' },
        { key: 'data', label: 'Data rilievo', type: 'date', showInList: true },
        { key: 'note', label: 'Note (fuori squadra, prese, tubi)', type: 'textarea' },
      ],
    },
    {
      key: 'lavorazioni-laboratorio',
      label: 'Lavorazione',
      labelPlural: 'Lavorazioni',
      icon: 'Axe',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'titolo', label: 'Lavorazione', type: 'text', required: true, showInList: true },
        { key: 'commessa', label: 'Commessa', type: 'relation', relation: 'commesse-falegnameria', required: true, showInList: true },
        { key: 'fase', label: 'Fase', type: 'select', options: ['Taglio', 'Piallatura', 'Assemblaggio', 'Levigatura', 'Verniciatura', 'Montaggio'], showInList: true },
        { key: 'operatore', label: 'Operatore', type: 'text', showInList: true },
        { key: 'data', label: 'Data', type: 'date', required: true, showInList: true },
        { key: 'ore', label: 'Ore', type: 'number', unit: 'h' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Da fare', 'In corso', 'Fatta'], default: 'Da fare', showInList: true },
      ],
    },
    {
      key: 'legname-magazzino',
      label: 'Materiale',
      labelPlural: 'Legname e materiali',
      icon: 'Warehouse',
      titleField: 'nome',
      fields: [
        { key: 'nome', label: 'Materiale', type: 'text', required: true, showInList: true },
        { key: 'categoria', label: 'Categoria', type: 'select', options: ['Massello', 'Pannelli', 'Ferramenta', 'Vernici e finiture', 'Colle'], showInList: true },
        { key: 'spessore', label: 'Spessore', type: 'number', unit: 'mm' },
        { key: 'quantita', label: 'Giacenza', type: 'number', unit: 'pz', showInList: true },
        { key: 'scortaMinima', label: 'Scorta minima', type: 'number', unit: 'pz' },
        { key: 'prezzo', label: 'Costo unitario', type: 'money', showInList: true },
        { key: 'fornitore', label: 'Fornitore', type: 'text' },
      ],
    },
  ],

  coreEntities: {
    appuntamenti: {
      extraFields: [
        { key: 'tipoVisita', label: 'Tipo', type: 'select', options: ['Sopralluogo', 'Montaggio', 'Consegna', 'Scelta materiali in laboratorio'], default: 'Sopralluogo', showInList: true },
        { key: 'commessa', label: 'Commessa', type: 'relation', relation: 'commesse-falegnameria' },
      ],
    },
  },

  agendaSources: [
    { entity: 'appuntamenti', dateField: 'data' },
    { entity: 'commesse-falegnameria', dateField: 'consegnaPrevista' },
    { entity: 'lavorazioni-laboratorio', dateField: 'data' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'commesse-falegnameria' },
    { id: 'lavorazioni-laboratorio', label: 'Laboratorio' },
    { id: 'rilievi-misure' },
    { id: 'legname-magazzino', label: 'Magazzino' },
    { id: 'clienti' },
    { id: 'appuntamenti', label: 'Sopralluoghi e montaggi' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'commesse-produzione', title: 'Commesse in produzione', type: 'kpi', entity: 'commesse-falegnameria', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'In produzione' }], icon: 'Hammer' },
    { id: 'valore-aperto', title: 'Valore lavori da consegnare', type: 'kpi', entity: 'commesse-falegnameria', metric: 'sum', field: 'importo', format: 'money', filters: [{ field: 'stato', op: 'neq', value: 'Consegnata' }], icon: 'Euro' },
    { id: 'lavorazioni-oggi', title: 'Lavorazioni di oggi', type: 'kpi', entity: 'lavorazioni-laboratorio', metric: 'count', filters: [{ field: 'data', op: 'today' }], icon: 'Axe' },
    { id: 'appuntamenti-oggi', title: 'Sopralluoghi e montaggi oggi', type: 'kpi', entity: 'appuntamenti', metric: 'count', filters: [{ field: 'data', op: 'today' }], icon: 'CalendarCheck' },
    { id: 'prossime-consegne', title: 'Prossime consegne', type: 'list', entity: 'commesse-falegnameria', filters: [{ field: 'consegnaPrevista', op: 'future' }], sortBy: 'consegnaPrevista', limit: 6, span: 2 },
    { id: 'avanzamento-commesse', title: 'Avanzamento commesse', type: 'progress', entity: 'commesse-falegnameria', field: 'avanzamento', filters: [{ field: 'stato', op: 'neq', value: 'Consegnata' }], limit: 5, span: 2 },
    { id: 'commesse-tipo', title: 'Commesse per tipo', type: 'pie', entity: 'commesse-falegnameria', groupBy: 'tipo', span: 2 },
    { id: 'lavorazioni-fase', title: 'Lavorazioni per fase', type: 'bar', entity: 'lavorazioni-laboratorio', groupBy: 'fase', span: 2 },
  ],

  documents: [
    { id: 'preventivo-falegnameria', name: 'Preventivo su misura', kind: 'preventivo', prefix: 'PRV', vatRate: 22, defaultNotes: 'Acconto 30% alla conferma, saldo a montaggio ultimato. Trasporto e montaggio inclusi.', defaultLines: [{ descrizione: 'Armadio su misura in rovere, ante battenti', quantita: 1, prezzo: 2800 }, { descrizione: 'Trasporto e montaggio', quantita: 1, prezzo: 250 }] },
    { id: 'ddt-consegna', name: 'DDT di consegna', kind: 'ddt', prefix: 'DDT', vatRate: 22, defaultNotes: 'Causale: vendita. Trasporto a cura del mittente.' },
    { id: 'fattura', name: 'Fattura', kind: 'fattura', prefix: 'FT', vatRate: 22 },
  ],

  automations: [
    { id: 'scorta-legname', name: 'Materiale in esaurimento', description: 'Avvisa quando legname o ferramenta scendono sotto la scorta minima.', enabled: true, trigger: { type: 'threshold.below', entity: 'legname-magazzino', field: 'quantita', thresholdField: 'scortaMinima' }, action: { type: 'notify', message: 'Riordinare: {{title}}', level: 'warning' } },
    { id: 'consegne-vicine', name: 'Consegne in arrivo', description: 'Promemoria per le commesse da consegnare entro 7 giorni.', enabled: true, trigger: { type: 'date.within', entity: 'commesse-falegnameria', field: 'consegnaPrevista', days: 7, filters: [{ field: 'stato', op: 'neq', value: 'Consegnata' }] }, action: { type: 'notify', message: 'Consegna vicina: {{title}}', level: 'info' } },
    { id: 'commessa-consegnata', name: 'Commessa consegnata', description: 'Ricorda di emettere la fattura quando una commessa risulta consegnata.', enabled: false, trigger: { type: 'field.equals', entity: 'commesse-falegnameria', field: 'stato', value: 'Consegnata' }, action: { type: 'notify', message: 'Emettere fattura di saldo: {{title}}', level: 'success' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Michele Santoro', tipo: 'Privato', email: 'michele.santoro@example.com', telefono: '338 4419027', citta: 'Treviso' },
      { id: 'c2', nome: 'Caffè Centrale di Rizzo Elisa', tipo: 'Azienda', email: 'caffecentrale@example.com', telefono: '0422 551203', citta: 'Treviso', piva: '04871230264' },
      { id: 'c3', nome: 'Laura De Santis', tipo: 'Privato', email: 'laura.desantis@example.com', telefono: '347 9056612', citta: 'Castelfranco Veneto' },
      { id: 'c4', nome: 'Immobiliare Sile Srl', tipo: 'Azienda', email: 'tecnico@immobiliaresile.example.com', telefono: '0422 410077', citta: 'Treviso', piva: '03987120265' },
      { id: 'c5', nome: 'Giorgio Mazzon', tipo: 'Privato', email: 'giorgio.mazzon@example.com', telefono: '329 7731845', citta: 'Montebelluna' },
    ],
    'commesse-falegnameria': [
      { id: 'p1', titolo: 'Cucina in rovere — Santoro', cliente: 'c1', tipo: 'Cucina su misura', essenza: 'Rovere', stato: 'In produzione', consegnaPrevista: day(21), importo: 14500, acconto: 4350, avanzamento: 45 },
      { id: 'p2', titolo: 'Bancone e retrobanco bar', cliente: 'c2', tipo: 'Arredo negozio', essenza: 'Noce', stato: 'Verniciatura', consegnaPrevista: day(6), importo: 9800, acconto: 3000, avanzamento: 80 },
      { id: 'p3', titolo: 'Armadio a muro camera — De Santis', cliente: 'c3', tipo: 'Armadio', essenza: 'MDF laccato', stato: 'Da progettare', consegnaPrevista: day(50), importo: 3400, avanzamento: 5 },
      { id: 'p4', titolo: '12 porte interne cantiere via Roma', cliente: 'c4', tipo: 'Porte interne', essenza: 'Faggio', stato: 'In produzione', consegnaPrevista: day(35), importo: 7200, acconto: 2000, avanzamento: 30 },
      { id: 'p5', titolo: 'Restauro credenza ottocentesca', cliente: 'c5', tipo: 'Restauro', essenza: 'Noce', stato: 'Montaggio', consegnaPrevista: day(2), importo: 1600, acconto: 500, avanzamento: 95 },
      { id: 'p6', titolo: 'Finestre in castagno — Mazzon', cliente: 'c5', tipo: 'Serramenti', essenza: 'Castagno', stato: 'Consegnata', consegnaPrevista: day(-25), importo: 6300, acconto: 6300, avanzamento: 100 },
    ],
    'rilievi-misure': [
      { id: 'r1', titolo: 'Parete cucina lato finestra', commessa: 'p1', ambiente: 'Cucina', larghezza: 385, altezza: 270, profondita: 62, data: day(-40), note: 'Muro fuori squadra di 1,5 cm. Attacco gas a 40 cm da terra.' },
      { id: 'r2', titolo: 'Bancone bar', commessa: 'p2', ambiente: 'Sala principale', larghezza: 520, altezza: 110, profondita: 70, data: day(-50) },
      { id: 'r3', titolo: 'Nicchia armadio camera', commessa: 'p3', ambiente: 'Camera matrimoniale', larghezza: 310, altezza: 265, profondita: 65, data: day(0), note: 'Battiscopa da rimuovere.' },
      { id: 'r4', titolo: 'Vani porte piano primo', commessa: 'p4', ambiente: 'Appartamenti piano primo', larghezza: 80, altezza: 210, profondita: 12, data: day(-15) },
      { id: 'r5', titolo: 'Credenza (dimensioni originali)', commessa: 'p5', ambiente: 'Laboratorio', larghezza: 190, altezza: 105, profondita: 55, data: day(-60) },
    ],
    'lavorazioni-laboratorio': [
      { id: 'w1', titolo: 'Taglio fianchi e ripiani cucina', commessa: 'p1', fase: 'Taglio', operatore: 'Nicola', data: day(0), ore: 6, stato: 'In corso' },
      { id: 'w2', titolo: 'Seconda mano di vernice bancone', commessa: 'p2', fase: 'Verniciatura', operatore: 'Fabio', data: day(0), ore: 3, stato: 'Da fare' },
      { id: 'w3', titolo: 'Levigatura ante credenza', commessa: 'p5', fase: 'Levigatura', operatore: 'Fabio', data: day(0), ore: 2, stato: 'Fatta' },
      { id: 'w4', titolo: 'Assemblaggio telai porte', commessa: 'p4', fase: 'Assemblaggio', operatore: 'Nicola', data: day(1), ore: 7, stato: 'Da fare' },
      { id: 'w5', titolo: 'Piallatura tavole rovere', commessa: 'p1', fase: 'Piallatura', operatore: 'Nicola', data: day(-1), ore: 5, stato: 'Fatta' },
      { id: 'w6', titolo: 'Montaggio credenza a domicilio', commessa: 'p5', fase: 'Montaggio', operatore: 'Fabio', data: day(2), ore: 3, stato: 'Da fare' },
    ],
    'legname-magazzino': [
      { id: 'm1', nome: 'Tavole rovere massello 2,5 m', categoria: 'Massello', spessore: 30, quantita: 14, scortaMinima: 10, prezzo: 68, fornitore: 'Legnami Piave' },
      { id: 'm2', nome: 'Pannello multistrato betulla 250×122', categoria: 'Pannelli', spessore: 18, quantita: 4, scortaMinima: 8, prezzo: 74, fornitore: 'Legnami Piave' },
      { id: 'm3', nome: 'Pannello MDF grezzo 280×207', categoria: 'Pannelli', spessore: 19, quantita: 12, scortaMinima: 6, prezzo: 39, fornitore: 'Pannelli Nordest' },
      { id: 'm4', nome: 'Cerniere a scomparsa con ammortizzatore', categoria: 'Ferramenta', quantita: 30, scortaMinima: 40, prezzo: 3.2, fornitore: 'Ferramenta Tecnica Trevigiana' },
      { id: 'm5', nome: 'Vernice all\'acqua trasparente 5 L', categoria: 'Vernici e finiture', quantita: 3, scortaMinima: 2, prezzo: 85, fornitore: 'Colorificio Veneto' },
      { id: 'm6', nome: 'Colla vinilica D3 1 kg', categoria: 'Colle', quantita: 9, scortaMinima: 4, prezzo: 11, fornitore: 'Ferramenta Tecnica Trevigiana' },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Rilievo misure armadio — De Santis', cliente: 'c3', commessa: 'p3', tipoVisita: 'Sopralluogo', data: at(0, '08:30'), durata: 60, operatore: 'Mario (titolare)', stato: 'Completato' },
      { id: 'a2', titolo: 'Scelta finiture cucina — Santoro', cliente: 'c1', commessa: 'p1', tipoVisita: 'Scelta materiali in laboratorio', data: at(0, '11:00'), durata: 45, operatore: 'Mario (titolare)', stato: 'Confermato' },
      { id: 'a3', titolo: 'Verifica cantiere porte', cliente: 'c4', commessa: 'p4', tipoVisita: 'Sopralluogo', data: at(0, '15:30'), durata: 60, operatore: 'Nicola', stato: 'Confermato' },
      { id: 'a4', titolo: 'Consegna e montaggio credenza', cliente: 'c5', commessa: 'p5', tipoVisita: 'Montaggio', data: at(2, '09:00'), durata: 180, operatore: 'Fabio', stato: 'Confermato' },
      { id: 'a5', titolo: 'Montaggio bancone bar', cliente: 'c2', commessa: 'p2', tipoVisita: 'Montaggio', data: at(6, '07:30'), durata: 480, operatore: 'Nicola', stato: 'Confermato', note: 'Montare prima dell\'apertura del locale.' },
      { id: 'a6', titolo: 'Sopralluogo libreria soggiorno', cliente: 'c1', tipoVisita: 'Sopralluogo', data: at(9, '17:00'), durata: 45, operatore: 'Mario (titolare)', stato: 'In attesa' },
    ],
    documenti: [
      { id: 'd1', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-falegnameria', cliente: 'c3', data: day(0), stato: 'Bozza', iva: 22, righe: [{ descrizione: 'Armadio a muro laccato bianco, ante scorrevoli', quantita: 1, prezzo: 3100 }, { descrizione: 'Trasporto e montaggio', quantita: 1, prezzo: 300 }] },
      { id: 'd2', numero: 'DDT-2026-001', tipo: 'ddt', template: 'ddt-consegna', cliente: 'c5', data: day(-25), stato: 'Accettato', iva: 22, righe: [{ descrizione: 'Finestra in castagno 2 ante 120×140', quantita: 4, prezzo: 1050 }, { descrizione: 'Portafinestra in castagno 2 ante', quantita: 1, prezzo: 2100 }] },
      { id: 'd3', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura', cliente: 'c2', data: day(-30), stato: 'Pagato', iva: 22, righe: [{ descrizione: 'Acconto bancone e retrobanco bar', quantita: 1, prezzo: 3000 }] },
    ],
  }),
});
