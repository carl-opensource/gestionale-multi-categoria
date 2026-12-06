import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 🎓 Scuole / Corsi / Formazione — iscritti, classi, lezioni, pagamenti.
 */
export default defineSector({
  id: 'scuole-formazione',
  name: 'Scuole / Formazione',
  emoji: '🎓',
  family: 'professioni',
  description: 'Scuole private, centri di formazione e corsi: iscritti, classi, calendario lezioni e rette.',
  accent: '#4f46e5',

  entities: [
    {
      key: 'classi',
      label: 'Classe',
      labelPlural: 'Classi',
      icon: 'School',
      titleField: 'nome',
      statusField: 'stato',
      dateField: 'inizio',
      fields: [
        { key: 'nome', label: 'Corso / Classe', type: 'text', required: true, showInList: true },
        { key: 'area', label: 'Area', type: 'select', options: ['Lingue', 'Informatica', 'Sicurezza', 'Musica', 'Ripetizioni'], showInList: true },
        { key: 'docente', label: 'Docente', type: 'text', showInList: true },
        { key: 'inizio', label: 'Inizio corso', type: 'date', showInList: true },
        { key: 'postiTotali', label: 'Posti totali', type: 'number', showInList: true },
        { key: 'retta', label: 'Retta mensile', type: 'money', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Programmata', 'In corso', 'Conclusa'], default: 'Programmata', showInList: true },
      ],
    },
    {
      key: 'iscrizioni',
      label: 'Iscrizione',
      labelPlural: 'Iscrizioni',
      icon: 'GraduationCap',
      titleField: 'codice',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'codice', label: 'Matricola', type: 'text', required: true, showInList: true },
        { key: 'iscritto', label: 'Iscritto', type: 'relation', relation: 'clienti', showInList: true },
        { key: 'classe', label: 'Classe', type: 'relation', relation: 'classi', showInList: true },
        { key: 'data', label: 'Data iscrizione', type: 'date', showInList: true },
        { key: 'frequenza', label: 'Frequenza', type: 'number', unit: '%', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Attiva', 'In attesa', 'Sospesa', 'Ritirata', 'Diplomato'], default: 'Attiva', showInList: true },
      ],
    },
    {
      key: 'lezioni',
      label: 'Lezione',
      labelPlural: 'Lezioni',
      icon: 'BookOpen',
      titleField: 'argomento',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'argomento', label: 'Argomento', type: 'text', required: true, showInList: true },
        { key: 'classe', label: 'Classe', type: 'relation', relation: 'classi', showInList: true },
        { key: 'data', label: 'Data e ora', type: 'datetime', required: true, showInList: true },
        { key: 'aula', label: 'Aula', type: 'select', options: ['Aula 1', 'Aula 2', 'Laboratorio', 'Online'], showInList: true },
        { key: 'durata', label: 'Durata', type: 'number', unit: 'min' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Prevista', 'Svolta', 'Annullata'], default: 'Prevista', showInList: true },
      ],
    },
    {
      key: 'rette',
      label: 'Pagamento',
      labelPlural: 'Pagamenti',
      icon: 'CreditCard',
      titleField: 'causale',
      statusField: 'stato',
      dateField: 'scadenza',
      fields: [
        { key: 'causale', label: 'Causale', type: 'text', required: true, showInList: true },
        { key: 'iscrizione', label: 'Iscrizione', type: 'relation', relation: 'iscrizioni', showInList: true },
        { key: 'importo', label: 'Importo', type: 'money', required: true, showInList: true },
        { key: 'scadenza', label: 'Scadenza', type: 'date', showInList: true },
        { key: 'metodo', label: 'Metodo', type: 'select', options: ['Bonifico', 'Contanti', 'Carta', 'RID'] },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Da pagare', 'Pagato', 'Scaduto'], default: 'Da pagare', showInList: true },
      ],
    },
  ],

  coreEntities: {
    clienti: {
      label: 'Iscritto',
      labelPlural: 'Iscritti',
      extraFields: [
        { key: 'dataNascita', label: 'Data di nascita', type: 'date' },
        { key: 'referente', label: 'Genitore / Referente', type: 'text' },
      ],
    },
  },

  agendaSources: [
    { entity: 'lezioni', dateField: 'data' },
    { entity: 'rette', dateField: 'scadenza' },
    { entity: 'appuntamenti', dateField: 'data' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'clienti' },
    { id: 'classi' },
    { id: 'iscrizioni' },
    { id: 'lezioni' },
    { id: 'rette' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'iscritti-attivi', title: 'Iscrizioni attive', type: 'kpi', entity: 'iscrizioni', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'Attiva' }], icon: 'GraduationCap' },
    { id: 'classi-corso', title: 'Classi in corso', type: 'kpi', entity: 'classi', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'In corso' }], icon: 'School' },
    { id: 'lezioni-settimana', title: 'Lezioni questa settimana', type: 'kpi', entity: 'lezioni', metric: 'count', filters: [{ field: 'data', op: 'thisWeek' }], icon: 'CalendarDays' },
    { id: 'rette-incassate', title: 'Rette incassate', type: 'kpi', entity: 'rette', metric: 'sum', field: 'importo', format: 'money', filters: [{ field: 'stato', op: 'eq', value: 'Pagato' }], icon: 'Euro' },
    { id: 'prossime-lezioni', title: 'Prossime lezioni', type: 'list', entity: 'lezioni', filters: [{ field: 'data', op: 'future' }], sortBy: 'data', limit: 6, span: 2 },
    { id: 'classi-area', title: 'Classi per area', type: 'pie', entity: 'classi', groupBy: 'area', span: 2 },
    { id: 'iscrizioni-stato', title: 'Iscrizioni per stato', type: 'bar', entity: 'iscrizioni', groupBy: 'stato', span: 2 },
    { id: 'frequenza', title: 'Frequenza iscritti', type: 'progress', entity: 'iscrizioni', field: 'frequenza', limit: 6, span: 2 },
  ],

  documents: [
    { id: 'preventivo-corso', name: 'Preventivo corso', kind: 'preventivo', prefix: 'PRV', vatRate: 22, defaultLines: [{ descrizione: 'Corso di formazione (20 ore)', quantita: 1, prezzo: 450 }] },
    { id: 'ricevuta-retta', name: 'Ricevuta retta', kind: 'ricevuta', prefix: 'RIC', vatRate: 22 },
    { id: 'fattura', name: 'Fattura', kind: 'fattura', prefix: 'FT', vatRate: 22 },
    { id: 'contratto-iscrizione', name: 'Contratto di iscrizione', kind: 'contratto', prefix: 'CTR', vatRate: 22 },
  ],

  automations: [
    { id: 'rette-in-scadenza', name: 'Rette in scadenza', description: 'Avvisa 7 giorni prima della scadenza di una retta non pagata.', enabled: true, trigger: { type: 'date.within', entity: 'rette', field: 'scadenza', days: 7, filters: [{ field: 'stato', op: 'eq', value: 'Da pagare' }] }, action: { type: 'notify', message: 'Retta in scadenza il {{field:scadenza}}: {{title}}', level: 'warning' } },
    { id: 'lezioni-domani', name: 'Lezioni imminenti', description: 'Promemoria per le lezioni dei prossimi 2 giorni.', enabled: true, trigger: { type: 'date.within', entity: 'lezioni', field: 'data', days: 2 }, action: { type: 'notify', message: 'Lezione in arrivo: {{title}}', level: 'info' } },
    { id: 'frequenza-bassa', name: 'Frequenza bassa', description: 'Segnala iscritti con frequenza sotto il 70%.', enabled: false, trigger: { type: 'threshold.below', entity: 'iscrizioni', field: 'frequenza', value: 70 }, action: { type: 'notify', message: 'Frequenza bassa: {{title}}', level: 'warning' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Sofia Greco', tipo: 'Privato', email: 'sofia.greco@example.com', telefono: '333 4455667', citta: 'Napoli', dataNascita: '2008-04-12', referente: 'Anna Greco' },
      { id: 'c2', nome: 'Matteo Ricci', tipo: 'Privato', email: 'matteo.ricci@example.com', telefono: '347 1239876', citta: 'Napoli', dataNascita: '1995-09-03' },
      { id: 'c3', nome: 'Elena Marino', tipo: 'Privato', email: 'elena.marino@example.com', telefono: '320 7788990', citta: 'Pozzuoli', dataNascita: '1988-01-27' },
      { id: 'c4', nome: 'Officine Vesuvio Spa', tipo: 'Azienda', email: 'formazione@officinevesuvio.example', telefono: '081 5550123', citta: 'Napoli', piva: '03456789012' },
      { id: 'c5', nome: 'Davide Esposito', tipo: 'Privato', email: 'davide.esposito@example.com', telefono: '338 6677889', citta: 'Caserta', dataNascita: '2010-06-18', referente: 'Luisa Esposito' },
    ],
    classi: [
      { id: 'k1', nome: 'Inglese B1 serale', area: 'Lingue', docente: 'Prof.ssa Parisi', inizio: day(-60), postiTotali: 12, retta: 120, stato: 'In corso' },
      { id: 'k2', nome: 'Excel avanzato', area: 'Informatica', docente: 'Ing. Colombo', inizio: day(-30), postiTotali: 10, retta: 150, stato: 'In corso' },
      { id: 'k3', nome: 'Sicurezza sul lavoro (16 ore)', area: 'Sicurezza', docente: 'Dott. Santoro', inizio: day(10), postiTotali: 20, retta: 220, stato: 'Programmata' },
      { id: 'k4', nome: 'Chitarra base', area: 'Musica', docente: 'M° Leone', inizio: day(-90), postiTotali: 8, retta: 80, stato: 'In corso' },
      { id: 'k5', nome: 'Spagnolo A2', area: 'Lingue', docente: 'Prof. Vargas', inizio: day(-200), postiTotali: 10, retta: 110, stato: 'Conclusa' },
    ],
    iscrizioni: [
      { id: 'i1', codice: 'M-0101', iscritto: 'c1', classe: 'k1', data: day(-62), frequenza: 92, stato: 'Attiva' },
      { id: 'i2', codice: 'M-0102', iscritto: 'c2', classe: 'k2', data: day(-32), frequenza: 85, stato: 'Attiva' },
      { id: 'i3', codice: 'M-0103', iscritto: 'c3', classe: 'k1', data: day(-58), frequenza: 64, stato: 'Attiva' },
      { id: 'i4', codice: 'M-0104', iscritto: 'c4', classe: 'k3', data: day(-5), frequenza: 0, stato: 'In attesa' },
      { id: 'i5', codice: 'M-0105', iscritto: 'c5', classe: 'k4', data: day(-88), frequenza: 78, stato: 'Attiva' },
      { id: 'i6', codice: 'M-0090', iscritto: 'c2', classe: 'k5', data: day(-198), frequenza: 96, stato: 'Diplomato' },
      { id: 'i7', codice: 'M-0098', iscritto: 'c3', classe: 'k4', data: day(-80), frequenza: 40, stato: 'Sospesa' },
    ],
    lezioni: [
      { id: 'l1', argomento: 'Present perfect e past simple', classe: 'k1', data: at(0, '18:30'), aula: 'Aula 1', durata: 90, stato: 'Prevista' },
      { id: 'l2', argomento: 'Tabelle pivot', classe: 'k2', data: at(1, '17:00'), aula: 'Laboratorio', durata: 120, stato: 'Prevista' },
      { id: 'l3', argomento: 'Accordi aperti e ritmica', classe: 'k4', data: at(2, '19:00'), aula: 'Aula 2', durata: 60, stato: 'Prevista' },
      { id: 'l4', argomento: 'Conditional sentences', classe: 'k1', data: at(3, '18:30'), aula: 'Online', durata: 90, stato: 'Prevista' },
      { id: 'l5', argomento: 'Funzioni di ricerca (CERCA.VERT)', classe: 'k2', data: at(-6, '17:00'), aula: 'Laboratorio', durata: 120, stato: 'Svolta' },
      { id: 'l6', argomento: 'Scale maggiori', classe: 'k4', data: at(-4, '19:00'), aula: 'Aula 2', durata: 60, stato: 'Annullata' },
    ],
    rette: [
      { id: 'p1', causale: 'Retta dicembre - Inglese B1', iscrizione: 'i1', importo: 120, scadenza: day(5), metodo: 'Bonifico', stato: 'Da pagare' },
      { id: 'p2', causale: 'Retta novembre - Inglese B1', iscrizione: 'i1', importo: 120, scadenza: day(-25), metodo: 'Bonifico', stato: 'Pagato' },
      { id: 'p3', causale: 'Retta novembre - Excel', iscrizione: 'i2', importo: 150, scadenza: day(-20), metodo: 'Carta', stato: 'Pagato' },
      { id: 'p4', causale: 'Retta dicembre - Excel', iscrizione: 'i2', importo: 150, scadenza: day(3), metodo: 'Carta', stato: 'Da pagare' },
      { id: 'p5', causale: 'Retta novembre - Inglese B1', iscrizione: 'i3', importo: 120, scadenza: day(-12), stato: 'Scaduto' },
      { id: 'p6', causale: 'Iscrizione Sicurezza 16 ore', iscrizione: 'i4', importo: 220, scadenza: day(14), metodo: 'Bonifico', stato: 'Da pagare' },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Colloquio orientamento', cliente: 'c5', data: at(1, '15:00'), durata: 30, stato: 'Confermato' },
      { id: 'a2', titolo: 'Test di livello inglese', cliente: 'c3', data: at(4, '10:00'), durata: 45, stato: 'In attesa' },
      { id: 'a3', titolo: 'Incontro con azienda per corso sicurezza', cliente: 'c4', data: at(-3, '11:00'), durata: 60, stato: 'Completato' },
    ],
    documenti: [
      { id: 'd1', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-corso', cliente: 'c4', data: day(-8), stato: 'Accettato', iva: 22, righe: [{ descrizione: 'Corso sicurezza sul lavoro (16 ore)', quantita: 12, prezzo: 220 }] },
      { id: 'd2', numero: 'RIC-2026-001', tipo: 'ricevuta', template: 'ricevuta-retta', cliente: 'c1', data: day(-25), stato: 'Pagato', iva: 22, righe: [{ descrizione: 'Retta novembre - Inglese B1', quantita: 1, prezzo: 120 }] },
      { id: 'd3', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura', cliente: 'c2', data: day(-20), stato: 'Pagato', iva: 22, righe: [{ descrizione: 'Retta novembre - Excel avanzato', quantita: 1, prezzo: 150 }] },
    ],
  }),
});
