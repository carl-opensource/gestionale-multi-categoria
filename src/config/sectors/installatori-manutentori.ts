import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 🔌 Installatori / Manutentori — impianti, interventi, contratti di assistenza e ticket.
 */
export default defineSector({
  id: 'installatori-manutentori',
  name: 'Installatori / Manutentori',
  emoji: '🔌',
  family: 'tecnici',
  description: 'Installatori e manutentori (elettrico, termoidraulico, clima, fotovoltaico): impianti, interventi, contratti di assistenza e ticket.',
  accent: '#d97706',

  entities: [
    {
      key: 'impianti',
      label: 'Impianto',
      labelPlural: 'Impianti',
      icon: 'Plug',
      titleField: 'nome',
      statusField: 'stato',
      dateField: 'prossimaManutenzione',
      fields: [
        { key: 'nome', label: 'Impianto', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', showInList: true },
        { key: 'tipo', label: 'Tipo', type: 'select', options: ['Elettrico', 'Caldaia / Termico', 'Climatizzazione', 'Fotovoltaico', 'Antifurto / TVCC'], showInList: true },
        { key: 'ubicazione', label: 'Ubicazione', type: 'text' },
        { key: 'installazione', label: 'Data installazione', type: 'date' },
        { key: 'prossimaManutenzione', label: 'Prossima manutenzione', type: 'date', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Attivo', 'In garanzia', 'Da revisionare', 'Dismesso'], default: 'Attivo', showInList: true },
      ],
    },
    {
      key: 'interventi-tecnici',
      label: 'Intervento',
      labelPlural: 'Interventi',
      icon: 'Wrench',
      titleField: 'codice',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'codice', label: 'Intervento', type: 'text', required: true, showInList: true },
        { key: 'impianto', label: 'Impianto', type: 'relation', relation: 'impianti', showInList: true },
        { key: 'tipo', label: 'Tipo', type: 'select', options: ['Installazione', 'Manutenzione ordinaria', 'Riparazione', 'Collaudo / Verifica'], showInList: true },
        { key: 'data', label: 'Data e ora', type: 'datetime', required: true, showInList: true },
        { key: 'tecnico', label: 'Tecnico', type: 'text' },
        { key: 'importo', label: 'Importo', type: 'money', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Programmato', 'In corso', 'Completato', 'Rinviato'], default: 'Programmato', showInList: true },
      ],
    },
    {
      key: 'contratti-assistenza',
      label: 'Contratto di assistenza',
      labelPlural: 'Contratti di assistenza',
      icon: 'FileSignature',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'scadenza',
      fields: [
        { key: 'titolo', label: 'Contratto', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', showInList: true },
        { key: 'impianto', label: 'Impianto coperto', type: 'relation', relation: 'impianti' },
        { key: 'inizio', label: 'Inizio', type: 'date' },
        { key: 'scadenza', label: 'Scadenza', type: 'date', required: true, showInList: true },
        { key: 'canone', label: 'Canone annuo', type: 'money', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Attivo', 'In scadenza', 'Scaduto', 'Disdetto'], default: 'Attivo', showInList: true },
      ],
    },
    {
      key: 'ticket-assistenza',
      label: 'Ticket',
      labelPlural: 'Assistenza',
      icon: 'Bell',
      titleField: 'oggetto',
      statusField: 'stato',
      dateField: 'aperto',
      fields: [
        { key: 'oggetto', label: 'Oggetto', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', showInList: true },
        { key: 'aperto', label: 'Aperto il', type: 'date', required: true, showInList: true },
        { key: 'priorita', label: 'Priorità', type: 'select', options: ['Bassa', 'Media', 'Alta', 'Urgente'], default: 'Media', showInList: true },
        { key: 'descrizione', label: 'Descrizione', type: 'textarea' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Aperto', 'In carico', 'Risolto'], default: 'Aperto', showInList: true },
      ],
    },
  ],

  agendaSources: [
    { entity: 'interventi-tecnici', dateField: 'data' },
    { entity: 'impianti', dateField: 'prossimaManutenzione' },
    { entity: 'appuntamenti', dateField: 'data' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'interventi-tecnici' },
    { id: 'impianti' },
    { id: 'contratti-assistenza' },
    { id: 'ticket-assistenza' },
    { id: 'clienti' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'interventi-oggi', title: 'Interventi di oggi', type: 'kpi', entity: 'interventi-tecnici', metric: 'count', filters: [{ field: 'data', op: 'today' }], icon: 'Wrench' },
    { id: 'ticket-aperti', title: 'Ticket aperti', type: 'kpi', entity: 'ticket-assistenza', metric: 'count', filters: [{ field: 'stato', op: 'neq', value: 'Risolto' }], icon: 'Bell' },
    { id: 'manutenzioni-30', title: 'Manutenzioni entro 30 gg', type: 'kpi', entity: 'impianti', metric: 'count', filters: [{ field: 'prossimaManutenzione', op: 'within', value: 30 }], icon: 'CalendarCheck' },
    { id: 'canoni-attivi', title: 'Canoni contratti attivi', type: 'kpi', entity: 'contratti-assistenza', metric: 'sum', field: 'canone', format: 'money', filters: [{ field: 'stato', op: 'eq', value: 'Attivo' }], icon: 'Euro' },
    { id: 'prossimi-interventi', title: 'Prossimi interventi', type: 'list', entity: 'interventi-tecnici', filters: [{ field: 'data', op: 'future' }], sortBy: 'data', limit: 6, span: 2 },
    { id: 'impianti-tipo', title: 'Impianti per tipo', type: 'pie', entity: 'impianti', groupBy: 'tipo', span: 2 },
    { id: 'ticket-priorita', title: 'Ticket per priorità', type: 'bar', entity: 'ticket-assistenza', groupBy: 'priorita', span: 2 },
    { id: 'contratti-scadenza', title: 'Contratti in scadenza', type: 'list', entity: 'contratti-assistenza', filters: [{ field: 'scadenza', op: 'future' }], sortBy: 'scadenza', limit: 5, span: 2 },
  ],

  documents: [
    { id: 'preventivo-impianto', name: 'Preventivo installazione impianto', kind: 'preventivo', prefix: 'PRV', vatRate: 10, defaultLines: [{ descrizione: 'Installazione impianto (manodopera)', quantita: 8, prezzo: 45 }, { descrizione: 'Materiali e minuteria', quantita: 1, prezzo: 320 }] },
    { id: 'rapporto-intervento', name: 'Rapporto di intervento', kind: 'scheda', prefix: 'RAP', vatRate: 22 },
    { id: 'contratto-manutenzione', name: 'Contratto di manutenzione', kind: 'contratto', prefix: 'CTR', vatRate: 22 },
    { id: 'fattura', name: 'Fattura', kind: 'fattura', prefix: 'FT', vatRate: 22 },
  ],

  automations: [
    { id: 'manutenzione-impianti', name: 'Manutenzione in arrivo', description: 'Avvisa 15 giorni prima della prossima manutenzione di un impianto.', enabled: true, trigger: { type: 'date.within', entity: 'impianti', field: 'prossimaManutenzione', days: 15 }, action: { type: 'notify', message: 'Manutenzione da programmare: {{title}}', level: 'warning' } },
    { id: 'contratti-in-scadenza', name: 'Contratti in scadenza', description: 'Avvisa 45 giorni prima della scadenza di un contratto di assistenza.', enabled: true, trigger: { type: 'date.within', entity: 'contratti-assistenza', field: 'scadenza', days: 45 }, action: { type: 'notify', message: 'Contratto in scadenza: {{title}}', level: 'warning' } },
    { id: 'ticket-urgenti', name: 'Ticket urgente', description: 'Notifica quando viene aperto un ticket Urgente.', enabled: true, trigger: { type: 'field.equals', entity: 'ticket-assistenza', field: 'priorita', value: 'Urgente' }, action: { type: 'notify', message: 'Ticket urgente: {{title}}', level: 'warning' } },
    { id: 'nuovo-intervento', name: 'Nuovo intervento', description: 'Notifica alla creazione di un intervento.', enabled: false, trigger: { type: 'record.created', entity: 'interventi-tecnici' }, action: { type: 'notify', message: 'Nuovo intervento: {{title}}', level: 'info' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Hotel Belvedere', tipo: 'Azienda', email: 'tecnico@hotelbelvedere.example', telefono: '0536 224466', citta: 'Sassuolo', piva: '04567890123' },
      { id: 'c2', nome: 'Condominio Les Fleurs', tipo: 'Azienda', email: 'amministratore@lesfleurs.example', telefono: '0536 335577', citta: 'Modena', piva: '04567890134' },
      { id: 'c3', nome: 'Stefano Barbieri', tipo: 'Privato', email: 'stefano.barbieri@example.com', telefono: '338 7766554', citta: 'Modena' },
      { id: 'c4', nome: 'Officine Meccaniche Righi', tipo: 'Azienda', email: 'manutenzione@righi.example', telefono: '059 447788', citta: 'Carpi', piva: '04567890145' },
      { id: 'c5', nome: 'Sara Monti', tipo: 'Privato', email: 'sara.monti@example.com', telefono: '349 1122334', citta: 'Formigine' },
    ],
    impianti: [
      { id: 'im1', nome: 'Caldaia centralizzata Belvedere', cliente: 'c1', tipo: 'Caldaia / Termico', ubicazione: 'Locale tecnico interrato', installazione: day(-1100), prossimaManutenzione: day(9), stato: 'Attivo' },
      { id: 'im2', nome: 'Climatizzazione camere piano 2', cliente: 'c1', tipo: 'Climatizzazione', ubicazione: 'Piano 2', installazione: day(-400), prossimaManutenzione: day(80), stato: 'In garanzia' },
      { id: 'im3', nome: 'Impianto fotovoltaico 6 kWp', cliente: 'c3', tipo: 'Fotovoltaico', ubicazione: 'Tetto abitazione', installazione: day(-700), prossimaManutenzione: day(25), stato: 'Attivo' },
      { id: 'im4', nome: 'Quadro elettrico officina', cliente: 'c4', tipo: 'Elettrico', ubicazione: 'Capannone A', installazione: day(-2000), prossimaManutenzione: day(-10), stato: 'Da revisionare' },
      { id: 'im5', nome: 'Videosorveglianza condominio', cliente: 'c2', tipo: 'Antifurto / TVCC', ubicazione: 'Parti comuni', installazione: day(-250), prossimaManutenzione: day(120), stato: 'Attivo' },
      { id: 'im6', nome: 'Caldaia a condensazione', cliente: 'c5', tipo: 'Caldaia / Termico', ubicazione: 'Cucina', installazione: day(-300), prossimaManutenzione: day(60), stato: 'In garanzia' },
    ],
    'interventi-tecnici': [
      { id: 'it1', codice: 'INT-2026-118', impianto: 'im1', tipo: 'Manutenzione ordinaria', data: at(2, '08:30'), tecnico: 'Mauro', importo: 280, stato: 'Programmato' },
      { id: 'it2', codice: 'INT-2026-119', impianto: 'im4', tipo: 'Riparazione', data: at(0, '14:00'), tecnico: 'Giacomo', importo: 450, stato: 'In corso' },
      { id: 'it3', codice: 'INT-2026-115', impianto: 'im3', tipo: 'Collaudo / Verifica', data: at(-3, '10:00'), tecnico: 'Mauro', importo: 180, stato: 'Completato' },
      { id: 'it4', codice: 'INT-2026-120', impianto: 'im2', tipo: 'Installazione', data: at(5, '09:00'), tecnico: 'Giacomo', importo: 3200, stato: 'Programmato' },
      { id: 'it5', codice: 'INT-2026-112', impianto: 'im6', tipo: 'Manutenzione ordinaria', data: at(-8, '16:00'), tecnico: 'Mauro', importo: 120, stato: 'Completato' },
      { id: 'it6', codice: 'INT-2026-121', impianto: 'im5', tipo: 'Riparazione', data: at(1, '11:00'), tecnico: 'Giacomo', importo: 210, stato: 'Rinviato' },
    ],
    'contratti-assistenza': [
      { id: 'ct1', titolo: 'Assistenza annuale caldaia Belvedere', cliente: 'c1', impianto: 'im1', inizio: day(-320), scadenza: day(40), canone: 1800, stato: 'In scadenza' },
      { id: 'ct2', titolo: 'Contratto full-service TVCC', cliente: 'c2', impianto: 'im5', inizio: day(-100), scadenza: day(265), canone: 960, stato: 'Attivo' },
      { id: 'ct3', titolo: 'Manutenzione fotovoltaico', cliente: 'c3', impianto: 'im3', inizio: day(-200), scadenza: day(165), canone: 240, stato: 'Attivo' },
      { id: 'ct4', titolo: 'Verifiche periodiche impianto elettrico', cliente: 'c4', impianto: 'im4', inizio: day(-400), scadenza: day(-35), canone: 1500, stato: 'Scaduto' },
    ],
    'ticket-assistenza': [
      { id: 'tk1', oggetto: 'Caldaia in blocco, nessuna acqua calda', cliente: 'c5', aperto: day(0), priorita: 'Urgente', descrizione: 'Errore E03 sul display.', stato: 'In carico' },
      { id: 'tk2', oggetto: 'Telecamera ingresso non registra', cliente: 'c2', aperto: day(-1), priorita: 'Alta', stato: 'Aperto' },
      { id: 'tk3', oggetto: 'Richiesta preventivo climatizzatore', cliente: 'c3', aperto: day(-4), priorita: 'Bassa', stato: 'Aperto' },
      { id: 'tk4', oggetto: 'Salvavita scatta di frequente', cliente: 'c4', aperto: day(-6), priorita: 'Alta', stato: 'In carico' },
      { id: 'tk5', oggetto: 'Sostituzione termostato camera 12', cliente: 'c1', aperto: day(-10), priorita: 'Media', stato: 'Risolto' },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Sopralluogo per nuovo impianto', cliente: 'c3', data: at(3, '15:00'), durata: 60, stato: 'Confermato' },
      { id: 'a2', titolo: 'Incontro rinnovo contratto', cliente: 'c1', data: at(6, '10:30'), durata: 45, stato: 'In attesa' },
      { id: 'a3', titolo: 'Collaudo impianto con cliente', cliente: 'c4', data: at(-5, '09:00'), durata: 90, stato: 'Completato' },
    ],
    documenti: [
      { id: 'd1', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-impianto', cliente: 'c3', data: day(-4), stato: 'Inviato', iva: 10, righe: [{ descrizione: 'Climatizzatore dual split (fornitura e posa)', quantita: 1, prezzo: 2400 }, { descrizione: 'Predisposizione linee e scarico condensa', quantita: 1, prezzo: 380 }] },
      { id: 'd2', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura', cliente: 'c4', data: day(-9), stato: 'Pagato', iva: 22, righe: [{ descrizione: 'Verifica impianto di terra e rilascio dichiarazione', quantita: 1, prezzo: 520 }] },
      { id: 'd3', numero: 'CTR-2026-001', tipo: 'contratto', template: 'contratto-manutenzione', cliente: 'c1', data: day(-320), stato: 'Accettato', iva: 22, righe: [{ descrizione: 'Assistenza annuale caldaia centralizzata', quantita: 1, prezzo: 1800 }] },
    ],
  }),
});
