import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 📐 Architetti e ingegneri — progetti, pratiche edilizie, sopralluoghi e ore di lavoro.
 */
export default defineSector({
  id: 'architetti',
  name: 'Architetti e ingegneri',
  emoji: '📐',
  family: 'professioni',
  description: 'Studi tecnici di architettura e ingegneria: progetti con le loro fasi, pratiche in Comune, sopralluoghi in cantiere e ore lavorate per ogni incarico.',
  accent: '#3f3f46',

  entities: [
    {
      key: 'progetti-studio',
      label: 'Progetto',
      labelPlural: 'Progetti',
      icon: 'DraftingCompass',
      titleField: 'nome',
      statusField: 'fase',
      dateField: 'consegna',
      fields: [
        { key: 'nome', label: 'Progetto', type: 'text', required: true, showInList: true },
        { key: 'committente', label: 'Committente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'tipologia', label: 'Tipologia', type: 'select', options: ['Ristrutturazione', 'Nuova costruzione', 'Interni', 'Strutturale', 'Impianti', 'Efficienza energetica'], showInList: true },
        { key: 'comune', label: 'Comune', type: 'text', showInList: true },
        { key: 'fase', label: 'Fase', type: 'select', options: ['Preliminare', 'Definitivo', 'Esecutivo', 'Direzione lavori', 'Collaudo', 'Concluso'], default: 'Preliminare', showInList: true },
        { key: 'avanzamento', label: 'Avanzamento', type: 'number', unit: '%', default: 0 },
        { key: 'importoLavori', label: 'Importo lavori', type: 'money' },
        { key: 'compenso', label: 'Compenso pattuito', type: 'money', showInList: true },
        { key: 'consegna', label: 'Consegna prevista', type: 'date', showInList: true },
      ],
    },
    {
      key: 'pratiche-edilizie',
      label: 'Pratica edilizia',
      labelPlural: 'Pratiche edilizie',
      icon: 'Stamp',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'dataDeposito',
      fields: [
        { key: 'titolo', label: 'Pratica', type: 'text', required: true, showInList: true },
        { key: 'progetto', label: 'Progetto', type: 'relation', relation: 'progetti-studio', required: true, showInList: true },
        { key: 'tipo', label: 'Tipo', type: 'select', options: ['CILA', 'SCIA', 'Permesso di costruire', 'Agibilità', 'Autorizzazione paesaggistica', 'Pratica sismica'], showInList: true },
        { key: 'ente', label: 'Ente', type: 'text', placeholder: 'Es. Comune di Bergamo — SUE' },
        { key: 'protocollo', label: 'N. protocollo', type: 'text' },
        { key: 'dataDeposito', label: 'Data deposito', type: 'date', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['In preparazione', 'Depositata', 'Integrazioni richieste', 'Approvata'], default: 'In preparazione', showInList: true },
      ],
    },
    {
      key: 'sopralluoghi',
      label: 'Sopralluogo',
      labelPlural: 'Sopralluoghi',
      icon: 'HardHat',
      titleField: 'titolo',
      statusField: 'esito',
      dateField: 'data',
      fields: [
        { key: 'titolo', label: 'Sopralluogo', type: 'text', required: true, showInList: true },
        { key: 'progetto', label: 'Progetto', type: 'relation', relation: 'progetti-studio', required: true, showInList: true },
        { key: 'data', label: 'Data e ora', type: 'datetime', required: true, showInList: true },
        { key: 'tecnico', label: 'Tecnico', type: 'text', showInList: true },
        { key: 'esito', label: 'Esito', type: 'select', options: ['Programmato', 'Svolto', 'Rinviato'], default: 'Programmato', showInList: true },
        { key: 'verbale', label: 'Verbale / note', type: 'textarea' },
      ],
    },
    {
      key: 'ore-progetto',
      label: 'Registrazione ore',
      labelPlural: 'Ore lavorate',
      icon: 'Timer',
      titleField: 'attivita',
      dateField: 'data',
      fields: [
        { key: 'attivita', label: 'Attività', type: 'text', required: true, showInList: true },
        { key: 'progetto', label: 'Progetto', type: 'relation', relation: 'progetti-studio', required: true, showInList: true },
        { key: 'data', label: 'Data', type: 'date', required: true, showInList: true },
        { key: 'professionista', label: 'Professionista', type: 'select', options: ['Arch. Valli', 'Ing. Sala', 'Geom. Riva', 'Arch. Testa'], showInList: true },
        { key: 'ore', label: 'Ore', type: 'number', unit: 'h', required: true, showInList: true },
      ],
    },
  ],

  coreEntities: {
    clienti: {
      label: 'Committente',
      labelPlural: 'Committenti',
    },
    appuntamenti: {
      extraFields: [
        { key: 'progetto', label: 'Progetto', type: 'relation', relation: 'progetti-studio', showInList: true },
      ],
    },
  },

  agendaSources: [
    { entity: 'appuntamenti', dateField: 'data' },
    { entity: 'sopralluoghi', dateField: 'data' },
    { entity: 'progetti-studio', dateField: 'consegna' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'progetti-studio' },
    { id: 'pratiche-edilizie' },
    { id: 'sopralluoghi' },
    { id: 'ore-progetto' },
    { id: 'clienti', label: 'Committenti' },
    { id: 'appuntamenti', label: 'Riunioni' },
    { id: 'documenti', label: 'Parcelle e preventivi' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'progetti-attivi', title: 'Progetti in corso', type: 'kpi', entity: 'progetti-studio', metric: 'count', filters: [{ field: 'fase', op: 'neq', value: 'Concluso' }], icon: 'DraftingCompass' },
    { id: 'sopralluoghi-futuri', title: 'Sopralluoghi in programma', type: 'kpi', entity: 'sopralluoghi', metric: 'count', filters: [{ field: 'data', op: 'future' }], icon: 'HardHat' },
    { id: 'pratiche-attesa', title: 'Pratiche in attesa del Comune', type: 'kpi', entity: 'pratiche-edilizie', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'Depositata' }], icon: 'Stamp' },
    { id: 'ore-mese', title: 'Ore lavorate nel mese', type: 'kpi', entity: 'ore-progetto', metric: 'sum', field: 'ore', filters: [{ field: 'data', op: 'thisMonth' }], icon: 'Timer' },
    { id: 'avanzamento-progetti', title: 'Avanzamento progetti', type: 'progress', entity: 'progetti-studio', field: 'avanzamento', filters: [{ field: 'fase', op: 'neq', value: 'Concluso' }], limit: 6, span: 2 },
    { id: 'progetti-tipologia', title: 'Progetti per tipologia', type: 'pie', entity: 'progetti-studio', groupBy: 'tipologia', span: 2 },
    { id: 'pratiche-stato', title: 'Pratiche per stato', type: 'bar', entity: 'pratiche-edilizie', groupBy: 'stato', span: 2 },
    { id: 'prossimi-sopralluoghi', title: 'Prossimi sopralluoghi', type: 'list', entity: 'sopralluoghi', filters: [{ field: 'data', op: 'future' }], sortBy: 'data', limit: 6, span: 2 },
  ],

  documents: [
    { id: 'preventivo-incarico', name: 'Preventivo di incarico', kind: 'preventivo', prefix: 'PRV', vatRate: 22, defaultLines: [{ descrizione: 'Rilievo e progetto preliminare', quantita: 1, prezzo: 1200 }, { descrizione: 'Pratica edilizia (CILA/SCIA)', quantita: 1, prezzo: 800 }, { descrizione: 'Direzione lavori', quantita: 1, prezzo: 2500 }] },
    { id: 'disciplinare', name: 'Disciplinare d\'incarico', kind: 'contratto', prefix: 'INC', vatRate: 22, defaultNotes: 'Compenso calcolato secondo il DM 17/06/2016. Oltre al compenso: contributo previdenziale 4% e IVA.' },
    { id: 'parcella', name: 'Parcella / acconto', kind: 'parcella', prefix: 'PAR', vatRate: 22, defaultLines: [{ descrizione: 'Acconto progettazione', quantita: 1, prezzo: 1500 }] },
  ],

  automations: [
    { id: 'consegna-vicina', name: 'Consegna progetto vicina', description: 'Avvisa 10 giorni prima della consegna prevista di un progetto non concluso.', enabled: true, trigger: { type: 'date.within', entity: 'progetti-studio', field: 'consegna', days: 10, filters: [{ field: 'fase', op: 'neq', value: 'Concluso' }] }, action: { type: 'notify', message: 'Consegna in arrivo: {{title}}', level: 'warning' } },
    { id: 'integrazioni', name: 'Integrazioni richieste dal Comune', description: 'Notifica quando una pratica passa in stato "Integrazioni richieste".', enabled: true, trigger: { type: 'field.equals', entity: 'pratiche-edilizie', field: 'stato', value: 'Integrazioni richieste' }, action: { type: 'notify', message: 'Il Comune chiede integrazioni: {{title}}', level: 'warning' } },
    { id: 'pratiche-ferme', name: 'Pratiche ferme', description: 'Segnala le pratiche depositate senza risposta da oltre 30 giorni.', enabled: false, trigger: { type: 'record.stale', entity: 'pratiche-edilizie', dateField: 'dataDeposito', days: 30, filters: [{ field: 'stato', op: 'eq', value: 'Depositata' }] }, action: { type: 'notify', message: 'Sollecitare il Comune: {{title}}', level: 'info' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Matteo e Giulia Carrara', tipo: 'Privato', email: 'carrara.famiglia@example.com', telefono: '335 2211334', citta: 'Bergamo', indirizzo: 'Via Pignolo 58' },
      { id: 'c2', nome: 'Immobiliare Orobica srl', tipo: 'Azienda', email: 'tecnico@immobiliareorobica.example', telefono: '035 778899', citta: 'Bergamo', piva: '04567890123' },
      { id: 'c3', nome: 'Condominio Le Betulle', tipo: 'Azienda', email: 'amministratore.lebetulle@example.com', telefono: '035 445566', citta: 'Seriate', piva: '95012340165' },
      { id: 'c4', nome: 'Elisa Moroni', tipo: 'Privato', email: 'elisa.moroni@example.com', telefono: '348 6677001', citta: 'Dalmine' },
      { id: 'c5', nome: 'Panificio Locatelli snc', tipo: 'Azienda', email: 'info@panificiolocatelli.example', telefono: '035 112233', citta: 'Treviglio', piva: '01987654320' },
    ],
    'progetti-studio': [
      { id: 'p1', nome: 'Ristrutturazione appartamento Carrara', committente: 'c1', tipologia: 'Ristrutturazione', comune: 'Bergamo', fase: 'Direzione lavori', avanzamento: 70, importoLavori: 145000, compenso: 14500, consegna: day(45) },
      { id: 'p2', nome: 'Palazzina 8 alloggi via Roma', committente: 'c2', tipologia: 'Nuova costruzione', comune: 'Stezzano', fase: 'Definitivo', avanzamento: 35, importoLavori: 1850000, compenso: 92000, consegna: day(8) },
      { id: 'p3', nome: 'Cappotto termico Condominio Le Betulle', committente: 'c3', tipologia: 'Efficienza energetica', comune: 'Seriate', fase: 'Esecutivo', avanzamento: 55, importoLavori: 420000, compenso: 31000, consegna: day(30) },
      { id: 'p4', nome: 'Interni loft Moroni', committente: 'c4', tipologia: 'Interni', comune: 'Dalmine', fase: 'Preliminare', avanzamento: 15, importoLavori: 60000, compenso: 6500, consegna: day(60) },
      { id: 'p5', nome: 'Adeguamento sismico laboratorio', committente: 'c5', tipologia: 'Strutturale', comune: 'Treviglio', fase: 'Collaudo', avanzamento: 95, importoLavori: 210000, compenso: 18000, consegna: day(5) },
      { id: 'p6', nome: 'Impianto fotovoltaico Locatelli', committente: 'c5', tipologia: 'Impianti', comune: 'Treviglio', fase: 'Concluso', avanzamento: 100, importoLavori: 48000, compenso: 3800, consegna: day(-40) },
    ],
    'pratiche-edilizie': [
      { id: 'e1', titolo: 'CILA ristrutturazione Carrara', progetto: 'p1', tipo: 'CILA', ente: 'Comune di Bergamo — SUE', protocollo: '2026/045871', dataDeposito: day(-120), stato: 'Approvata' },
      { id: 'e2', titolo: 'Permesso di costruire palazzina', progetto: 'p2', tipo: 'Permesso di costruire', ente: 'Comune di Stezzano', protocollo: '2026/012309', dataDeposito: day(-35), stato: 'Integrazioni richieste' },
      { id: 'e3', titolo: 'Autorizzazione paesaggistica palazzina', progetto: 'p2', tipo: 'Autorizzazione paesaggistica', ente: 'Comune di Stezzano', protocollo: '2026/012310', dataDeposito: day(-35), stato: 'Depositata' },
      { id: 'e4', titolo: 'SCIA cappotto condominio', progetto: 'p3', tipo: 'SCIA', ente: 'Comune di Seriate', protocollo: '2026/008812', dataDeposito: day(-12), stato: 'Depositata' },
      { id: 'e5', titolo: 'Deposito pratica sismica laboratorio', progetto: 'p5', tipo: 'Pratica sismica', ente: 'Regione Lombardia', protocollo: 'SIS-2026-3321', dataDeposito: day(-200), stato: 'Approvata' },
      { id: 'e6', titolo: 'CILA interni Moroni', progetto: 'p4', tipo: 'CILA', ente: 'Comune di Dalmine', stato: 'In preparazione' },
    ],
    sopralluoghi: [
      { id: 'v1', titolo: 'Verifica massetti — Carrara', progetto: 'p1', data: at(0, '09:00'), tecnico: 'Arch. Valli', esito: 'Svolto', verbale: 'Massetti completati, posa pavimenti da lunedì.' },
      { id: 'v2', titolo: 'Rilievo loft — Moroni', progetto: 'p4', data: at(0, '15:00'), tecnico: 'Arch. Testa', esito: 'Programmato' },
      { id: 'v3', titolo: 'Prova di carico solaio', progetto: 'p5', data: at(1, '10:00'), tecnico: 'Ing. Sala', esito: 'Programmato' },
      { id: 'v4', titolo: 'Verifica ponteggi — Le Betulle', progetto: 'p3', data: at(3, '08:30'), tecnico: 'Geom. Riva', esito: 'Programmato' },
      { id: 'v5', titolo: 'Sopralluogo area di cantiere — via Roma', progetto: 'p2', data: at(-4, '11:00'), tecnico: 'Ing. Sala', esito: 'Svolto' },
      { id: 'v6', titolo: 'Verifica impianti — Carrara', progetto: 'p1', data: at(7, '14:00'), tecnico: 'Arch. Valli', esito: 'Rinviato', verbale: 'Rinviato su richiesta dell\'impresa.' },
    ],
    'ore-progetto': [
      { id: 'h1', attivita: 'Tavole esecutive facciata', progetto: 'p3', data: day(0), professionista: 'Arch. Valli', ore: 4 },
      { id: 'h2', attivita: 'Calcoli strutturali', progetto: 'p2', data: day(0), professionista: 'Ing. Sala', ore: 6 },
      { id: 'h3', attivita: 'Direzione lavori in cantiere', progetto: 'p1', data: day(0), professionista: 'Arch. Valli', ore: 2 },
      { id: 'h4', attivita: 'Integrazioni pratica permesso', progetto: 'p2', data: day(-1), professionista: 'Geom. Riva', ore: 5 },
      { id: 'h5', attivita: 'Concept e moodboard', progetto: 'p4', data: day(-1), professionista: 'Arch. Testa', ore: 3.5 },
      { id: 'h6', attivita: 'Relazione di collaudo', progetto: 'p5', data: day(-2), professionista: 'Ing. Sala', ore: 4 },
      { id: 'h7', attivita: 'Computo metrico', progetto: 'p3', data: day(-3), professionista: 'Geom. Riva', ore: 6 },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Scelta finiture — Carrara', cliente: 'c1', progetto: 'p1', data: at(0, '11:00'), durata: 60, operatore: 'Arch. Valli', stato: 'Confermato' },
      { id: 'a2', titolo: 'Riunione impresa — palazzina', cliente: 'c2', progetto: 'p2', data: at(0, '16:30'), durata: 90, operatore: 'Ing. Sala', stato: 'Confermato' },
      { id: 'a3', titolo: 'Assemblea condominiale Le Betulle', cliente: 'c3', progetto: 'p3', data: at(2, '20:30'), durata: 120, operatore: 'Arch. Valli', stato: 'Confermato' },
      { id: 'a4', titolo: 'Presentazione concept — Moroni', cliente: 'c4', progetto: 'p4', data: at(4, '18:00'), durata: 60, operatore: 'Arch. Testa', stato: 'In attesa' },
      { id: 'a5', titolo: 'Ufficio tecnico Comune di Stezzano', cliente: 'c2', progetto: 'p2', data: at(6, '09:30'), durata: 45, operatore: 'Geom. Riva', stato: 'Confermato' },
      { id: 'a6', titolo: 'Chiusura lavori fotovoltaico', cliente: 'c5', progetto: 'p6', data: at(-10, '10:00'), durata: 30, operatore: 'Ing. Sala', stato: 'Completato' },
    ],
    documenti: [
      { id: 'd1', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-incarico', cliente: 'c4', data: day(-15), stato: 'Accettato', iva: 22, righe: [{ descrizione: 'Rilievo e progetto d\'interni', quantita: 1, prezzo: 3500 }, { descrizione: 'Pratica CILA', quantita: 1, prezzo: 700 }, { descrizione: 'Direzione lavori', quantita: 1, prezzo: 2300 }] },
      { id: 'd2', numero: 'PAR-2026-001', tipo: 'parcella', template: 'parcella', cliente: 'c1', data: day(-6), stato: 'Inviato', iva: 22, righe: [{ descrizione: 'Acconto direzione lavori — 2° SAL', quantita: 1, prezzo: 3000 }] },
      { id: 'd3', numero: 'INC-2026-001', tipo: 'contratto', template: 'disciplinare', cliente: 'c3', data: day(-60), stato: 'Accettato', iva: 22, righe: [{ descrizione: 'Progettazione e direzione lavori cappotto termico', quantita: 1, prezzo: 31000 }] },
    ],
  }),
});
