import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 💻 Software house e consulenza IT — progetti, ticket di assistenza, ore lavorate e canoni ricorrenti.
 */
export default defineSector({
  id: 'consulenza-it',
  name: 'Software house e consulenza IT',
  emoji: '💻',
  family: 'professioni',
  description: 'Per chi sviluppa software o fa assistenza informatica: progetti, richieste di supporto, ore lavorate e canoni dei clienti in un unico posto.',
  accent: '#155e75',

  entities: [
    {
      key: 'progetti-software',
      label: 'Progetto',
      labelPlural: 'Progetti',
      icon: 'Code',
      titleField: 'nome',
      statusField: 'stato',
      dateField: 'scadenza',
      fields: [
        { key: 'nome', label: 'Progetto', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'tipo', label: 'Tipo', type: 'select', options: ['Sito web', 'App mobile', 'Gestionale su misura', 'E-commerce', 'Integrazione'], showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Analisi', 'In sviluppo', 'Test', 'Consegnato', 'Sospeso'], default: 'Analisi', showInList: true },
        { key: 'budget', label: 'Budget', type: 'money', showInList: true },
        { key: 'avanzamento', label: 'Avanzamento', type: 'number', unit: '%', default: 0 },
        { key: 'scadenza', label: 'Consegna prevista', type: 'date', showInList: true },
        { key: 'responsabile', label: 'Responsabile', type: 'text' },
        { key: 'note', label: 'Note', type: 'textarea' },
      ],
    },
    {
      key: 'ticket-supporto',
      label: 'Ticket',
      labelPlural: 'Ticket di supporto',
      icon: 'Monitor',
      titleField: 'oggetto',
      statusField: 'stato',
      dateField: 'apertura',
      fields: [
        { key: 'oggetto', label: 'Oggetto', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'progetto', label: 'Progetto', type: 'relation', relation: 'progetti-software' },
        { key: 'priorita', label: 'Priorità', type: 'select', options: ['Bassa', 'Media', 'Alta', 'Urgente'], default: 'Media', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Aperto', 'In lavorazione', 'In attesa cliente', 'Risolto'], default: 'Aperto', showInList: true },
        { key: 'apertura', label: 'Aperto il', type: 'datetime', required: true, showInList: true },
        { key: 'ore', label: 'Ore impiegate', type: 'number', unit: 'h' },
        { key: 'descrizione', label: 'Descrizione del problema', type: 'textarea' },
      ],
    },
    {
      key: 'ore-lavorate',
      label: 'Registrazione ore',
      labelPlural: 'Ore lavorate',
      icon: 'Timer',
      titleField: 'attivita',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'attivita', label: 'Attività', type: 'text', required: true, showInList: true },
        { key: 'progetto', label: 'Progetto', type: 'relation', relation: 'progetti-software', showInList: true },
        { key: 'data', label: 'Data', type: 'date', required: true, showInList: true },
        { key: 'ore', label: 'Ore', type: 'number', unit: 'h', required: true, showInList: true },
        { key: 'consulente', label: 'Consulente', type: 'text', showInList: true },
        { key: 'tariffa', label: 'Tariffa oraria', type: 'money', default: 50 },
        { key: 'stato', label: 'Fatturazione', type: 'select', options: ['Da fatturare', 'Fatturate', 'Non fatturabili'], default: 'Da fatturare', showInList: true },
      ],
    },
    {
      key: 'canoni-servizi-it',
      label: 'Canone',
      labelPlural: 'Canoni e abbonamenti',
      icon: 'Server',
      titleField: 'servizio',
      statusField: 'stato',
      dateField: 'rinnovo',
      fields: [
        { key: 'servizio', label: 'Servizio', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'tipo', label: 'Tipo', type: 'select', options: ['Hosting', 'Manutenzione software', 'Assistenza sistemistica', 'Licenze', 'Backup cloud'], showInList: true },
        { key: 'canone', label: 'Canone', type: 'money', required: true, showInList: true },
        { key: 'periodicita', label: 'Periodicità', type: 'select', options: ['Mensile', 'Trimestrale', 'Annuale'], default: 'Annuale', showInList: true },
        { key: 'rinnovo', label: 'Prossimo rinnovo', type: 'date', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Attivo', 'In scadenza', 'Disdetto'], default: 'Attivo', showInList: true },
      ],
    },
  ],

  coreEntities: {
    appuntamenti: {
      extraFields: [
        { key: 'modalita', label: 'Modalità', type: 'select', options: ['In sede', 'Dal cliente', 'Videochiamata'], default: 'Videochiamata', showInList: true },
        { key: 'progetto', label: 'Progetto', type: 'relation', relation: 'progetti-software' },
      ],
    },
  },

  agendaSources: [
    { entity: 'appuntamenti', dateField: 'data' },
    { entity: 'progetti-software', dateField: 'scadenza' },
    { entity: 'canoni-servizi-it', dateField: 'rinnovo' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'progetti-software' },
    { id: 'ticket-supporto', label: 'Assistenza' },
    { id: 'ore-lavorate' },
    { id: 'canoni-servizi-it' },
    { id: 'clienti' },
    { id: 'appuntamenti', label: 'Riunioni' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'ticket-aperti', title: 'Ticket da chiudere', type: 'kpi', entity: 'ticket-supporto', metric: 'count', filters: [{ field: 'stato', op: 'neq', value: 'Risolto' }], icon: 'Monitor' },
    { id: 'ore-mese', title: 'Ore lavorate nel mese', type: 'kpi', entity: 'ore-lavorate', metric: 'sum', field: 'ore', filters: [{ field: 'data', op: 'thisMonth' }], icon: 'Timer' },
    { id: 'progetti-sviluppo', title: 'Progetti in sviluppo', type: 'kpi', entity: 'progetti-software', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'In sviluppo' }], icon: 'Code' },
    { id: 'canoni-attivi', title: 'Valore canoni attivi', type: 'kpi', entity: 'canoni-servizi-it', metric: 'sum', field: 'canone', format: 'money', filters: [{ field: 'stato', op: 'eq', value: 'Attivo' }], icon: 'Euro' },
    { id: 'prossime-consegne', title: 'Prossime consegne', type: 'list', entity: 'progetti-software', filters: [{ field: 'scadenza', op: 'future' }], sortBy: 'scadenza', limit: 6, span: 2 },
    { id: 'avanzamento-progetti', title: 'Avanzamento progetti', type: 'progress', entity: 'progetti-software', field: 'avanzamento', filters: [{ field: 'stato', op: 'neq', value: 'Consegnato' }], limit: 5, span: 2 },
    { id: 'ticket-priorita', title: 'Ticket per priorità', type: 'pie', entity: 'ticket-supporto', groupBy: 'priorita', span: 2 },
    { id: 'ultime-ore', title: 'Ultime ore registrate', type: 'list', entity: 'ore-lavorate', sortBy: '-data', limit: 6, span: 2 },
  ],

  documents: [
    { id: 'preventivo-sviluppo', name: 'Preventivo sviluppo software', kind: 'preventivo', prefix: 'PRV', vatRate: 22, defaultNotes: 'Offerta valida 30 giorni. Pagamento: 40% all\'ordine, saldo alla consegna.', defaultLines: [{ descrizione: 'Analisi dei requisiti', quantita: 8, prezzo: 60 }, { descrizione: 'Sviluppo e test', quantita: 40, prezzo: 55 }] },
    { id: 'fattura', name: 'Fattura', kind: 'fattura', prefix: 'FT', vatRate: 22 },
    { id: 'contratto-assistenza-it', name: 'Contratto di assistenza', kind: 'contratto', prefix: 'CTR', vatRate: 22, defaultNotes: 'Rinnovo tacito annuale salvo disdetta 60 giorni prima della scadenza.', defaultLines: [{ descrizione: 'Pacchetto assistenza 20 ore/anno', quantita: 1, prezzo: 900 }, { descrizione: 'Hosting e backup giornaliero', quantita: 1, prezzo: 240 }] },
  ],

  automations: [
    { id: 'ticket-urgente', name: 'Ticket urgente', description: 'Avvisa subito quando un ticket viene segnato come urgente.', enabled: true, trigger: { type: 'field.equals', entity: 'ticket-supporto', field: 'priorita', value: 'Urgente' }, action: { type: 'notify', message: 'Ticket urgente: {{title}}', level: 'warning' } },
    { id: 'rinnovo-canoni', name: 'Canoni in rinnovo', description: 'Promemoria per i canoni che si rinnovano nei prossimi 30 giorni.', enabled: true, trigger: { type: 'date.within', entity: 'canoni-servizi-it', field: 'rinnovo', days: 30, filters: [{ field: 'stato', op: 'neq', value: 'Disdetto' }] }, action: { type: 'notify', message: 'Canone da rinnovare: {{title}}', level: 'info' } },
    { id: 'nuovo-progetto', name: 'Nuovo progetto', description: 'Notifica quando viene aperto un nuovo progetto.', enabled: false, trigger: { type: 'record.created', entity: 'progetti-software' }, action: { type: 'notify', message: 'Nuovo progetto: {{title}}', level: 'success' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Studio Dentistico Bellini', tipo: 'Azienda', email: 'segreteria@studiobellini.example.com', telefono: '051 6234455', citta: 'Bologna', piva: '03456789012' },
      { id: 'c2', nome: 'Ferramenta Colombo Srl', tipo: 'Azienda', email: 'amministrazione@ferramentacolombo.example.com', telefono: '02 48823311', citta: 'Milano', piva: '07812345670' },
      { id: 'c3', nome: 'Agriturismo Le Querce', tipo: 'Azienda', email: 'info@lequerce.example.com', telefono: '0577 845210', citta: 'Siena', piva: '01234560528' },
      { id: 'c4', nome: 'Marco Fontana', tipo: 'Privato', email: 'marco.fontana@example.com', telefono: '340 1239876', citta: 'Modena' },
      { id: 'c5', nome: 'Trasporti Bassi Snc', tipo: 'Azienda', email: 'ufficio@trasportibassi.example.com', telefono: '0522 931177', citta: 'Reggio Emilia', piva: '02987654321' },
    ],
    'progetti-software': [
      { id: 'p1', nome: 'Prenotazioni online studio', cliente: 'c1', tipo: 'Sito web', stato: 'In sviluppo', budget: 4800, avanzamento: 65, scadenza: day(18), responsabile: 'Luca Ferri' },
      { id: 'p2', nome: 'E-commerce ferramenta', cliente: 'c2', tipo: 'E-commerce', stato: 'Test', budget: 12500, avanzamento: 85, scadenza: day(9), responsabile: 'Anna Rinaldi' },
      { id: 'p3', nome: 'Gestionale magazzino', cliente: 'c5', tipo: 'Gestionale su misura', stato: 'In sviluppo', budget: 18000, avanzamento: 40, scadenza: day(45), responsabile: 'Luca Ferri' },
      { id: 'p4', nome: 'Sito agriturismo multilingua', cliente: 'c3', tipo: 'Sito web', stato: 'Consegnato', budget: 3200, avanzamento: 100, scadenza: day(-20), responsabile: 'Anna Rinaldi' },
      { id: 'p5', nome: 'App tracciamento consegne', cliente: 'c5', tipo: 'App mobile', stato: 'Analisi', budget: 9500, avanzamento: 10, scadenza: day(90), responsabile: 'Paolo Greco' },
      { id: 'p6', nome: 'Collegamento fatturazione elettronica', cliente: 'c2', tipo: 'Integrazione', stato: 'Sospeso', budget: 2400, avanzamento: 25, scadenza: day(30), responsabile: 'Paolo Greco', note: 'In attesa delle credenziali del cliente.' },
    ],
    'ticket-supporto': [
      { id: 't1', oggetto: 'Email di conferma prenotazione non arriva', cliente: 'c1', progetto: 'p1', priorita: 'Alta', stato: 'In lavorazione', apertura: at(0, '08:40'), ore: 1.5 },
      { id: 't2', oggetto: 'Stampante di rete non risponde', cliente: 'c5', priorita: 'Media', stato: 'Aperto', apertura: at(0, '10:15') },
      { id: 't3', oggetto: 'Errore pagamento con carta nel carrello', cliente: 'c2', progetto: 'p2', priorita: 'Urgente', stato: 'In lavorazione', apertura: at(-1, '16:20'), ore: 3 },
      { id: 't4', oggetto: 'Aggiornare foto camere sul sito', cliente: 'c3', progetto: 'p4', priorita: 'Bassa', stato: 'In attesa cliente', apertura: at(-3, '11:00'), ore: 0.5 },
      { id: 't5', oggetto: 'PC lento dopo aggiornamento', cliente: 'c4', priorita: 'Media', stato: 'Risolto', apertura: at(-5, '09:30'), ore: 2 },
      { id: 't6', oggetto: 'Backup notturno fallito', cliente: 'c5', priorita: 'Alta', stato: 'Risolto', apertura: at(-7, '07:50'), ore: 1 },
    ],
    'ore-lavorate': [
      { id: 'o1', attivita: 'Sviluppo modulo calendario', progetto: 'p1', data: day(0), ore: 6, consulente: 'Luca Ferri', tariffa: 55, stato: 'Da fatturare' },
      { id: 'o2', attivita: 'Test pagamenti e correzioni', progetto: 'p2', data: day(0), ore: 4, consulente: 'Anna Rinaldi', tariffa: 55, stato: 'Da fatturare' },
      { id: 'o3', attivita: 'Analisi flussi di magazzino', progetto: 'p3', data: day(-1), ore: 7, consulente: 'Luca Ferri', tariffa: 60, stato: 'Da fatturare' },
      { id: 'o4', attivita: 'Riunione requisiti app', progetto: 'p5', data: day(-2), ore: 2, consulente: 'Paolo Greco', tariffa: 60, stato: 'Non fatturabili' },
      { id: 'o5', attivita: 'Caricamento catalogo prodotti', progetto: 'p2', data: day(-3), ore: 5, consulente: 'Anna Rinaldi', tariffa: 45, stato: 'Fatturate' },
      { id: 'o6', attivita: 'Traduzioni e pubblicazione', progetto: 'p4', data: day(-21), ore: 3, consulente: 'Anna Rinaldi', tariffa: 45, stato: 'Fatturate' },
    ],
    'canoni-servizi-it': [
      { id: 'k1', servizio: 'Hosting sito e posta', cliente: 'c3', tipo: 'Hosting', canone: 240, periodicita: 'Annuale', rinnovo: day(25), stato: 'Attivo' },
      { id: 'k2', servizio: 'Manutenzione e-commerce', cliente: 'c2', tipo: 'Manutenzione software', canone: 150, periodicita: 'Mensile', rinnovo: day(12), stato: 'Attivo' },
      { id: 'k3', servizio: 'Assistenza server e postazioni', cliente: 'c5', tipo: 'Assistenza sistemistica', canone: 1800, periodicita: 'Annuale', rinnovo: day(140), stato: 'Attivo' },
      { id: 'k4', servizio: 'Backup cloud cartelle cliniche', cliente: 'c1', tipo: 'Backup cloud', canone: 90, periodicita: 'Trimestrale', rinnovo: day(6), stato: 'In scadenza' },
      { id: 'k5', servizio: 'Licenze Office 365', cliente: 'c4', tipo: 'Licenze', canone: 120, periodicita: 'Annuale', rinnovo: day(-10), stato: 'Disdetto' },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Stand-up progetto magazzino', cliente: 'c5', progetto: 'p3', modalita: 'Videochiamata', data: at(0, '09:00'), durata: 30, operatore: 'Luca Ferri', stato: 'Completato' },
      { id: 'a2', titolo: 'Demo e-commerce al cliente', cliente: 'c2', progetto: 'p2', modalita: 'Dal cliente', data: at(0, '11:30'), durata: 90, operatore: 'Anna Rinaldi', stato: 'Confermato' },
      { id: 'a3', titolo: 'Intervento stampante di rete', cliente: 'c5', modalita: 'Dal cliente', data: at(0, '15:00'), durata: 60, operatore: 'Paolo Greco', stato: 'Confermato' },
      { id: 'a4', titolo: 'Raccolta requisiti app consegne', cliente: 'c5', progetto: 'p5', modalita: 'In sede', data: at(1, '10:00'), durata: 120, operatore: 'Paolo Greco', stato: 'Confermato' },
      { id: 'a5', titolo: 'Formazione segreteria prenotazioni', cliente: 'c1', progetto: 'p1', modalita: 'Dal cliente', data: at(3, '14:30'), durata: 90, operatore: 'Luca Ferri', stato: 'In attesa' },
      { id: 'a6', titolo: 'Revisione contratto assistenza', cliente: 'c3', modalita: 'Videochiamata', data: at(5, '17:00'), durata: 45, operatore: 'Anna Rinaldi', stato: 'Confermato' },
      { id: 'a7', titolo: 'Consulenza nuovo PC', cliente: 'c4', modalita: 'In sede', data: at(-2, '18:00'), durata: 30, operatore: 'Paolo Greco', stato: 'Completato' },
    ],
    documenti: [
      { id: 'd1', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-sviluppo', cliente: 'c5', data: day(-4), stato: 'Inviato', iva: 22, righe: [{ descrizione: 'Analisi dei requisiti app', quantita: 16, prezzo: 60 }, { descrizione: 'Sviluppo app Android e iOS', quantita: 120, prezzo: 55 }] },
      { id: 'd2', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura', cliente: 'c3', data: day(-20), stato: 'Pagato', iva: 22, righe: [{ descrizione: 'Realizzazione sito multilingua', quantita: 1, prezzo: 3200 }] },
      { id: 'd3', numero: 'CTR-2026-001', tipo: 'contratto', template: 'contratto-assistenza-it', cliente: 'c5', data: day(-30), stato: 'Accettato', iva: 22, righe: [{ descrizione: 'Assistenza server e postazioni (annuale)', quantita: 1, prezzo: 1800 }] },
    ],
  }),
});
