import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 📦 Traslochi e depositi — sopralluoghi, traslochi, box in deposito e imballaggi.
 */
export default defineSector({
  id: 'traslochi',
  name: 'Traslochi e depositi',
  emoji: '📦',
  family: 'logistica-agricoltura',
  description: 'Ditte di traslochi e magazzini di deposito: sopralluoghi, traslochi programmati, box affittati e scorte di imballaggi.',
  accent: '#9a3412',

  entities: [
    {
      key: 'lavori-trasloco',
      label: 'Trasloco',
      labelPlural: 'Traslochi',
      icon: 'Truck',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'titolo', label: 'Trasloco', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'data', label: 'Data trasloco', type: 'date', required: true, showInList: true },
        { key: 'indirizzoPartenza', label: 'Da (indirizzo)', type: 'text', showInList: true },
        { key: 'indirizzoArrivo', label: 'A (indirizzo)', type: 'text', showInList: true },
        { key: 'volume', label: 'Volume', type: 'number', unit: 'm³' },
        { key: 'tipo', label: 'Tipo', type: 'select', options: ['Abitazione', 'Ufficio', 'Singoli mobili', 'Internazionale'], default: 'Abitazione' },
        { key: 'montaggioMobili', label: 'Smontaggio e montaggio mobili', type: 'boolean' },
        { key: 'autoscala', label: 'Serve autoscala', type: 'boolean' },
        { key: 'squadra', label: 'Squadra', type: 'text' },
        { key: 'importo', label: 'Importo', type: 'money', required: true, showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Da confermare', 'Confermato', 'Completato', 'Annullato'], default: 'Da confermare', showInList: true },
      ],
    },
    {
      key: 'sopralluoghi-trasloco',
      label: 'Sopralluogo',
      labelPlural: 'Sopralluoghi',
      icon: 'MapPin',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'titolo', label: 'Sopralluogo', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'indirizzo', label: 'Indirizzo', type: 'text', showInList: true },
        { key: 'data', label: 'Data e ora', type: 'datetime', required: true, showInList: true },
        { key: 'volumeStimato', label: 'Volume stimato', type: 'number', unit: 'm³' },
        { key: 'piano', label: 'Piano / ascensore', type: 'text' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Da fare', 'Fatto', 'Preventivo inviato'], default: 'Da fare', showInList: true },
        { key: 'note', label: 'Note', type: 'textarea' },
      ],
    },
    {
      key: 'box-deposito',
      label: 'Box',
      labelPlural: 'Box in deposito',
      icon: 'Warehouse',
      titleField: 'codice',
      statusField: 'stato',
      dateField: 'scadenza',
      fields: [
        { key: 'codice', label: 'Box', type: 'text', required: true, showInList: true },
        { key: 'dimensione', label: 'Dimensione', type: 'select', options: ['2 m³', '5 m³', '10 m³', '20 m³'], showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', showInList: true },
        { key: 'canoneMensile', label: 'Canone mensile', type: 'money', showInList: true },
        { key: 'dataInizio', label: 'Inizio deposito', type: 'date' },
        { key: 'scadenza', label: 'Scadenza contratto', type: 'date', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Libero', 'Occupato', 'Prenotato'], default: 'Libero', showInList: true },
      ],
    },
    {
      key: 'imballaggi',
      label: 'Materiale da imballo',
      labelPlural: 'Imballaggi',
      icon: 'Box',
      titleField: 'nome',
      fields: [
        { key: 'nome', label: 'Materiale', type: 'text', required: true, showInList: true },
        { key: 'categoria', label: 'Categoria', type: 'select', options: ['Scatole', 'Pluriball', 'Nastro', 'Coperte', 'Film estensibile'], showInList: true },
        { key: 'quantita', label: 'Giacenza', type: 'number', unit: 'pz', showInList: true },
        { key: 'scortaMinima', label: 'Scorta minima', type: 'number', unit: 'pz' },
        { key: 'prezzo', label: 'Prezzo al cliente', type: 'money', showInList: true },
      ],
    },
  ],

  coreEntities: {
    appuntamenti: {
      extraFields: [
        { key: 'trasloco', label: 'Trasloco', type: 'relation', relation: 'lavori-trasloco', showInList: true },
      ],
    },
  },

  agendaSources: [
    { entity: 'lavori-trasloco', dateField: 'data' },
    { entity: 'sopralluoghi-trasloco', dateField: 'data' },
    { entity: 'appuntamenti', dateField: 'data' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'lavori-trasloco', label: 'Traslochi' },
    { id: 'sopralluoghi-trasloco' },
    { id: 'box-deposito', label: 'Deposito' },
    { id: 'imballaggi' },
    { id: 'appuntamenti' },
    { id: 'clienti' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'traslochi-confermati', title: 'Traslochi confermati', type: 'kpi', entity: 'lavori-trasloco', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'Confermato' }], icon: 'Truck' },
    { id: 'sopralluoghi-da-fare', title: 'Sopralluoghi da fare', type: 'kpi', entity: 'sopralluoghi-trasloco', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'Da fare' }], icon: 'MapPin' },
    { id: 'box-occupati', title: 'Box occupati', type: 'kpi', entity: 'box-deposito', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'Occupato' }], icon: 'Warehouse' },
    { id: 'canoni-mese', title: 'Canoni deposito al mese', type: 'kpi', entity: 'box-deposito', metric: 'sum', field: 'canoneMensile', format: 'money', filters: [{ field: 'stato', op: 'eq', value: 'Occupato' }], icon: 'Euro' },
    { id: 'prossimi-traslochi', title: 'Prossimi traslochi', type: 'list', entity: 'lavori-trasloco', filters: [{ field: 'data', op: 'future' }], sortBy: 'data', limit: 6, span: 2 },
    { id: 'box-dimensione', title: 'Box per dimensione', type: 'pie', entity: 'box-deposito', groupBy: 'dimensione', span: 2 },
    { id: 'traslochi-stato', title: 'Traslochi per stato', type: 'bar', entity: 'lavori-trasloco', groupBy: 'stato', span: 2 },
    { id: 'prossimi-sopralluoghi', title: 'Prossimi sopralluoghi', type: 'list', entity: 'sopralluoghi-trasloco', filters: [{ field: 'data', op: 'future' }], sortBy: 'data', limit: 6, span: 2 },
  ],

  documents: [
    { id: 'preventivo-trasloco', name: 'Preventivo trasloco', kind: 'preventivo', prefix: 'PRV', vatRate: 22, defaultLines: [{ descrizione: 'Squadra 3 operai + furgone (ore)', quantita: 8, prezzo: 95 }, { descrizione: 'Smontaggio e montaggio mobili', quantita: 1, prezzo: 250 }, { descrizione: 'Kit imballaggi', quantita: 1, prezzo: 80 }] },
    { id: 'contratto-deposito', name: 'Contratto di deposito', kind: 'contratto', prefix: 'DEP', vatRate: 22, defaultNotes: 'Canone mensile anticipato. Preavviso di disdetta 30 giorni.', defaultLines: [{ descrizione: 'Canone box 10 m³ (mesi)', quantita: 3, prezzo: 110 }] },
    { id: 'fattura', name: 'Fattura', kind: 'fattura', prefix: 'FT', vatRate: 22 },
  ],

  automations: [
    { id: 'deposito-scadenza', name: 'Deposito in scadenza', description: 'Avvisa 15 giorni prima della scadenza di un box occupato.', enabled: true, trigger: { type: 'date.within', entity: 'box-deposito', field: 'scadenza', days: 15, filters: [{ field: 'stato', op: 'eq', value: 'Occupato' }] }, action: { type: 'notify', message: 'Contratto deposito in scadenza: {{title}}', level: 'warning' } },
    { id: 'scorta-imballaggi', name: 'Imballaggi in esaurimento', description: 'Avvisa quando un materiale scende sotto la scorta minima.', enabled: true, trigger: { type: 'threshold.below', entity: 'imballaggi', field: 'quantita', thresholdField: 'scortaMinima' }, action: { type: 'notify', message: 'Riordinare: {{title}}', level: 'warning' } },
    { id: 'preventivo-senza-risposta', name: 'Preventivo senza risposta', description: 'Ricorda di richiamare il cliente 7 giorni dopo l\'invio del preventivo.', enabled: false, trigger: { type: 'record.stale', entity: 'sopralluoghi-trasloco', dateField: 'data', days: 7, filters: [{ field: 'stato', op: 'eq', value: 'Preventivo inviato' }] }, action: { type: 'notify', message: 'Richiamare il cliente: {{title}}', level: 'info' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Roberta Santoro', tipo: 'Privato', email: 'roberta.santoro@example.com', telefono: '333 4567123', citta: 'Napoli' },
      { id: 'c2', nome: 'Studio Associato Ferraro', tipo: 'Azienda', email: 'segreteria@studioferraro.example', telefono: '081 5512345', citta: 'Napoli', piva: '07654321098' },
      { id: 'c3', nome: 'Antonio Esposito', tipo: 'Privato', email: 'antonio.esposito@example.com', telefono: '347 2345678', citta: 'Pozzuoli' },
      { id: 'c4', nome: 'Valeria Caruso', tipo: 'Privato', telefono: '320 8765432', citta: 'Caserta' },
      { id: 'c5', nome: 'Giuseppe De Luca', tipo: 'Privato', email: 'giuseppe.deluca@example.com', telefono: '339 1122998', citta: 'Salerno' },
    ],
    'lavori-trasloco': [
      { id: 't1', titolo: 'Trasloco appartamento Santoro', cliente: 'c1', data: day(0), indirizzoPartenza: 'Via Toledo 120, Napoli', indirizzoArrivo: 'Via Manzoni 45, Napoli', volume: 35, tipo: 'Abitazione', montaggioMobili: true, autoscala: true, squadra: 'Squadra A', importo: 1450, stato: 'Confermato' },
      { id: 't2', titolo: 'Trasferimento uffici Studio Ferraro', cliente: 'c2', data: day(6), indirizzoPartenza: 'Corso Umberto I 80, Napoli', indirizzoArrivo: 'Centro Direzionale Is. F2, Napoli', volume: 60, tipo: 'Ufficio', montaggioMobili: true, autoscala: false, squadra: 'Squadra A + B', importo: 3200, stato: 'Confermato' },
      { id: 't3', titolo: 'Trasloco Esposito Pozzuoli–Roma', cliente: 'c3', data: day(12), indirizzoPartenza: 'Via Napoli 15, Pozzuoli', indirizzoArrivo: 'Via Tiburtina 300, Roma', volume: 28, tipo: 'Abitazione', montaggioMobili: true, autoscala: false, importo: 2100, stato: 'Da confermare' },
      { id: 't4', titolo: 'Consegna divano e armadio Caruso', cliente: 'c4', data: day(3), indirizzoPartenza: 'Deposito', indirizzoArrivo: 'Via Roma 22, Caserta', volume: 6, tipo: 'Singoli mobili', montaggioMobili: true, autoscala: false, squadra: 'Squadra B', importo: 280, stato: 'Confermato' },
      { id: 't5', titolo: 'Trasloco monolocale De Luca', cliente: 'c5', data: day(-8), indirizzoPartenza: 'Via Irno 10, Salerno', indirizzoArrivo: 'Corso Vittorio Emanuele 5, Salerno', volume: 14, tipo: 'Abitazione', montaggioMobili: false, autoscala: false, squadra: 'Squadra B', importo: 650, stato: 'Completato' },
      { id: 't6', titolo: 'Trasloco cantina Santoro', cliente: 'c1', data: day(-20), indirizzoPartenza: 'Via Toledo 120, Napoli', indirizzoArrivo: 'Deposito', volume: 8, tipo: 'Singoli mobili', montaggioMobili: false, autoscala: false, importo: 320, stato: 'Completato' },
    ],
    'sopralluoghi-trasloco': [
      { id: 's1', titolo: 'Sopralluogo casa Esposito', cliente: 'c3', indirizzo: 'Via Napoli 15, Pozzuoli', data: at(-4, '10:00'), volumeStimato: 28, piano: '3° piano, ascensore piccolo', stato: 'Preventivo inviato' },
      { id: 's2', titolo: 'Sopralluogo uffici Ferraro', cliente: 'c2', indirizzo: 'Corso Umberto I 80, Napoli', data: at(-10, '15:00'), volumeStimato: 60, piano: '2° piano con ascensore', stato: 'Fatto' },
      { id: 's3', titolo: 'Sopralluogo villetta Caruso', cliente: 'c4', indirizzo: 'Via Roma 22, Caserta', data: at(0, '16:30'), volumeStimato: 40, piano: 'Piano terra + primo', stato: 'Da fare' },
      { id: 's4', titolo: 'Sopralluogo nuovo appartamento De Luca', cliente: 'c5', indirizzo: 'Via Lungomare 8, Salerno', data: at(2, '11:00'), piano: '5° piano, no ascensore', stato: 'Da fare' },
      { id: 's5', titolo: 'Verifica accesso via Manzoni', cliente: 'c1', indirizzo: 'Via Manzoni 45, Napoli', data: at(-3, '09:00'), volumeStimato: 35, piano: '4° piano, serve autoscala', stato: 'Fatto' },
    ],
    'box-deposito': [
      { id: 'b1', codice: 'Box A-01', dimensione: '10 m³', cliente: 'c1', canoneMensile: 110, dataInizio: day(-20), scadenza: day(70), stato: 'Occupato' },
      { id: 'b2', codice: 'Box A-02', dimensione: '5 m³', cliente: 'c4', canoneMensile: 65, dataInizio: day(-95), scadenza: day(10), stato: 'Occupato' },
      { id: 'b3', codice: 'Box A-03', dimensione: '2 m³', canoneMensile: 35, stato: 'Libero' },
      { id: 'b4', codice: 'Box B-01', dimensione: '20 m³', cliente: 'c2', canoneMensile: 190, dataInizio: day(-40), scadenza: day(140), stato: 'Occupato' },
      { id: 'b5', codice: 'Box B-02', dimensione: '10 m³', cliente: 'c3', canoneMensile: 110, dataInizio: day(12), scadenza: day(102), stato: 'Prenotato' },
      { id: 'b6', codice: 'Box B-03', dimensione: '5 m³', canoneMensile: 65, stato: 'Libero' },
    ],
    imballaggi: [
      { id: 'i1', nome: 'Scatola cartone 60×40×40', categoria: 'Scatole', quantita: 180, scortaMinima: 100, prezzo: 2.5 },
      { id: 'i2', nome: 'Scatola portabiti', categoria: 'Scatole', quantita: 12, scortaMinima: 20, prezzo: 9 },
      { id: 'i3', nome: 'Pluriball rotolo 100 m', categoria: 'Pluriball', quantita: 6, scortaMinima: 4, prezzo: 28 },
      { id: 'i4', nome: 'Nastro adesivo avana', categoria: 'Nastro', quantita: 40, scortaMinima: 30, prezzo: 1.8 },
      { id: 'i5', nome: 'Coperta imbottita', categoria: 'Coperte', quantita: 50, scortaMinima: 40, prezzo: 12 },
      { id: 'i6', nome: 'Film estensibile 50 cm', categoria: 'Film estensibile', quantita: 3, scortaMinima: 6, prezzo: 14 },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Carico furgone — Santoro', cliente: 'c1', trasloco: 't1', data: at(0, '07:30'), durata: 180, operatore: 'Squadra A', stato: 'Completato' },
      { id: 'a2', titolo: 'Scarico e montaggio — Santoro', cliente: 'c1', trasloco: 't1', data: at(0, '12:00'), durata: 240, operatore: 'Squadra A', stato: 'Confermato' },
      { id: 'a3', titolo: 'Consegna scatole — Studio Ferraro', cliente: 'c2', trasloco: 't2', data: at(0, '15:00'), durata: 30, operatore: 'Ciro', stato: 'Confermato' },
      { id: 'a4', titolo: 'Accesso box A-02 — Caruso', cliente: 'c4', data: at(0, '17:30'), durata: 30, operatore: 'Ciro', stato: 'In attesa' },
      { id: 'a5', titolo: 'Ritiro mobili da deposito — Caruso', cliente: 'c4', trasloco: 't4', data: at(3, '08:30'), durata: 120, operatore: 'Squadra B', stato: 'Confermato' },
      { id: 'a6', titolo: 'Smontaggio arredi — Studio Ferraro', cliente: 'c2', trasloco: 't2', data: at(5, '14:00'), durata: 240, operatore: 'Squadra A', stato: 'Confermato' },
    ],
    documenti: [
      { id: 'd1', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-trasloco', cliente: 'c3', data: day(-4), stato: 'Inviato', iva: 22, righe: [{ descrizione: 'Trasloco Pozzuoli–Roma 28 m³', quantita: 1, prezzo: 1800 }, { descrizione: 'Smontaggio e montaggio mobili', quantita: 1, prezzo: 300 }] },
      { id: 'd2', numero: 'DEP-2026-001', tipo: 'contratto', template: 'contratto-deposito', cliente: 'c1', data: day(-20), stato: 'Accettato', iva: 22, righe: [{ descrizione: 'Canone box 10 m³ (mesi)', quantita: 3, prezzo: 110 }] },
      { id: 'd3', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura', cliente: 'c5', data: day(-8), stato: 'Pagato', iva: 22, righe: [{ descrizione: 'Trasloco monolocale', quantita: 1, prezzo: 600 }, { descrizione: 'Scatole cartone', quantita: 20, prezzo: 2.5 }] },
    ],
  }),
});
