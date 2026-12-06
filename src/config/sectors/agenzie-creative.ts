import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 🎨 Agenzie creative / Marketing — progetti, task, timesheet, fatture.
 */
export default defineSector({
  id: 'agenzie-creative',
  name: 'Agenzie creative / Marketing',
  emoji: '🎨',
  family: 'creativi-eventi',
  description: 'Agenzie di comunicazione e marketing: progetti, task, ore lavorate e fatturazione.',
  accent: '#db2777',

  entities: [
    {
      key: 'progetti',
      label: 'Progetto',
      labelPlural: 'Progetti',
      icon: 'Palette',
      titleField: 'nome',
      statusField: 'stato',
      dateField: 'consegna',
      fields: [
        { key: 'nome', label: 'Progetto', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', showInList: true },
        { key: 'servizio', label: 'Servizio', type: 'select', options: ['Branding', 'Sito web', 'Social media', 'Campagna ADV', 'Video', 'SEO', 'Content marketing'], showInList: true },
        { key: 'consegna', label: 'Consegna', type: 'date', showInList: true },
        { key: 'budget', label: 'Budget', type: 'money', showInList: true },
        { key: 'avanzamento', label: 'Avanzamento', type: 'number', unit: '%', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Brief', 'In corso', 'In revisione', 'Completato', 'In pausa'], default: 'Brief', showInList: true },
      ],
    },
    {
      key: 'task-progetto',
      label: 'Task',
      labelPlural: 'Task',
      icon: 'ListTodo',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'scadenza',
      fields: [
        { key: 'titolo', label: 'Attività', type: 'text', required: true, showInList: true },
        { key: 'progetto', label: 'Progetto', type: 'relation', relation: 'progetti', showInList: true },
        { key: 'assegnatario', label: 'Assegnato a', type: 'text', showInList: true },
        { key: 'scadenza', label: 'Scadenza', type: 'date', showInList: true },
        { key: 'priorita', label: 'Priorità', type: 'select', options: ['Bassa', 'Media', 'Alta'], default: 'Media', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Da fare', 'In corso', 'In revisione', 'Fatto'], default: 'Da fare', showInList: true },
      ],
    },
    {
      key: 'timesheet',
      label: 'Registrazione ore',
      labelPlural: 'Timesheet',
      icon: 'Timer',
      titleField: 'descrizione',
      dateField: 'data',
      fields: [
        { key: 'descrizione', label: 'Attività svolta', type: 'text', required: true, showInList: true },
        { key: 'progetto', label: 'Progetto', type: 'relation', relation: 'progetti', showInList: true },
        { key: 'risorsa', label: 'Risorsa', type: 'text', showInList: true },
        { key: 'data', label: 'Data', type: 'date', required: true, showInList: true },
        { key: 'ore', label: 'Ore', type: 'number', unit: 'h', required: true, showInList: true },
        { key: 'tariffa', label: 'Tariffa oraria', type: 'money' },
        { key: 'fatturabile', label: 'Fatturabile', type: 'boolean', default: true, showInList: true },
      ],
    },
    {
      key: 'campagne',
      label: 'Campagna',
      labelPlural: 'Campagne',
      icon: 'Megaphone',
      titleField: 'nome',
      statusField: 'stato',
      dateField: 'inizio',
      fields: [
        { key: 'nome', label: 'Campagna', type: 'text', required: true, showInList: true },
        { key: 'progetto', label: 'Progetto', type: 'relation', relation: 'progetti', showInList: true },
        { key: 'canale', label: 'Canale', type: 'select', options: ['Meta Ads', 'Google Ads', 'LinkedIn', 'Newsletter', 'TikTok', 'Stampa'], showInList: true },
        { key: 'inizio', label: 'Inizio', type: 'date', showInList: true },
        { key: 'speso', label: 'Speso', type: 'money', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Pianificata', 'Attiva', 'Conclusa'], default: 'Pianificata', showInList: true },
      ],
    },
  ],

  coreEntities: {
    clienti: {
      extraFields: [{ key: 'settore', label: 'Settore merceologico', type: 'text' }],
    },
  },

  agendaSources: [
    { entity: 'task-progetto', dateField: 'scadenza' },
    { entity: 'progetti', dateField: 'consegna' },
    { entity: 'appuntamenti', dateField: 'data' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'progetti' },
    { id: 'task-progetto' },
    { id: 'timesheet' },
    { id: 'campagne' },
    { id: 'clienti' },
    { id: 'documenti', label: 'Preventivi & Fatture' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'progetti-attivi', title: 'Progetti in corso', type: 'kpi', entity: 'progetti', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'In corso' }], icon: 'Palette' },
    { id: 'task-aperti', title: 'Task aperti', type: 'kpi', entity: 'task-progetto', metric: 'count', filters: [{ field: 'stato', op: 'neq', value: 'Fatto' }], icon: 'ListTodo' },
    { id: 'ore-mese', title: 'Ore del mese', type: 'kpi', entity: 'timesheet', metric: 'sum', field: 'ore', filters: [{ field: 'data', op: 'thisMonth' }], icon: 'Timer' },
    { id: 'budget-attivo', title: 'Budget progetti in corso', type: 'kpi', entity: 'progetti', metric: 'sum', field: 'budget', format: 'money', filters: [{ field: 'stato', op: 'eq', value: 'In corso' }], icon: 'Euro' },
    { id: 'avanzamento-progetti', title: 'Avanzamento progetti', type: 'progress', entity: 'progetti', field: 'avanzamento', filters: [{ field: 'stato', op: 'neq', value: 'Completato' }], limit: 6, span: 2 },
    { id: 'progetti-servizio', title: 'Progetti per servizio', type: 'pie', entity: 'progetti', groupBy: 'servizio', span: 2 },
    { id: 'task-stato', title: 'Task per stato', type: 'bar', entity: 'task-progetto', groupBy: 'stato', span: 2 },
    { id: 'task-scadenza', title: 'Prossime scadenze task', type: 'list', entity: 'task-progetto', filters: [{ field: 'stato', op: 'neq', value: 'Fatto' }], sortBy: 'scadenza', limit: 6, span: 2 },
  ],

  documents: [
    { id: 'preventivo-progetto', name: 'Preventivo progetto', kind: 'preventivo', prefix: 'PRV', vatRate: 22, defaultLines: [{ descrizione: 'Ideazione e direzione creativa', quantita: 1, prezzo: 1200 }, { descrizione: 'Sviluppo e produzione', quantita: 1, prezzo: 2500 }] },
    { id: 'fattura', name: 'Fattura', kind: 'fattura', prefix: 'FT', vatRate: 22 },
    { id: 'contratto-servizi', name: 'Contratto di servizi (retainer)', kind: 'contratto', prefix: 'CTR', vatRate: 22 },
    { id: 'ordine-fornitore', name: 'Ordine fornitore', kind: 'ordine', prefix: 'ORD', vatRate: 22 },
  ],

  automations: [
    { id: 'task-in-scadenza', name: 'Task in scadenza', description: 'Avvisa 2 giorni prima della scadenza di un task non completato.', enabled: true, trigger: { type: 'date.within', entity: 'task-progetto', field: 'scadenza', days: 2, filters: [{ field: 'stato', op: 'neq', value: 'Fatto' }] }, action: { type: 'notify', message: 'Task in scadenza: {{title}} ({{field:scadenza}})', level: 'warning' } },
    { id: 'consegne-progetto', name: 'Consegne progetto vicine', description: 'Avvisa 7 giorni prima della consegna di un progetto.', enabled: true, trigger: { type: 'date.within', entity: 'progetti', field: 'consegna', days: 7, filters: [{ field: 'stato', op: 'neq', value: 'Completato' }] }, action: { type: 'notify', message: 'Consegna progetto in arrivo: {{title}}', level: 'info' } },
    { id: 'preventivi-fermi', name: 'Preventivi senza risposta', description: 'Segnala preventivi inviati da più di 7 giorni.', enabled: true, trigger: { type: 'record.stale', entity: 'documenti', dateField: 'data', days: 7, filters: [{ field: 'tipo', op: 'eq', value: 'preventivo' }, { field: 'stato', op: 'eq', value: 'Inviato' }] }, action: { type: 'notify', message: 'Preventivo in attesa di risposta: {{title}}', level: 'info' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Birrificio Colle Alto', tipo: 'Azienda', email: 'marketing@colleAlto.example', telefono: '0432 555111', citta: 'Udine', piva: '09012345678', settore: 'Food & beverage' },
      { id: 'c2', nome: 'Studio Architetti Valli', tipo: 'Azienda', email: 'info@studiovalli.example', telefono: '040 5552020', citta: 'Trieste', piva: '10123456789', settore: 'Architettura' },
      { id: 'c3', nome: 'FitLab Palestre', tipo: 'Azienda', email: 'direzione@fitlab.example', telefono: '0432 555777', citta: 'Udine', piva: '11234567890', settore: 'Fitness' },
      { id: 'c4', nome: 'Silvia Marchetti', tipo: 'Privato', email: 'silvia.marchetti@example.com', telefono: '348 2211443', citta: 'Pordenone', settore: 'Libera professionista' },
      { id: 'c5', nome: 'Cantina dei Colli', tipo: 'Azienda', email: 'export@cantinadeicolli.example', telefono: '0481 555999', citta: 'Gorizia', piva: '12345678901', settore: 'Vino' },
    ],
    progetti: [
      { id: 'p1', nome: 'Rebranding Birrificio Colle Alto', cliente: 'c1', servizio: 'Branding', consegna: day(21), budget: 8500, avanzamento: 55, stato: 'In corso' },
      { id: 'p2', nome: 'Nuovo sito Studio Valli', cliente: 'c2', servizio: 'Sito web', consegna: day(35), budget: 6200, avanzamento: 30, stato: 'In corso' },
      { id: 'p3', nome: 'Social media FitLab - Q1', cliente: 'c3', servizio: 'Social media', consegna: day(60), budget: 4800, avanzamento: 10, stato: 'Brief' },
      { id: 'p4', nome: 'Campagna lancio vino rosso', cliente: 'c5', servizio: 'Campagna ADV', consegna: day(5), budget: 7000, avanzamento: 85, stato: 'In revisione' },
      { id: 'p5', nome: 'Video istituzionale', cliente: 'c1', servizio: 'Video', consegna: day(-15), budget: 3500, avanzamento: 100, stato: 'Completato' },
      { id: 'p6', nome: 'Blog e SEO Marchetti', cliente: 'c4', servizio: 'SEO', consegna: day(45), budget: 1800, avanzamento: 20, stato: 'In pausa' },
    ],
    'task-progetto': [
      { id: 't1', titolo: 'Moodboard e proposta logo', progetto: 'p1', assegnatario: 'Elena', scadenza: day(3), priorita: 'Alta', stato: 'In corso' },
      { id: 't2', titolo: 'Wireframe homepage', progetto: 'p2', assegnatario: 'Marco', scadenza: day(6), priorita: 'Media', stato: 'In corso' },
      { id: 't3', titolo: 'Piano editoriale gennaio', progetto: 'p3', assegnatario: 'Giulia', scadenza: day(12), priorita: 'Media', stato: 'Da fare' },
      { id: 't4', titolo: 'Creatività banner e copy ADV', progetto: 'p4', assegnatario: 'Elena', scadenza: day(1), priorita: 'Alta', stato: 'In revisione' },
      { id: 't5', titolo: 'Impostazione campagne Meta', progetto: 'p4', assegnatario: 'Luca', scadenza: day(2), priorita: 'Alta', stato: 'Da fare' },
      { id: 't6', titolo: 'Montaggio finale video', progetto: 'p5', assegnatario: 'Luca', scadenza: day(-16), priorita: 'Media', stato: 'Fatto' },
      { id: 't7', titolo: 'Audit SEO iniziale', progetto: 'p6', assegnatario: 'Giulia', scadenza: day(-3), priorita: 'Bassa', stato: 'Da fare' },
    ],
    timesheet: [
      { id: 'h1', descrizione: 'Ricerca e moodboard', progetto: 'p1', risorsa: 'Elena', data: day(-1), ore: 6, tariffa: 60, fatturabile: true },
      { id: 'h2', descrizione: 'Riunione kick-off sito', progetto: 'p2', risorsa: 'Marco', data: day(-2), ore: 2, tariffa: 55, fatturabile: true },
      { id: 'h3', descrizione: 'Wireframe homepage e menu', progetto: 'p2', risorsa: 'Marco', data: day(0), ore: 5.5, tariffa: 55, fatturabile: true },
      { id: 'h4', descrizione: 'Copywriting annunci', progetto: 'p4', risorsa: 'Giulia', data: day(-1), ore: 4, tariffa: 50, fatturabile: true },
      { id: 'h5', descrizione: 'Revisione creatività', progetto: 'p4', risorsa: 'Elena', data: day(0), ore: 3, tariffa: 60, fatturabile: true },
      { id: 'h6', descrizione: 'Formazione interna strumenti', risorsa: 'Luca', data: day(-3), ore: 2, fatturabile: false },
      { id: 'h7', descrizione: 'Montaggio video', progetto: 'p5', risorsa: 'Luca', data: day(-18), ore: 9, tariffa: 50, fatturabile: true },
    ],
    campagne: [
      { id: 'm1', nome: 'Lancio vino rosso - Meta', progetto: 'p4', canale: 'Meta Ads', inizio: day(6), speso: 0, stato: 'Pianificata' },
      { id: 'm2', nome: 'Lancio vino rosso - Google Search', progetto: 'p4', canale: 'Google Ads', inizio: day(6), speso: 0, stato: 'Pianificata' },
      { id: 'm3', nome: 'Newsletter Natale Colle Alto', progetto: 'p1', canale: 'Newsletter', inizio: day(-4), speso: 120, stato: 'Attiva' },
      { id: 'm4', nome: 'Promo estate FitLab', progetto: 'p3', canale: 'TikTok', inizio: day(-120), speso: 1400, stato: 'Conclusa' },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Presentazione proposta logo', cliente: 'c1', data: at(3, '11:00'), durata: 60, stato: 'Confermato' },
      { id: 'a2', titolo: 'Kick-off Social FitLab', cliente: 'c3', data: at(7, '15:00'), durata: 90, stato: 'In attesa' },
      { id: 'a3', titolo: 'Review mensile risultati', cliente: 'c5', data: at(-5, '10:00'), durata: 45, stato: 'Completato' },
    ],
    documenti: [
      { id: 'd1', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-progetto', cliente: 'c3', data: day(-9), stato: 'Inviato', iva: 22, righe: [{ descrizione: 'Gestione social media - trimestre', quantita: 3, prezzo: 1600 }] },
      { id: 'd2', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura', cliente: 'c1', data: day(-14), stato: 'Pagato', iva: 22, righe: [{ descrizione: 'Video istituzionale', quantita: 1, prezzo: 3500 }] },
      { id: 'd3', numero: 'FT-2026-002', tipo: 'fattura', template: 'fattura', cliente: 'c5', data: day(-3), stato: 'Inviato', iva: 22, righe: [{ descrizione: 'Acconto 50% campagna ADV', quantita: 1, prezzo: 3500 }] },
    ],
  }),
});
