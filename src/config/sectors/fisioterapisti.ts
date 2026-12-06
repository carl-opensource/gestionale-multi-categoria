import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 🦵 Fisioterapia e riabilitazione — cicli di terapia, valutazioni, pacchetti sedute.
 */
export default defineSector({
  id: 'fisioterapisti',
  name: 'Fisioterapia e riabilitazione',
  emoji: '🦵',
  family: 'benessere-salute',
  description: 'Studi di fisioterapia e centri di riabilitazione: agenda sedute, cicli di terapia, valutazioni dei pazienti e pacchetti prepagati.',
  accent: '#047857',

  entities: [
    {
      key: 'prestazioni-fisioterapia',
      label: 'Prestazione',
      labelPlural: 'Prestazioni',
      icon: 'Activity',
      titleField: 'nome',
      fields: [
        { key: 'nome', label: 'Prestazione', type: 'text', required: true, showInList: true },
        { key: 'categoria', label: 'Categoria', type: 'select', options: ['Valutazione', 'Terapia manuale', 'Esercizio terapeutico', 'Terapie fisiche', 'Massoterapia'], showInList: true },
        { key: 'durata', label: 'Durata', type: 'number', unit: 'min', default: 45, showInList: true },
        { key: 'prezzo', label: 'Prezzo', type: 'money', required: true, showInList: true },
        { key: 'descrizione', label: 'Descrizione', type: 'textarea' },
      ],
    },
    {
      key: 'cicli-terapia',
      label: 'Ciclo di terapia',
      labelPlural: 'Cicli di terapia',
      icon: 'Repeat',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'dataInizio',
      fields: [
        { key: 'titolo', label: 'Ciclo', type: 'text', required: true, showInList: true },
        { key: 'paziente', label: 'Paziente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'diagnosi', label: 'Diagnosi / prescrizione', type: 'text', showInList: true },
        { key: 'dataInizio', label: 'Inizio', type: 'date', required: true, showInList: true },
        { key: 'seduteTotali', label: 'Sedute previste', type: 'number', unit: 'sedute', default: 10 },
        { key: 'seduteSvolte', label: 'Sedute svolte', type: 'number', unit: 'sedute', default: 0 },
        { key: 'avanzamento', label: 'Avanzamento', type: 'number', unit: '%', default: 0, showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Da iniziare', 'In corso', 'Concluso', 'Sospeso'], default: 'Da iniziare', showInList: true },
        { key: 'obiettivi', label: 'Obiettivi', type: 'textarea' },
      ],
    },
    {
      key: 'valutazioni-funzionali',
      label: 'Valutazione',
      labelPlural: 'Valutazioni',
      icon: 'ClipboardList',
      titleField: 'titolo',
      dateField: 'data',
      fields: [
        { key: 'titolo', label: 'Valutazione', type: 'text', required: true, showInList: true },
        { key: 'paziente', label: 'Paziente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'data', label: 'Data', type: 'date', required: true, showInList: true },
        { key: 'distretto', label: 'Distretto', type: 'select', options: ['Cervicale', 'Dorsale', 'Lombare', 'Spalla', 'Gomito e polso', 'Anca', 'Ginocchio', 'Caviglia e piede'], showInList: true },
        { key: 'dolore', label: 'Dolore (VAS)', type: 'number', unit: '/10', showInList: true },
        { key: 'esito', label: 'Esito e note', type: 'textarea' },
      ],
    },
    {
      key: 'pacchetti-sedute',
      label: 'Pacchetto sedute',
      labelPlural: 'Pacchetti sedute',
      icon: 'Ticket',
      titleField: 'nome',
      statusField: 'stato',
      dateField: 'scadenza',
      fields: [
        { key: 'nome', label: 'Pacchetto', type: 'text', required: true, showInList: true },
        { key: 'paziente', label: 'Paziente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'seduteAcquistate', label: 'Sedute acquistate', type: 'number', unit: 'sedute', default: 10 },
        { key: 'seduteResidue', label: 'Sedute residue', type: 'number', unit: 'sedute', showInList: true },
        { key: 'importo', label: 'Importo pagato', type: 'money', showInList: true },
        { key: 'scadenza', label: 'Scadenza', type: 'date', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Attivo', 'Esaurito', 'Scaduto'], default: 'Attivo', showInList: true },
      ],
    },
  ],

  coreEntities: {
    clienti: { label: 'Paziente', labelPlural: 'Pazienti' },
    appuntamenti: {
      label: 'Seduta',
      labelPlural: 'Sedute',
      extraFields: [
        { key: 'prestazione', label: 'Prestazione', type: 'relation', relation: 'prestazioni-fisioterapia', showInList: true },
        { key: 'ciclo', label: 'Ciclo di terapia', type: 'relation', relation: 'cicli-terapia' },
      ],
    },
  },

  agendaSources: [
    { entity: 'appuntamenti', dateField: 'data' },
    { entity: 'valutazioni-funzionali', dateField: 'data' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'appuntamenti', label: 'Sedute' },
    { id: 'cicli-terapia' },
    { id: 'valutazioni-funzionali' },
    { id: 'pacchetti-sedute' },
    { id: 'prestazioni-fisioterapia', label: 'Listino prestazioni' },
    { id: 'clienti', label: 'Pazienti' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'sedute-oggi', title: 'Sedute oggi', type: 'kpi', entity: 'appuntamenti', metric: 'count', filters: [{ field: 'data', op: 'today' }], icon: 'CalendarCheck' },
    { id: 'cicli-attivi', title: 'Cicli in corso', type: 'kpi', entity: 'cicli-terapia', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'In corso' }], icon: 'Repeat' },
    { id: 'pazienti-tot', title: 'Pazienti in anagrafica', type: 'kpi', entity: 'clienti', metric: 'count', icon: 'Users' },
    { id: 'pacchetti-attivi', title: 'Valore pacchetti attivi', type: 'kpi', entity: 'pacchetti-sedute', metric: 'sum', field: 'importo', format: 'money', filters: [{ field: 'stato', op: 'eq', value: 'Attivo' }], icon: 'Euro' },
    { id: 'prossime-sedute', title: 'Prossime sedute', type: 'list', entity: 'appuntamenti', filters: [{ field: 'data', op: 'future' }], sortBy: 'data', limit: 6, span: 2 },
    { id: 'avanzamento-cicli', title: 'Avanzamento cicli di terapia', type: 'progress', entity: 'cicli-terapia', field: 'avanzamento', filters: [{ field: 'stato', op: 'eq', value: 'In corso' }], limit: 5, span: 2 },
    { id: 'valutazioni-distretto', title: 'Valutazioni per distretto', type: 'pie', entity: 'valutazioni-funzionali', groupBy: 'distretto', span: 2 },
    { id: 'cicli-stato', title: 'Cicli per stato', type: 'bar', entity: 'cicli-terapia', groupBy: 'stato', span: 2 },
  ],

  documents: [
    { id: 'fattura-sanitaria', name: 'Fattura sanitaria', kind: 'fattura', prefix: 'FT', vatRate: 0, defaultNotes: 'Prestazione sanitaria esente IVA (art. 10 DPR 633/72). Spesa detraibile.', defaultLines: [{ descrizione: 'Seduta di fisioterapia', quantita: 1, prezzo: 50 }] },
    { id: 'preventivo-ciclo', name: 'Preventivo ciclo di terapia', kind: 'preventivo', prefix: 'PRV', vatRate: 0, defaultLines: [{ descrizione: 'Valutazione funzionale', quantita: 1, prezzo: 60 }, { descrizione: 'Seduta di terapia manuale', quantita: 10, prezzo: 50 }] },
    { id: 'ricevuta-pacchetto', name: 'Ricevuta pacchetto sedute', kind: 'ricevuta', prefix: 'RIC', vatRate: 0, defaultLines: [{ descrizione: 'Pacchetto 10 sedute', quantita: 1, prezzo: 450 }] },
  ],

  automations: [
    { id: 'pacchetto-in-esaurimento', name: 'Pacchetto in esaurimento', description: 'Avvisa quando a un pacchetto restano meno di 2 sedute.', enabled: true, trigger: { type: 'threshold.below', entity: 'pacchetti-sedute', field: 'seduteResidue', value: 2 }, action: { type: 'notify', message: 'Proporre il rinnovo: {{title}}', level: 'warning' } },
    { id: 'pacchetto-in-scadenza', name: 'Pacchetto in scadenza', description: 'Promemoria per i pacchetti attivi che scadono entro 15 giorni.', enabled: true, trigger: { type: 'date.within', entity: 'pacchetti-sedute', field: 'scadenza', days: 15, filters: [{ field: 'stato', op: 'eq', value: 'Attivo' }] }, action: { type: 'notify', message: 'Pacchetto in scadenza: {{title}}', level: 'info' } },
    { id: 'ciclo-concluso', name: 'Ciclo concluso', description: 'Ricorda di fissare la valutazione finale quando un ciclo viene chiuso.', enabled: false, trigger: { type: 'field.equals', entity: 'cicli-terapia', field: 'stato', value: 'Concluso' }, action: { type: 'notify', message: 'Fissare la valutazione finale: {{title}}', level: 'success' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Roberto Conti', tipo: 'Privato', email: 'roberto.conti@example.com', telefono: '333 2211009', citta: 'Verona' },
      { id: 'c2', nome: 'Anna Marchetti', tipo: 'Privato', email: 'anna.marchetti@example.com', telefono: '348 7766554', citta: 'Verona' },
      { id: 'c3', nome: 'Stefano Bruno', tipo: 'Privato', telefono: '329 1122998', citta: 'Villafranca di Verona' },
      { id: 'c4', nome: 'Silvia Fontana', tipo: 'Privato', email: 'silvia.fontana@example.com', telefono: '340 5544332', citta: 'San Giovanni Lupatoto' },
      { id: 'c5', nome: 'ASD Calcio Valpolicella', tipo: 'Azienda', email: 'segreteria@asdvalpolicella.example', telefono: '045 7712233', citta: 'Negrar', piva: '04455667788' },
    ],
    'prestazioni-fisioterapia': [
      { id: 's1', nome: 'Valutazione funzionale', categoria: 'Valutazione', durata: 60, prezzo: 60 },
      { id: 's2', nome: 'Terapia manuale', categoria: 'Terapia manuale', durata: 45, prezzo: 50 },
      { id: 's3', nome: 'Rieducazione post-operatoria', categoria: 'Esercizio terapeutico', durata: 60, prezzo: 55 },
      { id: 's4', nome: 'Rieducazione posturale', categoria: 'Esercizio terapeutico', durata: 60, prezzo: 50 },
      { id: 's5', nome: 'Tecarterapia', categoria: 'Terapie fisiche', durata: 30, prezzo: 35 },
      { id: 's6', nome: 'Onde d\'urto (seduta)', categoria: 'Terapie fisiche', durata: 20, prezzo: 45 },
      { id: 's7', nome: 'Linfodrenaggio manuale', categoria: 'Massoterapia', durata: 50, prezzo: 45 },
      { id: 's8', nome: 'Massaggio decontratturante', categoria: 'Massoterapia', durata: 40, prezzo: 40 },
    ],
    'cicli-terapia': [
      { id: 'k1', titolo: 'Riabilitazione LCA ginocchio dx — Conti', paziente: 'c1', diagnosi: 'Ricostruzione LCA', dataInizio: day(-35), seduteTotali: 20, seduteSvolte: 12, avanzamento: 60, stato: 'In corso', obiettivi: 'Ritorno alla corsa entro 4 mesi' },
      { id: 'k2', titolo: 'Cervicalgia — Marchetti', paziente: 'c2', diagnosi: 'Cervicalgia muscolo-tensiva', dataInizio: day(-14), seduteTotali: 8, seduteSvolte: 3, avanzamento: 38, stato: 'In corso' },
      { id: 'k3', titolo: 'Lombalgia cronica — Bruno', paziente: 'c3', diagnosi: 'Lombalgia aspecifica', dataInizio: day(-21), seduteTotali: 10, seduteSvolte: 8, avanzamento: 80, stato: 'In corso' },
      { id: 'k4', titolo: 'Spalla post-frattura — Fontana', paziente: 'c4', diagnosi: 'Frattura omero prossimale', dataInizio: day(3), seduteTotali: 15, seduteSvolte: 0, avanzamento: 0, stato: 'Da iniziare' },
      { id: 'k5', titolo: 'Distorsione caviglia — Conti', paziente: 'c1', diagnosi: 'Distorsione II grado', dataInizio: day(-120), seduteTotali: 6, seduteSvolte: 6, avanzamento: 100, stato: 'Concluso' },
      { id: 'k6', titolo: 'Tendinopatia rotulea — giocatore ASD', paziente: 'c5', diagnosi: 'Tendinopatia rotulea', dataInizio: day(-50), seduteTotali: 10, seduteSvolte: 4, avanzamento: 40, stato: 'Sospeso' },
    ],
    'valutazioni-funzionali': [
      { id: 'v1', titolo: 'Valutazione iniziale ginocchio — Conti', paziente: 'c1', data: day(-35), distretto: 'Ginocchio', dolore: 6, esito: 'Deficit di estensione 10°, quadricipite ipotrofico.' },
      { id: 'v2', titolo: 'Valutazione cervicale — Marchetti', paziente: 'c2', data: day(-14), distretto: 'Cervicale', dolore: 7 },
      { id: 'v3', titolo: 'Valutazione lombare — Bruno', paziente: 'c3', data: day(-21), distretto: 'Lombare', dolore: 5 },
      { id: 'v4', titolo: 'Rivalutazione lombare — Bruno', paziente: 'c3', data: day(0), distretto: 'Lombare', dolore: 2, esito: 'Buon recupero, proseguire con esercizi a domicilio.' },
      { id: 'v5', titolo: 'Valutazione spalla — Fontana', paziente: 'c4', data: day(3), distretto: 'Spalla' },
      { id: 'v6', titolo: 'Screening tendine rotuleo — ASD', paziente: 'c5', data: day(-50), distretto: 'Ginocchio', dolore: 4 },
    ],
    'pacchetti-sedute': [
      { id: 'q1', nome: 'Pacchetto 10 sedute — Conti', paziente: 'c1', seduteAcquistate: 10, seduteResidue: 1, importo: 450, scadenza: day(40), stato: 'Attivo' },
      { id: 'q2', nome: 'Pacchetto 8 sedute — Marchetti', paziente: 'c2', seduteAcquistate: 8, seduteResidue: 5, importo: 360, scadenza: day(10), stato: 'Attivo' },
      { id: 'q3', nome: 'Pacchetto 10 sedute — Bruno', paziente: 'c3', seduteAcquistate: 10, seduteResidue: 2, importo: 450, scadenza: day(70), stato: 'Attivo' },
      { id: 'q4', nome: 'Pacchetto 5 tecar — Conti', paziente: 'c1', seduteAcquistate: 5, seduteResidue: 0, importo: 160, scadenza: day(-30), stato: 'Esaurito' },
      { id: 'q5', nome: 'Convenzione squadra 20 sedute — ASD', paziente: 'c5', seduteAcquistate: 20, seduteResidue: 11, importo: 800, scadenza: day(-5), stato: 'Scaduto' },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Rieducazione ginocchio — Conti', cliente: 'c1', prestazione: 's3', ciclo: 'k1', data: at(0, '08:30'), durata: 60, operatore: 'Dott. Ft. Lorenzo', stato: 'Completato' },
      { id: 'a2', titolo: 'Terapia manuale cervicale — Marchetti', cliente: 'c2', prestazione: 's2', ciclo: 'k2', data: at(0, '10:00'), durata: 45, operatore: 'Dott.ssa Ft. Elisa', stato: 'Completato' },
      { id: 'a3', titolo: 'Rivalutazione lombare — Bruno', cliente: 'c3', prestazione: 's1', ciclo: 'k3', data: at(0, '11:30'), durata: 60, operatore: 'Dott. Ft. Lorenzo', stato: 'Confermato' },
      { id: 'a4', titolo: 'Tecarterapia — Conti', cliente: 'c1', prestazione: 's5', ciclo: 'k1', data: at(0, '15:00'), durata: 30, operatore: 'Dott.ssa Ft. Elisa', stato: 'Confermato' },
      { id: 'a5', titolo: 'Massaggio decontratturante — Fontana', cliente: 'c4', prestazione: 's8', data: at(0, '17:00'), durata: 40, operatore: 'Dott. Ft. Lorenzo', stato: 'In attesa' },
      { id: 'a6', titolo: 'Valutazione spalla — Fontana', cliente: 'c4', prestazione: 's1', ciclo: 'k4', data: at(3, '09:00'), durata: 60, operatore: 'Dott.ssa Ft. Elisa', stato: 'Confermato' },
      { id: 'a7', titolo: 'Terapia manuale cervicale — Marchetti', cliente: 'c2', prestazione: 's2', ciclo: 'k2', data: at(4, '18:00'), durata: 45, operatore: 'Dott.ssa Ft. Elisa', stato: 'Confermato' },
    ],
    documenti: [
      { id: 'd1', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura-sanitaria', cliente: 'c2', data: day(0), stato: 'Pagato', iva: 0, righe: [{ descrizione: 'Seduta di terapia manuale', quantita: 1, prezzo: 50 }] },
      { id: 'd2', numero: 'RIC-2026-001', tipo: 'ricevuta', template: 'ricevuta-pacchetto', cliente: 'c1', data: day(-35), stato: 'Pagato', iva: 0, righe: [{ descrizione: 'Pacchetto 10 sedute', quantita: 1, prezzo: 450 }] },
      { id: 'd3', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-ciclo', cliente: 'c4', data: day(-2), stato: 'Inviato', iva: 0, righe: [{ descrizione: 'Valutazione funzionale', quantita: 1, prezzo: 60 }, { descrizione: 'Rieducazione post-operatoria', quantita: 15, prezzo: 55 }] },
    ],
  }),
});
