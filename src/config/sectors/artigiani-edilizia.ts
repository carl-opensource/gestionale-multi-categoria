import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 🔧 Artigiani / Edilizia — cantieri, preventivi, commesse, DDT e fatture.
 */
export default defineSector({
  id: 'artigiani-edilizia',
  name: 'Artigiani / Edilizia',
  emoji: '🔧',
  family: 'tecnici',
  description: 'Imprese edili, idraulici, elettricisti e artigiani: cantieri, preventivi, commesse, DDT e fatturazione.',
  accent: '#d97706',

  entities: [
    {
      key: 'cantieri',
      label: 'Cantiere',
      labelPlural: 'Cantieri',
      icon: 'HardHat',
      titleField: 'nome',
      statusField: 'stato',
      dateField: 'inizio',
      fields: [
        { key: 'nome', label: 'Cantiere', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', showInList: true },
        { key: 'indirizzo', label: 'Indirizzo', type: 'text' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Da iniziare', 'In corso', 'Sospeso', 'Completato'], default: 'Da iniziare', showInList: true },
        { key: 'avanzamento', label: 'Avanzamento', type: 'number', unit: '%', default: 0, showInList: true },
        { key: 'budget', label: 'Budget', type: 'money', showInList: true },
        { key: 'speso', label: 'Speso', type: 'money', showInList: true },
        { key: 'inizio', label: 'Inizio lavori', type: 'date' },
        { key: 'fineprevista', label: 'Fine prevista', type: 'date' },
        { key: 'responsabile', label: 'Responsabile', type: 'text' },
      ],
    },
    {
      key: 'commesse',
      label: 'Commessa',
      labelPlural: 'Commesse',
      icon: 'ListChecks',
      titleField: 'codice',
      statusField: 'stato',
      dateField: 'consegna',
      fields: [
        { key: 'codice', label: 'Codice', type: 'text', required: true, showInList: true },
        { key: 'cantiere', label: 'Cantiere', type: 'relation', relation: 'cantieri', showInList: true },
        { key: 'descrizione', label: 'Descrizione', type: 'text', showInList: true },
        { key: 'ore', label: 'Ore lavorate', type: 'number', unit: 'h', showInList: true },
        { key: 'importo', label: 'Importo', type: 'money', showInList: true },
        { key: 'consegna', label: 'Consegna', type: 'date' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Aperta', 'In lavorazione', 'Chiusa', 'Fatturata'], default: 'Aperta', showInList: true },
      ],
    },
    {
      key: 'ddt',
      label: 'DDT',
      labelPlural: 'DDT',
      icon: 'Truck',
      titleField: 'numero',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'numero', label: 'Numero DDT', type: 'text', required: true, showInList: true },
        { key: 'data', label: 'Data', type: 'date', required: true, showInList: true },
        { key: 'cantiere', label: 'Cantiere', type: 'relation', relation: 'cantieri', showInList: true },
        { key: 'fornitore', label: 'Fornitore / Destinatario', type: 'text', showInList: true },
        { key: 'materiali', label: 'Materiali', type: 'textarea', placeholder: '20 sacchi cemento, 4 bancali laterizi…' },
        { key: 'colli', label: 'Colli', type: 'number', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Da consegnare', 'In transito', 'Consegnato'], default: 'Da consegnare', showInList: true },
      ],
    },
    {
      key: 'squadra',
      label: 'Operaio',
      labelPlural: 'Squadra',
      icon: 'UserCog',
      titleField: 'nome',
      statusField: 'disponibilita',
      fields: [
        { key: 'nome', label: 'Nome', type: 'text', required: true, showInList: true },
        { key: 'mansione', label: 'Mansione', type: 'select', options: ['Muratore', 'Elettricista', 'Idraulico', 'Imbianchino', 'Capocantiere'], showInList: true },
        { key: 'telefono', label: 'Telefono', type: 'phone', showInList: true },
        { key: 'cantiere', label: 'Cantiere assegnato', type: 'relation', relation: 'cantieri', showInList: true },
        { key: 'disponibilita', label: 'Disponibilità', type: 'select', options: ['In cantiere', 'Disponibile', 'Ferie'], default: 'Disponibile', showInList: true },
      ],
    },
  ],

  agendaSources: [
    { entity: 'appuntamenti', dateField: 'data' },
    { entity: 'cantieri', dateField: 'fineprevista' },
    { entity: 'ddt', dateField: 'data' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'cantieri' },
    { id: 'commesse' },
    { id: 'ddt' },
    { id: 'squadra' },
    { id: 'clienti' },
    { id: 'documenti', label: 'Preventivi & Fatture' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'cantieri-corso', title: 'Cantieri in corso', type: 'kpi', entity: 'cantieri', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'In corso' }], icon: 'HardHat' },
    { id: 'budget-tot', title: 'Budget totale cantieri', type: 'kpi', entity: 'cantieri', metric: 'sum', field: 'budget', format: 'money', icon: 'Euro' },
    { id: 'speso-tot', title: 'Speso totale', type: 'kpi', entity: 'cantieri', metric: 'sum', field: 'speso', format: 'money', icon: 'Wallet' },
    { id: 'ore-commesse', title: 'Ore lavorate su commesse', type: 'kpi', entity: 'commesse', metric: 'sum', field: 'ore', icon: 'Timer' },
    { id: 'avanzamento', title: 'Avanzamento cantieri', type: 'progress', entity: 'cantieri', field: 'avanzamento', filters: [{ field: 'stato', op: 'neq', value: 'Completato' }], limit: 6, span: 2 },
    { id: 'cantieri-stato', title: 'Cantieri per stato', type: 'pie', entity: 'cantieri', groupBy: 'stato', span: 2 },
    { id: 'commesse-stato', title: 'Commesse per stato', type: 'bar', entity: 'commesse', groupBy: 'stato', span: 2 },
    { id: 'ddt-recenti', title: 'Ultimi DDT', type: 'list', entity: 'ddt', sortBy: '-data', limit: 6, span: 2 },
  ],

  documents: [
    { id: 'preventivo', name: 'Preventivo lavori', kind: 'preventivo', prefix: 'PRV', vatRate: 22, defaultNotes: 'Preventivo valido 30 giorni. Pagamento: 30% all\'ordine, saldo a fine lavori.', defaultLines: [{ descrizione: 'Manodopera', quantita: 40, prezzo: 35 }] },
    { id: 'fattura', name: 'Fattura', kind: 'fattura', prefix: 'FT', vatRate: 22 },
    { id: 'ddt', name: 'Documento di trasporto', kind: 'ddt', prefix: 'DDT', vatRate: 22 },
    { id: 'fattura-sal', name: 'Fattura SAL (stato avanzamento)', kind: 'fattura', prefix: 'SAL', vatRate: 10, defaultNotes: 'Ristrutturazione edilizia: IVA agevolata 10%.' },
  ],

  automations: [
    { id: 'fine-cantiere', name: 'Fine lavori imminente', description: 'Avvisa 7 giorni prima della fine prevista di un cantiere non completato.', enabled: true, trigger: { type: 'date.within', entity: 'cantieri', field: 'fineprevista', days: 7, filters: [{ field: 'stato', op: 'neq', value: 'Completato' }] }, action: { type: 'notify', message: 'Cantiere in scadenza: {{title}} ({{field:fineprevista}})', level: 'warning' } },
    { id: 'preventivi-fermi', name: 'Preventivi senza risposta', description: 'Sollecita i preventivi inviati da oltre 10 giorni.', enabled: true, trigger: { type: 'record.stale', entity: 'documenti', dateField: 'data', days: 10, filters: [{ field: 'tipo', op: 'eq', value: 'preventivo' }, { field: 'stato', op: 'eq', value: 'Inviato' }] }, action: { type: 'notify', message: 'Preventivo {{title}} senza risposta: sollecitare il cliente', level: 'info' } },
    { id: 'cantiere-sospeso', name: 'Cantiere sospeso', description: 'Notifica quando un cantiere passa a Sospeso.', enabled: false, trigger: { type: 'field.equals', entity: 'cantieri', field: 'stato', value: 'Sospeso' }, action: { type: 'notify', message: 'Cantiere sospeso: {{title}}', level: 'warning' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Franco Mancini', tipo: 'Privato', email: 'franco.mancini@example.com', telefono: '335 1010101', citta: 'Verona' },
      { id: 'c2', nome: 'Immobiliare Adige Srl', tipo: 'Azienda', email: 'amministrazione@immadige.example', telefono: '045 8001122', citta: 'Verona', piva: '04455667788' },
      { id: 'c3', nome: 'Condominio Le Magnolie', tipo: 'Azienda', email: 'amministratore@magnolie.example', telefono: '045 8203344', citta: 'San Martino B.A.', piva: '03322114455' },
      { id: 'c4', nome: 'Paola Zanetti', tipo: 'Privato', email: 'paola.zanetti@example.com', telefono: '348 2020202', citta: 'Legnago' },
      { id: 'c5', nome: 'Trattoria Da Nino', tipo: 'Azienda', telefono: '045 7101010', citta: 'Verona', piva: '02211334455' },
    ],
    cantieri: [
      { id: 'k1', nome: 'Ristrutturazione villa Mancini', cliente: 'c1', indirizzo: 'Via dei Tigli 12, Verona', stato: 'In corso', avanzamento: 65, budget: 85000, speso: 52300, inizio: day(-70), fineprevista: day(25), responsabile: 'Geom. Roberto Sala' },
      { id: 'k2', nome: 'Palazzina Adige — 6 appartamenti', cliente: 'c2', indirizzo: 'Via Adigetto 40, Verona', stato: 'In corso', avanzamento: 30, budget: 320000, speso: 118000, inizio: day(-45), fineprevista: day(150), responsabile: 'Ing. Laura Pellegrini' },
      { id: 'k3', nome: 'Rifacimento facciata Le Magnolie', cliente: 'c3', indirizzo: 'Via Roma 8, San Martino B.A.', stato: 'Sospeso', avanzamento: 45, budget: 64000, speso: 31000, inizio: day(-60), fineprevista: day(40), responsabile: 'Geom. Roberto Sala' },
      { id: 'k4', nome: 'Bagno e impianto idraulico Zanetti', cliente: 'c4', indirizzo: 'Via Verdi 3, Legnago', stato: 'Completato', avanzamento: 100, budget: 14500, speso: 13900, inizio: day(-40), fineprevista: day(-5), responsabile: 'Mauro Vicentini' },
      { id: 'k5', nome: 'Adeguamento cucina Da Nino', cliente: 'c5', indirizzo: 'Corso Porta Nuova 21, Verona', stato: 'Da iniziare', avanzamento: 0, budget: 22000, speso: 0, inizio: day(12), fineprevista: day(45), responsabile: 'Mauro Vicentini' },
      { id: 'k6', nome: 'Impianto elettrico capannone', cliente: 'c2', indirizzo: 'Zona Industriale 5, Verona', stato: 'In corso', avanzamento: 82, budget: 38000, speso: 40100, inizio: day(-55), fineprevista: day(6), responsabile: 'Davide Corradi' },
    ],
    commesse: [
      { id: 'o1', codice: 'COM-2026-014', cantiere: 'k1', descrizione: 'Demolizioni e massetti', ore: 180, importo: 18500, consegna: day(-20), stato: 'Fatturata' },
      { id: 'o2', codice: 'COM-2026-015', cantiere: 'k1', descrizione: 'Impianto elettrico e idraulico', ore: 120, importo: 14200, consegna: day(10), stato: 'In lavorazione' },
      { id: 'o3', codice: 'COM-2026-016', cantiere: 'k2', descrizione: 'Struttura e solai', ore: 420, importo: 96000, consegna: day(60), stato: 'In lavorazione' },
      { id: 'o4', codice: 'COM-2026-017', cantiere: 'k4', descrizione: 'Rifacimento bagno completo', ore: 95, importo: 13900, consegna: day(-5), stato: 'Chiusa' },
      { id: 'o5', codice: 'COM-2026-018', cantiere: 'k6', descrizione: 'Quadri e linee di distribuzione', ore: 150, importo: 21500, consegna: day(6), stato: 'In lavorazione' },
      { id: 'o6', codice: 'COM-2026-019', cantiere: 'k5', descrizione: 'Predisposizione cantiere', ore: 0, importo: 3200, consegna: day(14), stato: 'Aperta' },
    ],
    ddt: [
      { id: 'b1', numero: 'DDT-2026-031', data: day(-3), cantiere: 'k1', fornitore: 'Edilcentro Veneta', materiali: '40 sacchi cemento, 6 bancali laterizi forati', colli: 46, stato: 'Consegnato' },
      { id: 'b2', numero: 'DDT-2026-032', data: day(-1), cantiere: 'k2', fornitore: 'Ferro & Acciai SpA', materiali: 'Tondino B450C Ø12 — 3 tonnellate', colli: 12, stato: 'Consegnato' },
      { id: 'b3', numero: 'DDT-2026-033', data: day(0), cantiere: 'k6', fornitore: 'Elettroforniture Scaligera', materiali: 'Cavi FG16 4x16, 2 quadri', colli: 8, stato: 'In transito' },
      { id: 'b4', numero: 'DDT-2026-034', data: day(2), cantiere: 'k5', fornitore: 'Idrotermica Rossi', materiali: 'Tubazioni multistrato, raccorderia', colli: 14, stato: 'Da consegnare' },
      { id: 'b5', numero: 'DDT-2026-030', data: day(-8), cantiere: 'k3', fornitore: 'Colorificio Adige', materiali: 'Pittura silossanica 24 fusti', colli: 24, stato: 'Consegnato' },
    ],
    squadra: [
      { id: 'w1', nome: 'Roberto Sala', mansione: 'Capocantiere', telefono: '335 7000001', cantiere: 'k1', disponibilita: 'In cantiere' },
      { id: 'w2', nome: 'Mauro Vicentini', mansione: 'Idraulico', telefono: '335 7000002', cantiere: 'k5', disponibilita: 'Disponibile' },
      { id: 'w3', nome: 'Davide Corradi', mansione: 'Elettricista', telefono: '335 7000003', cantiere: 'k6', disponibilita: 'In cantiere' },
      { id: 'w4', nome: 'Ahmed Khalil', mansione: 'Muratore', telefono: '335 7000004', cantiere: 'k2', disponibilita: 'In cantiere' },
      { id: 'w5', nome: 'Luca Brunetti', mansione: 'Imbianchino', telefono: '335 7000005', disponibilita: 'Ferie' },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Sopralluogo cucina Da Nino', cliente: 'c5', data: at(1, '09:30'), durata: 60, operatore: 'Mauro Vicentini', stato: 'Confermato' },
      { id: 'a2', titolo: 'SAL con direzione lavori — Palazzina Adige', cliente: 'c2', data: at(3, '15:00'), durata: 90, operatore: 'Laura Pellegrini', stato: 'Confermato' },
      { id: 'a3', titolo: 'Riunione condominiale Le Magnolie', cliente: 'c3', data: at(5, '18:30'), durata: 120, stato: 'In attesa' },
    ],
    documenti: [
      { id: 'd1', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo', cliente: 'c5', data: day(-12), stato: 'Inviato', iva: 22, righe: [{ descrizione: 'Adeguamento cucina — manodopera', quantita: 120, prezzo: 35 }, { descrizione: 'Materiali e forniture', quantita: 1, prezzo: 9800 }] },
      { id: 'd2', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura-sal', cliente: 'c1', data: day(-20), stato: 'Pagato', iva: 10, righe: [{ descrizione: 'SAL 1 — Demolizioni e massetti', quantita: 1, prezzo: 18500 }] },
      { id: 'd3', numero: 'DDT-2026-033', tipo: 'ddt', template: 'ddt', cliente: 'c2', data: day(0), stato: 'Inviato', iva: 22, righe: [{ descrizione: 'Cavi FG16 4x16 (matasse)', quantita: 6, prezzo: 0 }] },
      { id: 'd4', numero: 'PRV-2026-002', tipo: 'preventivo', template: 'preventivo', cliente: 'c3', data: day(-30), stato: 'Accettato', iva: 22, righe: [{ descrizione: 'Rifacimento facciata — ponteggio e intonaco', quantita: 1, prezzo: 64000 }] },
    ],
  }),
});
