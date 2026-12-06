import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 🧹 Imprese di pulizie — siti dei clienti, interventi, turni degli operatori e materiali.
 */
export default defineSector({
  id: 'imprese-pulizie',
  name: 'Imprese di pulizie',
  emoji: '🧹',
  family: 'tecnici',
  description: 'Imprese di pulizie e servizi di igiene: siti dei clienti, interventi, turni del personale e materiali di consumo.',
  accent: '#0891b2',

  entities: [
    {
      key: 'siti-pulizia',
      label: 'Sito',
      labelPlural: 'Siti clienti',
      icon: 'Building2',
      titleField: 'nome',
      fields: [
        { key: 'nome', label: 'Sito', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', showInList: true },
        { key: 'indirizzo', label: 'Indirizzo', type: 'text', showInList: true },
        { key: 'frequenza', label: 'Frequenza', type: 'select', options: ['Giornaliera', 'Settimanale', 'Quindicinale', 'Mensile', 'Una tantum'], showInList: true },
        { key: 'superficie', label: 'Superficie', type: 'number', unit: 'mq' },
        { key: 'canone', label: 'Canone mensile', type: 'money', showInList: true },
      ],
    },
    {
      key: 'interventi-pulizia',
      label: 'Intervento',
      labelPlural: 'Interventi',
      icon: 'SprayCan',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'titolo', label: 'Intervento', type: 'text', required: true, showInList: true },
        { key: 'sito', label: 'Sito', type: 'relation', relation: 'siti-pulizia', showInList: true },
        { key: 'tipo', label: 'Tipo', type: 'select', options: ['Ordinaria', 'Straordinaria', 'Sanificazione', 'Fine cantiere', 'Vetri e facciate'], showInList: true },
        { key: 'data', label: 'Data e ora', type: 'datetime', required: true, showInList: true },
        { key: 'durata', label: 'Durata', type: 'number', unit: 'ore' },
        { key: 'completamento', label: 'Completamento', type: 'number', unit: '%' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Programmato', 'In corso', 'Completato', 'Annullato'], default: 'Programmato', showInList: true },
      ],
    },
    {
      key: 'turni-pulizie',
      label: 'Turno',
      labelPlural: 'Turni',
      icon: 'Clock',
      titleField: 'operatore',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'operatore', label: 'Operatore', type: 'text', required: true, showInList: true },
        { key: 'data', label: 'Data', type: 'date', required: true, showInList: true },
        { key: 'inizio', label: 'Inizio', type: 'time', showInList: true },
        { key: 'fine', label: 'Fine', type: 'time', showInList: true },
        { key: 'sito', label: 'Sito', type: 'relation', relation: 'siti-pulizia', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Assegnato', 'Confermato', 'Svolto', 'Assente'], default: 'Assegnato', showInList: true },
      ],
    },
    {
      key: 'materiali-pulizia',
      label: 'Materiale',
      labelPlural: 'Materiali',
      icon: 'Boxes',
      titleField: 'articolo',
      fields: [
        { key: 'articolo', label: 'Articolo', type: 'text', required: true, showInList: true },
        { key: 'categoria', label: 'Categoria', type: 'select', options: ['Detergenti', 'Sanificanti', 'Attrezzature', 'Carta e sacchi', 'DPI'], showInList: true },
        { key: 'quantita', label: 'Quantità', type: 'number', showInList: true },
        { key: 'unita', label: 'Unità', type: 'select', options: ['lt', 'kg', 'pz', 'cartoni'] },
        { key: 'scortaMinima', label: 'Scorta minima', type: 'number', showInList: true },
        { key: 'costo', label: 'Costo unitario', type: 'money' },
      ],
    },
  ],

  agendaSources: [
    { entity: 'interventi-pulizia', dateField: 'data' },
    { entity: 'turni-pulizie', dateField: 'data' },
    { entity: 'appuntamenti', dateField: 'data' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'interventi-pulizia' },
    { id: 'turni-pulizie' },
    { id: 'siti-pulizia' },
    { id: 'materiali-pulizia' },
    { id: 'clienti' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'interventi-oggi', title: 'Interventi di oggi', type: 'kpi', entity: 'interventi-pulizia', metric: 'count', filters: [{ field: 'data', op: 'today' }], icon: 'SprayCan' },
    { id: 'interventi-settimana', title: 'Interventi della settimana', type: 'kpi', entity: 'interventi-pulizia', metric: 'count', filters: [{ field: 'data', op: 'thisWeek' }], icon: 'CalendarDays' },
    { id: 'canoni', title: 'Canoni mensili attivi', type: 'kpi', entity: 'siti-pulizia', metric: 'sum', field: 'canone', format: 'money', icon: 'Euro' },
    { id: 'turni-settimana', title: 'Turni della settimana', type: 'kpi', entity: 'turni-pulizie', metric: 'count', filters: [{ field: 'data', op: 'thisWeek' }], icon: 'Clock' },
    { id: 'prossimi-interventi', title: 'Prossimi interventi', type: 'list', entity: 'interventi-pulizia', filters: [{ field: 'data', op: 'future' }], sortBy: 'data', limit: 6, span: 2 },
    { id: 'interventi-tipo', title: 'Interventi per tipo', type: 'pie', entity: 'interventi-pulizia', groupBy: 'tipo', span: 2 },
    { id: 'turni-stato', title: 'Turni per stato', type: 'bar', entity: 'turni-pulizie', groupBy: 'stato', span: 2 },
    { id: 'completamento-lavori', title: 'Completamento interventi', type: 'progress', entity: 'interventi-pulizia', field: 'completamento', limit: 5, span: 2 },
  ],

  documents: [
    { id: 'preventivo-pulizie', name: 'Preventivo servizio di pulizia', kind: 'preventivo', prefix: 'PRV', vatRate: 22, defaultLines: [{ descrizione: 'Pulizia ordinaria uffici (mensile)', quantita: 1, prezzo: 650 }] },
    { id: 'fattura', name: 'Fattura', kind: 'fattura', prefix: 'FT', vatRate: 22 },
    { id: 'contratto-appalto', name: 'Contratto di appalto servizi', kind: 'contratto', prefix: 'CTR', vatRate: 22 },
    { id: 'scheda-intervento', name: 'Scheda intervento', kind: 'scheda', prefix: 'SCH', vatRate: 22 },
  ],

  automations: [
    { id: 'scorta-materiali', name: 'Scorta materiali bassa', description: 'Notifica quando un materiale scende sotto la scorta minima.', enabled: true, trigger: { type: 'threshold.below', entity: 'materiali-pulizia', field: 'quantita', thresholdField: 'scortaMinima' }, action: { type: 'notify', message: 'Materiale in esaurimento: {{title}}', level: 'warning' } },
    { id: 'interventi-imminenti', name: 'Interventi imminenti', description: 'Avvisa 1 giorno prima di un intervento programmato.', enabled: true, trigger: { type: 'date.within', entity: 'interventi-pulizia', field: 'data', days: 1, filters: [{ field: 'stato', op: 'eq', value: 'Programmato' }] }, action: { type: 'notify', message: 'Intervento in arrivo: {{title}}', level: 'info' } },
    { id: 'assenza-operatore', name: 'Assenza operatore', description: 'Notifica quando un turno viene segnato come Assente.', enabled: false, trigger: { type: 'field.equals', entity: 'turni-pulizie', field: 'stato', value: 'Assente' }, action: { type: 'notify', message: 'Turno scoperto: {{title}}', level: 'warning' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Studio Medico Associato Riva', tipo: 'Azienda', email: 'segreteria@studioriva.example', telefono: '02 5551200', citta: 'Milano', piva: '03456789012' },
      { id: 'c2', nome: 'Condominio Aurora', tipo: 'Azienda', email: 'amministrazione@condominioaurora.example', telefono: '02 5552300', citta: 'Milano', piva: '03456789023' },
      { id: 'c3', nome: 'Tecnoprint S.r.l.', tipo: 'Azienda', email: 'acquisti@tecnoprint.example', telefono: '02 5553400', citta: 'Sesto San Giovanni', piva: '03456789034' },
      { id: 'c4', nome: 'Laura Bellini', tipo: 'Privato', email: 'laura.bellini@example.com', telefono: '335 1239876', citta: 'Milano' },
      { id: 'c5', nome: 'Palestra Energy Club', tipo: 'Azienda', email: 'info@energyclub.example', telefono: '02 5554500', citta: 'Monza', piva: '03456789045' },
    ],
    'siti-pulizia': [
      { id: 's1', nome: 'Studio Riva - sede', cliente: 'c1', indirizzo: 'Via Torino 18, Milano', frequenza: 'Giornaliera', superficie: 180, canone: 780 },
      { id: 's2', nome: 'Condominio Aurora - scale e androne', cliente: 'c2', indirizzo: 'Via Aurora 5, Milano', frequenza: 'Settimanale', superficie: 320, canone: 450 },
      { id: 's3', nome: 'Tecnoprint - uffici e capannone', cliente: 'c3', indirizzo: 'Via dell\'Industria 44, Sesto San Giovanni', frequenza: 'Settimanale', superficie: 1200, canone: 1650 },
      { id: 's4', nome: 'Appartamento Bellini', cliente: 'c4', indirizzo: 'Corso Italia 90, Milano', frequenza: 'Quindicinale', superficie: 95, canone: 160 },
      { id: 's5', nome: 'Energy Club - spogliatoi e sale', cliente: 'c5', indirizzo: 'Viale Lombardia 12, Monza', frequenza: 'Giornaliera', superficie: 800, canone: 1400 },
    ],
    'interventi-pulizia': [
      { id: 'i1', titolo: 'Pulizia ordinaria studio medico', sito: 's1', tipo: 'Ordinaria', data: at(0, '18:30'), durata: 2.5, completamento: 0, stato: 'Programmato' },
      { id: 'i2', titolo: 'Sanificazione spogliatoi', sito: 's5', tipo: 'Sanificazione', data: at(0, '06:00'), durata: 3, completamento: 60, stato: 'In corso' },
      { id: 'i3', titolo: 'Pulizia scale condominio', sito: 's2', tipo: 'Ordinaria', data: at(1, '08:00'), durata: 2, completamento: 0, stato: 'Programmato' },
      { id: 'i4', titolo: 'Lavaggio vetri e facciata uffici', sito: 's3', tipo: 'Vetri e facciate', data: at(4, '07:30'), durata: 6, completamento: 0, stato: 'Programmato' },
      { id: 'i5', titolo: 'Pulizia straordinaria post-ristrutturazione', sito: 's4', tipo: 'Fine cantiere', data: at(-3, '09:00'), durata: 5, completamento: 100, stato: 'Completato' },
      { id: 'i6', titolo: 'Pulizia capannone Tecnoprint', sito: 's3', tipo: 'Straordinaria', data: at(-1, '14:00'), durata: 4, completamento: 100, stato: 'Completato' },
    ],
    'turni-pulizie': [
      { id: 't1', operatore: 'Rosa Esposito', data: day(0), inizio: '18:00', fine: '21:00', sito: 's1', stato: 'Confermato' },
      { id: 't2', operatore: 'Ion Popescu', data: day(0), inizio: '06:00', fine: '10:00', sito: 's5', stato: 'Svolto' },
      { id: 't3', operatore: 'Maria Costa', data: day(1), inizio: '08:00', fine: '10:00', sito: 's2', stato: 'Assegnato' },
      { id: 't4', operatore: 'Ion Popescu', data: day(2), inizio: '06:00', fine: '10:00', sito: 's5', stato: 'Assegnato' },
      { id: 't5', operatore: 'Rosa Esposito', data: day(-1), inizio: '14:00', fine: '18:00', sito: 's3', stato: 'Svolto' },
      { id: 't6', operatore: 'Ahmed Khalil', data: day(-2), inizio: '14:00', fine: '18:00', sito: 's3', stato: 'Assente' },
    ],
    'materiali-pulizia': [
      { id: 'm1', articolo: 'Detergente multiuso concentrato', categoria: 'Detergenti', quantita: 12, unita: 'lt', scortaMinima: 10, costo: 6.5 },
      { id: 'm2', articolo: 'Sanificante a base alcolica', categoria: 'Sanificanti', quantita: 4, unita: 'lt', scortaMinima: 10, costo: 9.8 },
      { id: 'm3', articolo: 'Sacchi nettezza 110 lt', categoria: 'Carta e sacchi', quantita: 6, unita: 'cartoni', scortaMinima: 4, costo: 22 },
      { id: 'm4', articolo: 'Panni in microfibra', categoria: 'Attrezzature', quantita: 60, unita: 'pz', scortaMinima: 40, costo: 1.2 },
      { id: 'm5', articolo: 'Guanti in nitrile (scatola 100)', categoria: 'DPI', quantita: 3, unita: 'pz', scortaMinima: 6, costo: 8.5 },
      { id: 'm6', articolo: 'Cera autolucidante', categoria: 'Detergenti', quantita: 20, unita: 'lt', scortaMinima: 8, costo: 7.2 },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Sopralluogo per preventivo', cliente: 'c3', data: at(2, '10:00'), durata: 60, stato: 'Confermato' },
      { id: 'a2', titolo: 'Verifica qualità con referente condominio', cliente: 'c2', data: at(5, '17:00'), durata: 30, stato: 'In attesa' },
      { id: 'a3', titolo: 'Formazione sicurezza personale', data: at(-4, '09:00'), durata: 120, stato: 'Completato' },
    ],
    documenti: [
      { id: 'd1', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-pulizie', cliente: 'c3', data: day(-2), stato: 'Inviato', iva: 22, righe: [{ descrizione: 'Pulizia ordinaria uffici (mensile)', quantita: 1, prezzo: 1650 }, { descrizione: 'Lavaggio vetri trimestrale', quantita: 1, prezzo: 420 }] },
      { id: 'd2', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura', cliente: 'c1', data: day(-12), stato: 'Pagato', iva: 22, righe: [{ descrizione: 'Servizio di pulizia mensile', quantita: 1, prezzo: 780 }] },
      { id: 'd3', numero: 'CTR-2026-001', tipo: 'contratto', template: 'contratto-appalto', cliente: 'c5', data: day(-30), stato: 'Accettato', iva: 22, righe: [{ descrizione: 'Appalto pulizie annuale (canone mensile)', quantita: 12, prezzo: 1400 }] },
    ],
  }),
});
