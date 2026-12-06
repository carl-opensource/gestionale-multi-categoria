import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 🧠 Psicologi e psicoterapeuti — percorsi, diario delle sedute, test e consensi.
 */
export default defineSector({
  id: 'psicologi',
  name: 'Psicologi e psicoterapeuti',
  emoji: '🧠',
  family: 'benessere-salute',
  description: 'Studi di psicologia e psicoterapia: agenda colloqui in studio e online, percorsi dei pazienti, note di seduta, test e consensi firmati.',
  accent: '#6d28d9',

  entities: [
    {
      key: 'percorsi-terapeutici',
      label: 'Percorso',
      labelPlural: 'Percorsi',
      icon: 'Heart',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'dataInizio',
      fields: [
        { key: 'titolo', label: 'Percorso', type: 'text', required: true, showInList: true },
        { key: 'paziente', label: 'Paziente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'tipoPercorso', label: 'Tipo di percorso', type: 'select', options: ['Psicoterapia individuale', 'Sostegno psicologico', 'Terapia di coppia', 'Terapia familiare', 'Valutazione psicodiagnostica'], showInList: true },
        { key: 'frequenza', label: 'Frequenza', type: 'select', options: ['Settimanale', 'Quindicinale', 'Mensile'], default: 'Settimanale', showInList: true },
        { key: 'dataInizio', label: 'Inizio', type: 'date', required: true, showInList: true },
        { key: 'tariffa', label: 'Tariffa a seduta', type: 'money', default: 60 },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Primo colloquio', 'Attivo', 'In pausa', 'Concluso'], default: 'Primo colloquio', showInList: true },
        { key: 'obiettivi', label: 'Obiettivi concordati', type: 'textarea' },
      ],
    },
    {
      key: 'note-seduta',
      label: 'Nota di seduta',
      labelPlural: 'Diario sedute',
      icon: 'NotebookPen',
      titleField: 'titolo',
      dateField: 'data',
      fields: [
        { key: 'titolo', label: 'Seduta', type: 'text', required: true, showInList: true },
        { key: 'paziente', label: 'Paziente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'percorso', label: 'Percorso', type: 'relation', relation: 'percorsi-terapeutici', showInList: true },
        { key: 'data', label: 'Data', type: 'date', required: true, showInList: true },
        { key: 'temi', label: 'Temi emersi', type: 'textarea' },
        { key: 'compiti', label: 'Compiti tra le sedute', type: 'textarea' },
      ],
    },
    {
      key: 'test-psicometrici',
      label: 'Test',
      labelPlural: 'Test e questionari',
      icon: 'ListChecks',
      titleField: 'titolo',
      dateField: 'data',
      fields: [
        { key: 'titolo', label: 'Somministrazione', type: 'text', required: true, showInList: true },
        { key: 'paziente', label: 'Paziente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'strumento', label: 'Strumento', type: 'select', options: ['Questionario ansia', 'Questionario depressione', 'Inventario di personalità', 'Scala di stress', 'Colloquio strutturato'], showInList: true },
        { key: 'data', label: 'Data', type: 'date', required: true, showInList: true },
        { key: 'punteggio', label: 'Punteggio', type: 'number', showInList: true },
        { key: 'interpretazione', label: 'Interpretazione', type: 'textarea' },
      ],
    },
    {
      key: 'consensi-informati',
      label: 'Consenso',
      labelPlural: 'Consensi e privacy',
      icon: 'FileSignature',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'scadenza',
      fields: [
        { key: 'titolo', label: 'Documento', type: 'text', required: true, showInList: true },
        { key: 'paziente', label: 'Paziente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'tipo', label: 'Tipo', type: 'select', options: ['Consenso informato', 'Informativa privacy', 'Consenso per minori', 'Consenso sedute online'], showInList: true },
        { key: 'dataFirma', label: 'Data firma', type: 'date', showInList: true },
        { key: 'scadenza', label: 'Da rinnovare entro', type: 'date' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Da firmare', 'Firmato', 'Scaduto'], default: 'Da firmare', showInList: true },
      ],
    },
  ],

  coreEntities: {
    clienti: { label: 'Paziente', labelPlural: 'Pazienti' },
    appuntamenti: {
      label: 'Colloquio',
      labelPlural: 'Colloqui',
      extraFields: [
        { key: 'percorso', label: 'Percorso', type: 'relation', relation: 'percorsi-terapeutici', showInList: true },
        { key: 'modalita', label: 'Modalità', type: 'select', options: ['In studio', 'Online'], default: 'In studio', showInList: true },
      ],
    },
  },

  agendaSources: [
    { entity: 'appuntamenti', dateField: 'data' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'appuntamenti', label: 'Colloqui' },
    { id: 'percorsi-terapeutici' },
    { id: 'note-seduta' },
    { id: 'test-psicometrici' },
    { id: 'consensi-informati' },
    { id: 'clienti', label: 'Pazienti' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'colloqui-oggi', title: 'Colloqui oggi', type: 'kpi', entity: 'appuntamenti', metric: 'count', filters: [{ field: 'data', op: 'today' }], icon: 'CalendarCheck' },
    { id: 'percorsi-attivi', title: 'Percorsi attivi', type: 'kpi', entity: 'percorsi-terapeutici', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'Attivo' }], icon: 'Heart' },
    { id: 'pazienti-tot', title: 'Pazienti in anagrafica', type: 'kpi', entity: 'clienti', metric: 'count', icon: 'Users' },
    { id: 'consensi-da-firmare', title: 'Consensi da firmare', type: 'kpi', entity: 'consensi-informati', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'Da firmare' }], icon: 'FileSignature' },
    { id: 'prossimi-colloqui', title: 'Prossimi colloqui', type: 'list', entity: 'appuntamenti', filters: [{ field: 'data', op: 'future' }], sortBy: 'data', limit: 6, span: 2 },
    { id: 'percorsi-tipo', title: 'Percorsi per tipo', type: 'pie', entity: 'percorsi-terapeutici', groupBy: 'tipoPercorso', span: 2 },
    { id: 'colloqui-modalita', title: 'Colloqui in studio e online', type: 'bar', entity: 'appuntamenti', groupBy: 'modalita', span: 2 },
    { id: 'ultime-note', title: 'Ultime note di seduta', type: 'list', entity: 'note-seduta', sortBy: '-data', limit: 6, span: 2 },
  ],

  documents: [
    { id: 'fattura-sanitaria', name: 'Fattura prestazione sanitaria', kind: 'fattura', prefix: 'FT', vatRate: 0, defaultNotes: 'Prestazione sanitaria esente IVA (art. 10 DPR 633/72). Spesa detraibile.', defaultLines: [{ descrizione: 'Colloquio psicologico individuale', quantita: 1, prezzo: 60 }] },
    { id: 'preventivo-percorso', name: 'Preventivo percorso', kind: 'preventivo', prefix: 'PRV', vatRate: 0, defaultLines: [{ descrizione: 'Colloqui di valutazione', quantita: 3, prezzo: 60 }] },
    { id: 'consenso-informato', name: 'Consenso informato e privacy', kind: 'contratto', prefix: 'CI', vatRate: 0, defaultNotes: 'Il paziente dichiara di essere stato informato su obiettivi, durata, costi del percorso e sul trattamento dei dati personali.' },
  ],

  automations: [
    { id: 'consenso-in-scadenza', name: 'Consenso da rinnovare', description: 'Avvisa quando un consenso va rinnovato entro 30 giorni.', enabled: true, trigger: { type: 'date.within', entity: 'consensi-informati', field: 'scadenza', days: 30 }, action: { type: 'notify', message: 'Rinnovare il consenso: {{title}}', level: 'warning' } },
    { id: 'percorso-in-pausa', name: 'Percorso in pausa', description: 'Promemoria quando un percorso viene messo in pausa, per programmare un ricontatto.', enabled: true, trigger: { type: 'field.equals', entity: 'percorsi-terapeutici', field: 'stato', value: 'In pausa' }, action: { type: 'notify', message: 'Percorso in pausa, valutare un ricontatto: {{title}}', level: 'info' } },
    { id: 'nuovo-colloquio', name: 'Nuovo colloquio', description: 'Notifica per ogni nuovo colloquio inserito in agenda.', enabled: false, trigger: { type: 'record.created', entity: 'appuntamenti' }, action: { type: 'notify', message: 'Nuovo colloquio: {{title}}', level: 'info' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Martina Greco', tipo: 'Privato', email: 'martina.greco@example.com', telefono: '333 6677889', citta: 'Firenze' },
      { id: 'c2', nome: 'Alessandro Lombardi', tipo: 'Privato', email: 'alessandro.lombardi@example.com', telefono: '347 2233110', citta: 'Firenze' },
      { id: 'c3', nome: 'Valentina e Luca Pellegrini', tipo: 'Privato', email: 'pellegrini.famiglia@example.com', telefono: '328 9900112', citta: 'Sesto Fiorentino' },
      { id: 'c4', nome: 'Giorgio Mancini', tipo: 'Privato', telefono: '339 4455661', citta: 'Prato' },
      { id: 'c5', nome: 'Elisa Barbieri', tipo: 'Privato', email: 'elisa.barbieri@example.com', telefono: '320 1234987', citta: 'Firenze' },
    ],
    'percorsi-terapeutici': [
      { id: 'p1', titolo: 'Gestione dell\'ansia — Greco', paziente: 'c1', tipoPercorso: 'Psicoterapia individuale', frequenza: 'Settimanale', dataInizio: day(-120), tariffa: 70, stato: 'Attivo', obiettivi: 'Ridurre gli attacchi di panico e riprendere i viaggi in treno.' },
      { id: 'p2', titolo: 'Sostegno cambio lavoro — Lombardi', paziente: 'c2', tipoPercorso: 'Sostegno psicologico', frequenza: 'Quindicinale', dataInizio: day(-45), tariffa: 60, stato: 'Attivo' },
      { id: 'p3', titolo: 'Terapia di coppia — Pellegrini', paziente: 'c3', tipoPercorso: 'Terapia di coppia', frequenza: 'Quindicinale', dataInizio: day(-30), tariffa: 90, stato: 'Attivo' },
      { id: 'p4', titolo: 'Valutazione iniziale — Mancini', paziente: 'c4', tipoPercorso: 'Valutazione psicodiagnostica', frequenza: 'Settimanale', dataInizio: day(-3), tariffa: 70, stato: 'Primo colloquio' },
      { id: 'p5', titolo: 'Elaborazione lutto — Barbieri', paziente: 'c5', tipoPercorso: 'Psicoterapia individuale', frequenza: 'Mensile', dataInizio: day(-300), tariffa: 70, stato: 'In pausa' },
      { id: 'p6', titolo: 'Sostegno esami universitari — Greco', paziente: 'c1', tipoPercorso: 'Sostegno psicologico', frequenza: 'Settimanale', dataInizio: day(-400), tariffa: 60, stato: 'Concluso' },
    ],
    'note-seduta': [
      { id: 'n1', titolo: 'Seduta 14 — Greco', paziente: 'c1', percorso: 'p1', data: day(-7), temi: 'Episodio di ansia in ufficio gestito con la respirazione.', compiti: 'Diario delle situazioni ansiogene.' },
      { id: 'n2', titolo: 'Seduta 3 — Lombardi', paziente: 'c2', percorso: 'p2', data: day(-14), temi: 'Paura del giudizio nel nuovo ruolo.' },
      { id: 'n3', titolo: 'Seduta 2 — Pellegrini', paziente: 'c3', percorso: 'p3', data: day(-16), temi: 'Comunicazione nei momenti di conflitto.', compiti: 'Un momento di dialogo a settimana senza telefono.' },
      { id: 'n4', titolo: 'Primo colloquio — Mancini', paziente: 'c4', percorso: 'p4', data: day(-3), temi: 'Insonnia e calo di concentrazione da tre mesi.' },
      { id: 'n5', titolo: 'Seduta 15 — Greco', paziente: 'c1', percorso: 'p1', data: day(0), temi: 'Primo viaggio in treno affrontato con successo.' },
      { id: 'n6', titolo: 'Seduta 9 — Barbieri', paziente: 'c5', percorso: 'p5', data: day(-70), temi: 'Concordata una pausa estiva.' },
    ],
    'test-psicometrici': [
      { id: 't1', titolo: 'Ansia iniziale — Greco', paziente: 'c1', strumento: 'Questionario ansia', data: day(-118), punteggio: 32, interpretazione: 'Ansia di grado moderato-grave.' },
      { id: 't2', titolo: 'Ansia a 3 mesi — Greco', paziente: 'c1', strumento: 'Questionario ansia', data: day(-20), punteggio: 18, interpretazione: 'Miglioramento significativo.' },
      { id: 't3', titolo: 'Stress percepito — Lombardi', paziente: 'c2', strumento: 'Scala di stress', data: day(-44), punteggio: 24 },
      { id: 't4', titolo: 'Umore — Mancini', paziente: 'c4', strumento: 'Questionario depressione', data: day(-3), punteggio: 15 },
      { id: 't5', titolo: 'Profilo di personalità — Mancini', paziente: 'c4', strumento: 'Inventario di personalità', data: day(4) },
    ],
    'consensi-informati': [
      { id: 'k1', titolo: 'Consenso informato — Greco', paziente: 'c1', tipo: 'Consenso informato', dataFirma: day(-120), scadenza: day(245), stato: 'Firmato' },
      { id: 'k2', titolo: 'Consenso sedute online — Lombardi', paziente: 'c2', tipo: 'Consenso sedute online', dataFirma: day(-45), scadenza: day(320), stato: 'Firmato' },
      { id: 'k3', titolo: 'Consenso informato — Pellegrini', paziente: 'c3', tipo: 'Consenso informato', dataFirma: day(-30), scadenza: day(335), stato: 'Firmato' },
      { id: 'k4', titolo: 'Consenso informato — Mancini', paziente: 'c4', tipo: 'Consenso informato', stato: 'Da firmare' },
      { id: 'k5', titolo: 'Informativa privacy — Mancini', paziente: 'c4', tipo: 'Informativa privacy', stato: 'Da firmare' },
      { id: 'k6', titolo: 'Consenso informato — Barbieri', paziente: 'c5', tipo: 'Consenso informato', dataFirma: day(-345), scadenza: day(20), stato: 'Firmato' },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Colloquio — Greco', cliente: 'c1', percorso: 'p1', modalita: 'In studio', data: at(0, '09:00'), durata: 50, operatore: 'Dott.ssa Ricci', stato: 'Completato' },
      { id: 'a2', titolo: 'Colloquio — Lombardi', cliente: 'c2', percorso: 'p2', modalita: 'Online', data: at(0, '12:00'), durata: 50, operatore: 'Dott.ssa Ricci', stato: 'Confermato' },
      { id: 'a3', titolo: 'Terapia di coppia — Pellegrini', cliente: 'c3', percorso: 'p3', modalita: 'In studio', data: at(0, '17:30'), durata: 75, operatore: 'Dott.ssa Ricci', stato: 'Confermato' },
      { id: 'a4', titolo: 'Secondo colloquio — Mancini', cliente: 'c4', percorso: 'p4', modalita: 'In studio', data: at(4, '15:00'), durata: 50, operatore: 'Dott.ssa Ricci', stato: 'Confermato' },
      { id: 'a5', titolo: 'Colloquio — Greco', cliente: 'c1', percorso: 'p1', modalita: 'In studio', data: at(7, '09:00'), durata: 50, operatore: 'Dott.ssa Ricci', stato: 'Confermato' },
      { id: 'a6', titolo: 'Colloquio di ripresa — Barbieri', cliente: 'c5', percorso: 'p5', modalita: 'Online', data: at(9, '18:30'), durata: 50, operatore: 'Dott.ssa Ricci', stato: 'In attesa' },
      { id: 'a7', titolo: 'Colloquio — Lombardi', cliente: 'c2', percorso: 'p2', modalita: 'Online', data: at(-14, '12:00'), durata: 50, operatore: 'Dott.ssa Ricci', stato: 'Completato' },
    ],
    documenti: [
      { id: 'd1', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura-sanitaria', cliente: 'c1', data: day(0), stato: 'Pagato', iva: 0, righe: [{ descrizione: 'Seduta di psicoterapia individuale', quantita: 1, prezzo: 70 }] },
      { id: 'd2', numero: 'FT-2026-002', tipo: 'fattura', template: 'fattura-sanitaria', cliente: 'c3', data: day(-16), stato: 'Pagato', iva: 0, righe: [{ descrizione: 'Seduta di terapia di coppia', quantita: 1, prezzo: 90 }] },
      { id: 'd3', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-percorso', cliente: 'c4', data: day(-3), stato: 'Inviato', iva: 0, righe: [{ descrizione: 'Colloqui di valutazione', quantita: 3, prezzo: 70 }, { descrizione: 'Restituzione e relazione scritta', quantita: 1, prezzo: 120 }] },
    ],
  }),
});
