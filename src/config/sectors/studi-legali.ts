import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * ⚖️ Studi legali — fascicoli, udienze, scadenze processuali, parcelle.
 */
export default defineSector({
  id: 'studi-legali',
  name: 'Studi legali',
  emoji: '⚖️',
  family: 'professioni',
  description: 'Avvocati e studi legali: fascicoli, udienze, scadenze processuali e parcelle.',
  accent: '#1e3a5f',

  entities: [
    {
      key: 'fascicoli',
      label: 'Fascicolo',
      labelPlural: 'Fascicoli',
      icon: 'FolderOpen',
      titleField: 'numero',
      statusField: 'stato',
      dateField: 'apertura',
      fields: [
        { key: 'numero', label: 'N. fascicolo', type: 'text', required: true, showInList: true },
        { key: 'oggetto', label: 'Oggetto', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', showInList: true },
        { key: 'materia', label: 'Materia', type: 'select', options: ['Civile', 'Penale', 'Lavoro', 'Famiglia', 'Societario', 'Amministrativo'], showInList: true },
        { key: 'controparte', label: 'Controparte', type: 'text' },
        { key: 'apertura', label: 'Data apertura', type: 'date', showInList: true },
        { key: 'valoreCausa', label: 'Valore causa', type: 'money' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Aperto', 'In istruttoria', 'In attesa di sentenza', 'Chiuso'], default: 'Aperto', showInList: true },
      ],
    },
    {
      key: 'udienze',
      label: 'Udienza',
      labelPlural: 'Udienze',
      icon: 'Gavel',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'titolo', label: 'Udienza', type: 'text', required: true, showInList: true },
        { key: 'fascicolo', label: 'Fascicolo', type: 'relation', relation: 'fascicoli', showInList: true },
        { key: 'data', label: 'Data e ora', type: 'datetime', required: true, showInList: true },
        { key: 'tribunale', label: 'Tribunale', type: 'text', showInList: true },
        { key: 'giudice', label: 'Giudice', type: 'text' },
        { key: 'tipo', label: 'Tipo', type: 'select', options: ['Prima udienza', 'Istruttoria', 'Discussione', 'Precisazione conclusioni', 'Mediazione'] },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Fissata', 'Rinviata', 'Tenuta'], default: 'Fissata', showInList: true },
        { key: 'note', label: 'Note', type: 'textarea' },
      ],
    },
    {
      key: 'scadenze-legali',
      label: 'Scadenza',
      labelPlural: 'Scadenze',
      icon: 'Clock',
      titleField: 'descrizione',
      statusField: 'stato',
      dateField: 'termine',
      fields: [
        { key: 'descrizione', label: 'Adempimento', type: 'text', required: true, showInList: true },
        { key: 'fascicolo', label: 'Fascicolo', type: 'relation', relation: 'fascicoli', showInList: true },
        { key: 'termine', label: 'Termine', type: 'date', required: true, showInList: true },
        { key: 'priorita', label: 'Priorità', type: 'select', options: ['Normale', 'Alta', 'Perentorio'], default: 'Normale', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Da fare', 'Completata'], default: 'Da fare', showInList: true },
      ],
    },
    {
      key: 'parcelle',
      label: 'Parcella',
      labelPlural: 'Parcelle',
      icon: 'HandCoins',
      titleField: 'descrizione',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'descrizione', label: 'Prestazione', type: 'text', required: true, showInList: true },
        { key: 'fascicolo', label: 'Fascicolo', type: 'relation', relation: 'fascicoli', showInList: true },
        { key: 'data', label: 'Data', type: 'date', showInList: true },
        { key: 'importo', label: 'Importo', type: 'money', required: true, showInList: true },
        { key: 'ore', label: 'Ore prestate', type: 'number', unit: 'h' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Da emettere', 'Emessa', 'Pagata'], default: 'Da emettere', showInList: true },
      ],
    },
  ],

  coreEntities: {
    clienti: {
      extraFields: [{ key: 'codiceFiscale', label: 'Codice fiscale', type: 'text' }],
    },
  },

  agendaSources: [
    { entity: 'udienze', dateField: 'data' },
    { entity: 'scadenze-legali', dateField: 'termine' },
    { entity: 'appuntamenti', dateField: 'data' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'fascicoli' },
    { id: 'udienze' },
    { id: 'scadenze-legali' },
    { id: 'parcelle' },
    { id: 'clienti' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'fascicoli-aperti', title: 'Fascicoli aperti', type: 'kpi', entity: 'fascicoli', metric: 'count', filters: [{ field: 'stato', op: 'neq', value: 'Chiuso' }], icon: 'FolderOpen' },
    { id: 'udienze-30', title: 'Udienze nei prossimi 30 gg', type: 'kpi', entity: 'udienze', metric: 'count', filters: [{ field: 'data', op: 'within', value: 30 }], icon: 'Gavel' },
    { id: 'scadenze-aperte', title: 'Scadenze da fare', type: 'kpi', entity: 'scadenze-legali', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'Da fare' }], icon: 'Clock' },
    { id: 'parcelle-emesse', title: 'Parcelle emesse', type: 'kpi', entity: 'parcelle', metric: 'sum', field: 'importo', format: 'money', filters: [{ field: 'stato', op: 'eq', value: 'Emessa' }], icon: 'Euro' },
    { id: 'prossime-udienze', title: 'Prossime udienze', type: 'list', entity: 'udienze', filters: [{ field: 'data', op: 'future' }], sortBy: 'data', limit: 6, span: 2 },
    { id: 'fascicoli-materia', title: 'Fascicoli per materia', type: 'pie', entity: 'fascicoli', groupBy: 'materia', span: 2 },
    { id: 'parcelle-stato', title: 'Parcelle per stato', type: 'bar', entity: 'parcelle', groupBy: 'stato', span: 2 },
    { id: 'prossime-scadenze', title: 'Scadenze processuali', type: 'list', entity: 'scadenze-legali', filters: [{ field: 'stato', op: 'eq', value: 'Da fare' }], sortBy: 'termine', limit: 6, span: 2 },
  ],

  documents: [
    { id: 'parcella', name: 'Parcella professionale', kind: 'parcella', prefix: 'PAR', vatRate: 22, defaultLines: [{ descrizione: 'Attività di assistenza e consulenza', quantita: 1, prezzo: 1500 }] },
    { id: 'preventivo-incarico', name: 'Preventivo di incarico', kind: 'preventivo', prefix: 'PRV', vatRate: 22 },
    { id: 'mandato', name: 'Mandato / contratto di incarico', kind: 'contratto', prefix: 'MND', vatRate: 22 },
    { id: 'fattura', name: 'Fattura', kind: 'fattura', prefix: 'FT', vatRate: 22 },
  ],

  automations: [
    { id: 'udienze-vicine', name: 'Udienze imminenti', description: 'Avvisa 7 giorni prima di ogni udienza fissata.', enabled: true, trigger: { type: 'date.within', entity: 'udienze', field: 'data', days: 7, filters: [{ field: 'stato', op: 'eq', value: 'Fissata' }] }, action: { type: 'notify', message: 'Udienza imminente: {{title}} il {{field:data}}', level: 'warning' } },
    { id: 'termini-vicini', name: 'Termini in scadenza', description: 'Avvisa 5 giorni prima di un termine processuale.', enabled: true, trigger: { type: 'date.within', entity: 'scadenze-legali', field: 'termine', days: 5, filters: [{ field: 'stato', op: 'eq', value: 'Da fare' }] }, action: { type: 'notify', message: 'Termine in scadenza: {{title}} ({{field:termine}})', level: 'warning' } },
    { id: 'parcelle-ferme', name: 'Parcelle senza pagamento', description: 'Segnala parcelle emesse da oltre 30 giorni e non ancora pagate.', enabled: false, trigger: { type: 'record.stale', entity: 'parcelle', dateField: 'data', days: 30, filters: [{ field: 'stato', op: 'eq', value: 'Emessa' }] }, action: { type: 'notify', message: 'Parcella non pagata: {{title}}', level: 'info' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Paolo Lombardi', tipo: 'Privato', email: 'paolo.lombardi@example.com', telefono: '335 1010101', citta: 'Torino', codiceFiscale: 'LMBPLA70A01L219X' },
      { id: 'c2', nome: 'Edilnord Costruzioni Srl', tipo: 'Azienda', email: 'amministrazione@edilnord.example', telefono: '011 5559900', citta: 'Torino', piva: '04567890123' },
      { id: 'c3', nome: 'Francesca De Luca', tipo: 'Privato', email: 'francesca.deluca@example.com', telefono: '349 2020202', citta: 'Moncalieri' },
      { id: 'c4', nome: 'Gamma Software Spa', tipo: 'Azienda', email: 'legale@gammasoftware.example', telefono: '011 5558811', citta: 'Torino', piva: '05678901234' },
      { id: 'c5', nome: 'Roberto Serra', tipo: 'Privato', email: 'roberto.serra@example.com', telefono: '328 3030303', citta: 'Rivoli' },
    ],
    fascicoli: [
      { id: 'f1', numero: '2026/014', oggetto: 'Recupero crediti Edilnord vs Alfa Srl', cliente: 'c2', materia: 'Civile', controparte: 'Alfa Srl', apertura: day(-120), valoreCausa: 85000, stato: 'In istruttoria' },
      { id: 'f2', numero: '2026/021', oggetto: 'Separazione consensuale Lombardi', cliente: 'c1', materia: 'Famiglia', controparte: 'Sig.ra Lombardi', apertura: day(-80), valoreCausa: 0, stato: 'Aperto' },
      { id: 'f3', numero: '2026/025', oggetto: 'Impugnazione licenziamento De Luca', cliente: 'c3', materia: 'Lavoro', controparte: 'Beta Logistica Spa', apertura: day(-60), valoreCausa: 32000, stato: 'In istruttoria' },
      { id: 'f4', numero: '2026/030', oggetto: 'Contratto di licenza software', cliente: 'c4', materia: 'Societario', apertura: day(-30), valoreCausa: 120000, stato: 'Aperto' },
      { id: 'f5', numero: '2025/102', oggetto: 'Opposizione a sanzione amministrativa', cliente: 'c5', materia: 'Amministrativo', controparte: 'Comune di Rivoli', apertura: day(-300), valoreCausa: 1800, stato: 'In attesa di sentenza' },
      { id: 'f6', numero: '2025/088', oggetto: 'Risarcimento danni sinistro stradale', cliente: 'c1', materia: 'Civile', controparte: 'Compagnia Assicurativa Delta', apertura: day(-400), valoreCausa: 14500, stato: 'Chiuso' },
    ],
    udienze: [
      { id: 'u1', titolo: 'Udienza istruttoria - Edilnord vs Alfa', fascicolo: 'f1', data: at(6, '09:30'), tribunale: 'Tribunale di Torino', giudice: 'Dott.ssa Ferraris', tipo: 'Istruttoria', stato: 'Fissata' },
      { id: 'u2', titolo: 'Prima udienza - Lombardi', fascicolo: 'f2', data: at(12, '11:00'), tribunale: 'Tribunale di Torino', giudice: 'Dott. Basso', tipo: 'Prima udienza', stato: 'Fissata' },
      { id: 'u3', titolo: 'Tentativo di conciliazione - De Luca', fascicolo: 'f3', data: at(3, '15:00'), tribunale: 'Tribunale di Torino - Sez. Lavoro', tipo: 'Mediazione', stato: 'Fissata' },
      { id: 'u4', titolo: 'Precisazione conclusioni - Serra', fascicolo: 'f5', data: at(25, '10:00'), tribunale: 'Giudice di Pace di Rivoli', tipo: 'Precisazione conclusioni', stato: 'Fissata' },
      { id: 'u5', titolo: 'Udienza di discussione - Lombardi sinistro', fascicolo: 'f6', data: at(-40, '10:30'), tribunale: 'Tribunale di Torino', tipo: 'Discussione', stato: 'Tenuta' },
      { id: 'u6', titolo: 'Udienza rinviata - Edilnord', fascicolo: 'f1', data: at(-15, '09:30'), tribunale: 'Tribunale di Torino', tipo: 'Istruttoria', stato: 'Rinviata', note: 'Rinvio per malattia del giudice' },
    ],
    'scadenze-legali': [
      { id: 'e1', descrizione: 'Deposito memoria istruttoria', fascicolo: 'f1', termine: day(4), priorita: 'Perentorio', stato: 'Da fare' },
      { id: 'e2', descrizione: 'Notifica ricorso', fascicolo: 'f3', termine: day(9), priorita: 'Alta', stato: 'Da fare' },
      { id: 'e3', descrizione: 'Invio bozza contratto di licenza', fascicolo: 'f4', termine: day(2), priorita: 'Normale', stato: 'Da fare' },
      { id: 'e4', descrizione: 'Deposito comparsa conclusionale', fascicolo: 'f5', termine: day(-10), priorita: 'Perentorio', stato: 'Completata' },
      { id: 'e5', descrizione: 'Richiesta documentazione al cliente', fascicolo: 'f2', termine: day(15), priorita: 'Normale', stato: 'Da fare' },
    ],
    parcelle: [
      { id: 'p1', descrizione: 'Acconto Edilnord vs Alfa', fascicolo: 'f1', data: day(-100), importo: 3000, ore: 12, stato: 'Pagata' },
      { id: 'p2', descrizione: 'Assistenza separazione - fase iniziale', fascicolo: 'f2', data: day(-45), importo: 1800, ore: 8, stato: 'Emessa' },
      { id: 'p3', descrizione: 'Consulenza licenziamento', fascicolo: 'f3', data: day(-50), importo: 1200, ore: 6, stato: 'Pagata' },
      { id: 'p4', descrizione: 'Redazione contratto licenza', fascicolo: 'f4', data: day(-5), importo: 4500, ore: 20, stato: 'Da emettere' },
      { id: 'p5', descrizione: 'Saldo sinistro stradale', fascicolo: 'f6', data: day(-35), importo: 2200, ore: 10, stato: 'Emessa' },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Colloquio con cliente - Gamma Software', cliente: 'c4', data: at(1, '14:30'), durata: 60, stato: 'Confermato' },
      { id: 'a2', titolo: 'Consulenza preliminare nuova causa', cliente: 'c5', data: at(5, '10:00'), durata: 45, stato: 'In attesa' },
      { id: 'a3', titolo: 'Firma mandato', cliente: 'c3', data: at(-7, '16:00'), durata: 30, stato: 'Completato' },
    ],
    documenti: [
      { id: 'd1', numero: 'PAR-2026-001', tipo: 'parcella', template: 'parcella', cliente: 'c1', data: day(-45), stato: 'Inviato', iva: 22, righe: [{ descrizione: 'Assistenza separazione - fase iniziale', quantita: 1, prezzo: 1800 }] },
      { id: 'd2', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-incarico', cliente: 'c4', data: day(-35), stato: 'Accettato', iva: 22, righe: [{ descrizione: 'Redazione e negoziazione contratto di licenza', quantita: 1, prezzo: 4500 }] },
      { id: 'd3', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura', cliente: 'c2', data: day(-100), stato: 'Pagato', iva: 22, righe: [{ descrizione: 'Acconto recupero crediti', quantita: 1, prezzo: 3000 }] },
    ],
  }),
});
