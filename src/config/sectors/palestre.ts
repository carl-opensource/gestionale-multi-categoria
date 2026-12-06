import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 🏋️ Palestre / Fitness — abbonamenti, corsi, check-in e schede allenamento.
 */
export default defineSector({
  id: 'palestre',
  name: 'Palestre / Fitness',
  emoji: '🏋️',
  family: 'benessere-salute',
  description: 'Palestre, centri fitness e studi yoga: abbonamenti, calendario corsi, ingressi e schede di allenamento.',
  accent: '#ea580c',

  entities: [
    {
      key: 'abbonamenti-palestra',
      label: 'Abbonamento',
      labelPlural: 'Abbonamenti',
      icon: 'Ticket',
      titleField: 'codice',
      statusField: 'stato',
      dateField: 'scadenza',
      fields: [
        { key: 'codice', label: 'Codice', type: 'text', required: true, showInList: true },
        { key: 'iscritto', label: 'Iscritto', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'piano', label: 'Piano', type: 'select', options: ['Mensile', 'Trimestrale', 'Semestrale', 'Annuale', '10 ingressi'], showInList: true },
        { key: 'inizio', label: 'Inizio', type: 'date' },
        { key: 'scadenza', label: 'Scadenza', type: 'date', required: true, showInList: true },
        { key: 'importo', label: 'Importo', type: 'money', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Attivo', 'Scaduto', 'Sospeso'], default: 'Attivo', showInList: true },
      ],
    },
    {
      key: 'corsi',
      label: 'Corso',
      labelPlural: 'Corsi',
      icon: 'Dumbbell',
      titleField: 'nome',
      statusField: 'livello',
      dateField: 'prossimaLezione',
      fields: [
        { key: 'nome', label: 'Corso', type: 'text', required: true, showInList: true },
        { key: 'istruttore', label: 'Istruttore', type: 'text', showInList: true },
        { key: 'livello', label: 'Livello', type: 'select', options: ['Principiante', 'Intermedio', 'Avanzato', 'Tutti i livelli'], default: 'Tutti i livelli', showInList: true },
        { key: 'giorni', label: 'Giorni e orario', type: 'text', placeholder: 'Lun-Mer-Ven 18:30', showInList: true },
        { key: 'prossimaLezione', label: 'Prossima lezione', type: 'datetime', showInList: true },
        { key: 'postiTotali', label: 'Posti', type: 'number', showInList: true },
        { key: 'iscrittiAttuali', label: 'Prenotati', type: 'number', showInList: true },
      ],
    },
    {
      key: 'check-in',
      label: 'Check-in',
      labelPlural: 'Check-in',
      icon: 'LogIn',
      titleField: 'descrizione',
      statusField: 'tipo',
      dateField: 'ora',
      fields: [
        { key: 'descrizione', label: 'Ingresso', type: 'text', required: true, showInList: true },
        { key: 'iscritto', label: 'Iscritto', type: 'relation', relation: 'clienti', showInList: true },
        { key: 'ora', label: 'Ora ingresso', type: 'datetime', required: true, showInList: true },
        { key: 'tipo', label: 'Attività', type: 'select', options: ['Sala pesi', 'Corso', 'Piscina', 'Personal training'], showInList: true },
        { key: 'corso', label: 'Corso', type: 'relation', relation: 'corsi' },
      ],
    },
    {
      key: 'schede-allenamento',
      label: 'Scheda allenamento',
      labelPlural: 'Schede allenamento',
      icon: 'Clipboard',
      titleField: 'titolo',
      statusField: 'obiettivo',
      dateField: 'revisione',
      fields: [
        { key: 'titolo', label: 'Scheda', type: 'text', required: true, showInList: true },
        { key: 'iscritto', label: 'Iscritto', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'obiettivo', label: 'Obiettivo', type: 'select', options: ['Dimagrimento', 'Tonificazione', 'Massa muscolare', 'Mobilità', 'Preparazione atletica'], showInList: true },
        { key: 'esercizi', label: 'Esercizi', type: 'textarea', placeholder: 'Squat 4x10, Panca 3x8…' },
        { key: 'frequenza', label: 'Sedute a settimana', type: 'number', unit: 'x', showInList: true },
        { key: 'revisione', label: 'Prossima revisione', type: 'date', showInList: true },
      ],
    },
  ],

  coreEntities: {
    clienti: {
      label: 'Iscritto',
      labelPlural: 'Iscritti',
      extraFields: [
        { key: 'dataNascita', label: 'Data di nascita', type: 'date' },
        { key: 'certificatoMedico', label: 'Scadenza certificato medico', type: 'date' },
      ],
    },
  },

  agendaSources: [
    { entity: 'corsi', dateField: 'prossimaLezione' },
    { entity: 'appuntamenti', dateField: 'data' },
    { entity: 'abbonamenti-palestra', dateField: 'scadenza' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'abbonamenti-palestra' },
    { id: 'corsi' },
    { id: 'check-in' },
    { id: 'schede-allenamento' },
    { id: 'clienti' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'abb-attivi', title: 'Abbonamenti attivi', type: 'kpi', entity: 'abbonamenti-palestra', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'Attivo' }], icon: 'Ticket' },
    { id: 'ingressi-oggi', title: 'Ingressi oggi', type: 'kpi', entity: 'check-in', metric: 'count', filters: [{ field: 'ora', op: 'today' }], icon: 'LogIn' },
    { id: 'incassi-abb', title: 'Valore abbonamenti', type: 'kpi', entity: 'abbonamenti-palestra', metric: 'sum', field: 'importo', format: 'money', icon: 'Euro' },
    { id: 'iscritti-tot', title: 'Iscritti', type: 'kpi', entity: 'clienti', metric: 'count', icon: 'Users' },
    { id: 'scadenze-abb', title: 'Abbonamenti in scadenza', type: 'list', entity: 'abbonamenti-palestra', filters: [{ field: 'scadenza', op: 'future' }], sortBy: 'scadenza', limit: 6, span: 2 },
    { id: 'abb-piano', title: 'Abbonamenti per piano', type: 'pie', entity: 'abbonamenti-palestra', groupBy: 'piano', span: 2 },
    { id: 'checkin-attivita', title: 'Ingressi per attività', type: 'bar', entity: 'check-in', groupBy: 'tipo', span: 2 },
    { id: 'corsi-prossimi', title: 'Prossimi corsi', type: 'list', entity: 'corsi', filters: [{ field: 'prossimaLezione', op: 'future' }], sortBy: 'prossimaLezione', limit: 6, span: 2 },
  ],

  documents: [
    { id: 'ricevuta-abb', name: 'Ricevuta abbonamento', kind: 'ricevuta', prefix: 'RIC', vatRate: 22, defaultLines: [{ descrizione: 'Abbonamento mensile', quantita: 1, prezzo: 45 }] },
    { id: 'fattura', name: 'Fattura', kind: 'fattura', prefix: 'FT', vatRate: 22 },
    { id: 'contratto-iscrizione', name: 'Contratto di iscrizione', kind: 'contratto', prefix: 'CTR', vatRate: 22 },
    { id: 'preventivo-pt', name: 'Preventivo personal training', kind: 'preventivo', prefix: 'PRV', vatRate: 22, defaultLines: [{ descrizione: 'Pacchetto 10 sedute personal training', quantita: 1, prezzo: 450 }] },
  ],

  automations: [
    { id: 'abb-in-scadenza', name: 'Abbonamento in scadenza', description: 'Avvisa 7 giorni prima della scadenza di un abbonamento attivo.', enabled: true, trigger: { type: 'date.within', entity: 'abbonamenti-palestra', field: 'scadenza', days: 7, filters: [{ field: 'stato', op: 'eq', value: 'Attivo' }] }, action: { type: 'notify', message: 'Abbonamento {{title}} in scadenza il {{field:scadenza}}', level: 'warning' } },
    { id: 'certificato', name: 'Certificato medico in scadenza', description: 'Avvisa 15 giorni prima della scadenza del certificato medico.', enabled: true, trigger: { type: 'date.within', entity: 'clienti', field: 'certificatoMedico', days: 15 }, action: { type: 'notify', message: 'Certificato medico in scadenza: {{title}}', level: 'warning' } },
    { id: 'nuovo-abb', name: 'Nuova iscrizione', description: 'Notifica ogni nuovo abbonamento.', enabled: false, trigger: { type: 'record.created', entity: 'abbonamenti-palestra' }, action: { type: 'notify', message: 'Nuovo abbonamento: {{title}}', level: 'success' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Andrea Marchetti', tipo: 'Privato', email: 'andrea.marchetti@example.com', telefono: '333 9001001', citta: 'Padova', dataNascita: '1990-03-14', certificatoMedico: day(120) },
      { id: 'c2', nome: 'Valentina Rizzo', tipo: 'Privato', email: 'valentina.rizzo@example.com', telefono: '347 9002002', citta: 'Padova', dataNascita: '1985-09-02', certificatoMedico: day(10) },
      { id: 'c3', nome: 'Simone Parisi', tipo: 'Privato', telefono: '320 9003003', citta: 'Albignasego', dataNascita: '1999-12-20', certificatoMedico: day(200) },
      { id: 'c4', nome: 'Francesca Villa', tipo: 'Privato', email: 'francesca.villa@example.com', telefono: '339 9004004', citta: 'Padova', dataNascita: '1978-06-30', certificatoMedico: day(-5) },
      { id: 'c5', nome: 'Azienda Tessile Veneta', tipo: 'Azienda', email: 'welfare@tessileveneta.example', telefono: '049 8800110', citta: 'Padova', piva: '06677889900' },
    ],
    'abbonamenti-palestra': [
      { id: 'b1', codice: 'ABB-0101', iscritto: 'c1', piano: 'Annuale', inizio: day(-200), scadenza: day(165), importo: 420, stato: 'Attivo' },
      { id: 'b2', codice: 'ABB-0102', iscritto: 'c2', piano: 'Trimestrale', inizio: day(-85), scadenza: day(5), importo: 130, stato: 'Attivo' },
      { id: 'b3', codice: 'ABB-0103', iscritto: 'c3', piano: 'Mensile', inizio: day(-40), scadenza: day(-10), importo: 45, stato: 'Scaduto' },
      { id: 'b4', codice: 'ABB-0104', iscritto: 'c4', piano: '10 ingressi', inizio: day(-30), scadenza: day(60), importo: 80, stato: 'Attivo' },
      { id: 'b5', codice: 'ABB-0105', iscritto: 'c5', piano: 'Annuale', inizio: day(-100), scadenza: day(265), importo: 1800, stato: 'Attivo' },
      { id: 'b6', codice: 'ABB-0106', iscritto: 'c1', piano: 'Semestrale', inizio: day(-300), scadenza: day(-120), importo: 240, stato: 'Sospeso' },
    ],
    corsi: [
      { id: 'k1', nome: 'Yoga Vinyasa', istruttore: 'Laura B.', livello: 'Tutti i livelli', giorni: 'Lun-Mer 19:00', prossimaLezione: at(0, '19:00'), postiTotali: 15, iscrittiAttuali: 12 },
      { id: 'k2', nome: 'Functional Training', istruttore: 'Marco T.', livello: 'Intermedio', giorni: 'Mar-Gio 18:30', prossimaLezione: at(1, '18:30'), postiTotali: 12, iscrittiAttuali: 12 },
      { id: 'k3', nome: 'Pilates', istruttore: 'Giulia R.', livello: 'Principiante', giorni: 'Mar-Ven 10:00', prossimaLezione: at(1, '10:00'), postiTotali: 10, iscrittiAttuali: 7 },
      { id: 'k4', nome: 'Spinning', istruttore: 'Davide L.', livello: 'Avanzato', giorni: 'Lun-Mer-Ven 20:00', prossimaLezione: at(0, '20:00'), postiTotali: 20, iscrittiAttuali: 16 },
      { id: 'k5', nome: 'Acquagym', istruttore: 'Elena P.', livello: 'Tutti i livelli', giorni: 'Gio 11:00', prossimaLezione: at(3, '11:00'), postiTotali: 14, iscrittiAttuali: 9 },
    ],
    'check-in': [
      { id: 'i1', descrizione: 'Ingresso Marchetti', iscritto: 'c1', ora: at(0, '07:15'), tipo: 'Sala pesi' },
      { id: 'i2', descrizione: 'Ingresso Rizzo — Yoga', iscritto: 'c2', ora: at(0, '08:30'), tipo: 'Corso', corso: 'k1' },
      { id: 'i3', descrizione: 'Ingresso Villa', iscritto: 'c4', ora: at(0, '12:10'), tipo: 'Piscina' },
      { id: 'i4', descrizione: 'Ingresso Marchetti', iscritto: 'c1', ora: at(-1, '19:00'), tipo: 'Personal training' },
      { id: 'i5', descrizione: 'Ingresso Rizzo — Pilates', iscritto: 'c2', ora: at(-2, '10:00'), tipo: 'Corso', corso: 'k3' },
      { id: 'i6', descrizione: 'Ingresso Parisi', iscritto: 'c3', ora: at(-3, '18:00'), tipo: 'Sala pesi' },
    ],
    'schede-allenamento': [
      { id: 'w1', titolo: 'Massa — Marchetti', iscritto: 'c1', obiettivo: 'Massa muscolare', esercizi: 'Squat 4x8, Panca piana 4x8, Stacco 3x6, Trazioni 3x8', frequenza: 4, revisione: day(20) },
      { id: 'w2', titolo: 'Tonificazione — Rizzo', iscritto: 'c2', obiettivo: 'Tonificazione', esercizi: 'Affondi 3x12, Lat machine 3x12, Plank 3x45s', frequenza: 3, revisione: day(6) },
      { id: 'w3', titolo: 'Dimagrimento — Villa', iscritto: 'c4', obiettivo: 'Dimagrimento', esercizi: 'Cardio 30 min, Circuito total body 3 giri', frequenza: 3, revisione: day(-4) },
      { id: 'w4', titolo: 'Mobilità — Parisi', iscritto: 'c3', obiettivo: 'Mobilità', esercizi: 'Stretching dinamico, Foam roller, Yoga flow', frequenza: 2, revisione: day(40) },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Valutazione iniziale — nuova iscrizione', cliente: 'c3', data: at(1, '17:00'), durata: 45, operatore: 'Marco T.', stato: 'Confermato' },
      { id: 'a2', titolo: 'Personal training — Marchetti', cliente: 'c1', data: at(2, '19:00'), durata: 60, operatore: 'Marco T.', stato: 'Confermato' },
      { id: 'a3', titolo: 'Check composizione corporea', cliente: 'c4', data: at(4, '12:30'), durata: 30, operatore: 'Elena P.', stato: 'In attesa' },
    ],
    documenti: [
      { id: 'd1', numero: 'RIC-2026-001', tipo: 'ricevuta', template: 'ricevuta-abb', cliente: 'c2', data: day(-85), stato: 'Pagato', iva: 22, righe: [{ descrizione: 'Abbonamento trimestrale', quantita: 1, prezzo: 130 }] },
      { id: 'd2', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura', cliente: 'c5', data: day(-100), stato: 'Pagato', iva: 22, righe: [{ descrizione: 'Convenzione welfare aziendale (10 dipendenti)', quantita: 10, prezzo: 180 }] },
      { id: 'd3', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-pt', cliente: 'c3', data: day(-2), stato: 'Inviato', iva: 22, righe: [{ descrizione: 'Pacchetto 10 sedute personal training', quantita: 1, prezzo: 450 }] },
    ],
  }),
});
