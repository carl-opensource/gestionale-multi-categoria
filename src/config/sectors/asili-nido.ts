import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 👶 Asili nido e ludoteche — bambini iscritti, rette, diario giornaliero e feste.
 */
export default defineSector({
  id: 'asili-nido',
  name: 'Asili nido e ludoteche',
  emoji: '👶',
  family: 'professioni',
  description: 'Per asili nido, micronidi e ludoteche: bambini e famiglie, rette mensili, diario della giornata e feste di compleanno.',
  accent: '#c2410c',

  entities: [
    {
      key: 'bambini-iscritti',
      label: 'Bambino',
      labelPlural: 'Bambini',
      icon: 'Baby',
      titleField: 'nome',
      statusField: 'stato',
      dateField: 'dataInserimento',
      fields: [
        { key: 'nome', label: 'Nome e cognome', type: 'text', required: true, showInList: true },
        { key: 'famiglia', label: 'Famiglia', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'dataNascita', label: 'Data di nascita', type: 'date', required: true },
        { key: 'sezione', label: 'Sezione', type: 'select', options: ['Lattanti', 'Semidivezzi', 'Divezzi', 'Ludoteca'], showInList: true },
        { key: 'frequenza', label: 'Frequenza', type: 'select', options: ['Tempo pieno', 'Part-time mattina', 'Part-time pomeriggio', 'Pacchetto ore'], default: 'Tempo pieno', showInList: true },
        { key: 'dataInserimento', label: 'Inizio inserimento', type: 'date' },
        { key: 'allergie', label: 'Allergie / dieta', type: 'text', showInList: true },
        { key: 'delegati', label: 'Persone autorizzate al ritiro', type: 'textarea' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Iscritto', 'In inserimento', "Lista d'attesa", 'Ritirato'], default: 'Iscritto', showInList: true },
      ],
    },
    {
      key: 'rette-nido',
      label: 'Retta',
      labelPlural: 'Rette',
      icon: 'PiggyBank',
      titleField: 'descrizione',
      statusField: 'stato',
      dateField: 'scadenza',
      fields: [
        { key: 'descrizione', label: 'Descrizione', type: 'text', required: true, showInList: true },
        { key: 'famiglia', label: 'Famiglia', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'bambino', label: 'Bambino', type: 'relation', relation: 'bambini-iscritti' },
        { key: 'importo', label: 'Importo', type: 'money', required: true, showInList: true },
        { key: 'scadenza', label: 'Scadenza', type: 'date', required: true, showInList: true },
        { key: 'metodo', label: 'Pagamento', type: 'select', options: ['Bonifico', 'Carta', 'Contanti', 'Bonus nido INPS'], default: 'Bonifico' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Da pagare', 'Pagata', 'In ritardo'], default: 'Da pagare', showInList: true },
      ],
    },
    {
      key: 'diario-giornaliero',
      label: 'Pagina di diario',
      labelPlural: 'Diario giornaliero',
      icon: 'NotebookPen',
      titleField: 'titolo',
      dateField: 'data',
      fields: [
        { key: 'titolo', label: 'Titolo', type: 'text', required: true, showInList: true },
        { key: 'bambino', label: 'Bambino', type: 'relation', relation: 'bambini-iscritti', required: true, showInList: true },
        { key: 'data', label: 'Data', type: 'date', required: true, showInList: true },
        { key: 'pasto', label: 'Pranzo', type: 'select', options: ['Tutto', 'Metà', 'Poco', 'Niente'], showInList: true },
        { key: 'nanna', label: 'Nanna', type: 'number', unit: 'min', showInList: true },
        { key: 'umore', label: 'Umore', type: 'select', options: ['Sereno', 'Vivace', 'Stanco', 'Irrequieto'], showInList: true },
        { key: 'note', label: 'Note per i genitori', type: 'textarea' },
      ],
    },
    {
      key: 'feste-ludoteca',
      label: 'Festa',
      labelPlural: 'Feste ed eventi',
      icon: 'PartyPopper',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'titolo', label: 'Festa', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Famiglia', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'data', label: 'Data e ora', type: 'datetime', required: true, showInList: true },
        { key: 'partecipanti', label: 'Bambini invitati', type: 'number', unit: 'bambini', showInList: true },
        { key: 'pacchetto', label: 'Pacchetto', type: 'select', options: ['Base', 'Con animazione', 'Completo con merenda'], default: 'Base', showInList: true },
        { key: 'prezzo', label: 'Prezzo', type: 'money' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Richiesta', 'Confermata', 'Svolta', 'Annullata'], default: 'Richiesta', showInList: true },
      ],
    },
  ],

  coreEntities: {
    clienti: {
      label: 'Famiglia',
      labelPlural: 'Famiglie',
      extraFields: [
        { key: 'genitore2', label: 'Secondo genitore', type: 'text' },
        { key: 'telefonoEmergenza', label: 'Telefono emergenze', type: 'phone' },
      ],
    },
    appuntamenti: {
      extraFields: [
        { key: 'bambino', label: 'Bambino', type: 'relation', relation: 'bambini-iscritti', showInList: true },
      ],
    },
  },

  agendaSources: [
    { entity: 'appuntamenti', dateField: 'data' },
    { entity: 'feste-ludoteca', dateField: 'data' },
    { entity: 'rette-nido', dateField: 'scadenza' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'bambini-iscritti' },
    { id: 'diario-giornaliero' },
    { id: 'rette-nido' },
    { id: 'feste-ludoteca' },
    { id: 'clienti', label: 'Famiglie' },
    { id: 'appuntamenti', label: 'Colloqui e open day' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'bambini-frequentanti', title: 'Bambini iscritti', type: 'kpi', entity: 'bambini-iscritti', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'Iscritto' }], icon: 'Baby' },
    { id: 'diari-oggi', title: 'Diari compilati oggi', type: 'kpi', entity: 'diario-giornaliero', metric: 'count', filters: [{ field: 'data', op: 'today' }], icon: 'NotebookPen' },
    { id: 'rette-da-incassare', title: 'Rette da incassare', type: 'kpi', entity: 'rette-nido', metric: 'sum', field: 'importo', format: 'money', filters: [{ field: 'stato', op: 'neq', value: 'Pagata' }], icon: 'Euro' },
    { id: 'feste-in-programma', title: 'Feste in programma', type: 'kpi', entity: 'feste-ludoteca', metric: 'count', filters: [{ field: 'data', op: 'future' }], icon: 'PartyPopper' },
    { id: 'rette-aperte', title: 'Rette non ancora pagate', type: 'list', entity: 'rette-nido', filters: [{ field: 'stato', op: 'neq', value: 'Pagata' }], sortBy: 'scadenza', limit: 6, span: 2 },
    { id: 'bambini-sezione', title: 'Bambini per sezione', type: 'pie', entity: 'bambini-iscritti', groupBy: 'sezione', span: 2 },
    { id: 'umore-diario', title: 'Umore registrato nel diario', type: 'bar', entity: 'diario-giornaliero', groupBy: 'umore', span: 2 },
    { id: 'prossime-feste', title: 'Prossime feste', type: 'list', entity: 'feste-ludoteca', filters: [{ field: 'data', op: 'future' }], sortBy: 'data', limit: 6, span: 2 },
  ],

  documents: [
    { id: 'ricevuta-retta', name: 'Ricevuta retta mensile', kind: 'ricevuta', prefix: 'RET', vatRate: 0, defaultNotes: 'Operazione esente IVA ai sensi dell\'art. 10, n. 20, DPR 633/72. Valida ai fini della detrazione e del bonus nido.', defaultLines: [{ descrizione: 'Retta mensile tempo pieno', quantita: 1, prezzo: 520 }, { descrizione: 'Buoni pasto', quantita: 20, prezzo: 4.5 }] },
    { id: 'contratto-iscrizione-nido', name: 'Contratto di iscrizione', kind: 'contratto', prefix: 'ISC', vatRate: 0, defaultNotes: 'Operazione esente IVA ai sensi dell\'art. 10, n. 20, DPR 633/72.', defaultLines: [{ descrizione: 'Quota di iscrizione annuale', quantita: 1, prezzo: 150 }] },
    { id: 'preventivo-festa', name: 'Preventivo festa di compleanno', kind: 'preventivo', prefix: 'PRV', vatRate: 22, defaultLines: [{ descrizione: 'Affitto sala ludoteca (3 ore)', quantita: 1, prezzo: 150 }, { descrizione: 'Animazione', quantita: 1, prezzo: 90 }] },
  ],

  automations: [
    { id: 'retta-in-ritardo', name: 'Retta in ritardo', description: 'Avvisa quando una retta viene segnata come in ritardo.', enabled: true, trigger: { type: 'field.equals', entity: 'rette-nido', field: 'stato', value: 'In ritardo' }, action: { type: 'notify', message: 'Sollecitare il pagamento: {{title}}', level: 'warning' } },
    { id: 'rette-in-scadenza', name: 'Rette in scadenza', description: 'Promemoria per le rette da pagare entro 7 giorni.', enabled: true, trigger: { type: 'date.within', entity: 'rette-nido', field: 'scadenza', days: 7, filters: [{ field: 'stato', op: 'eq', value: 'Da pagare' }] }, action: { type: 'notify', message: 'Retta in scadenza: {{title}}', level: 'info' } },
    { id: 'nuova-festa', name: 'Nuova richiesta festa', description: 'Notifica per ogni nuova richiesta di festa in ludoteca.', enabled: false, trigger: { type: 'record.created', entity: 'feste-ludoteca' }, action: { type: 'notify', message: 'Nuova richiesta festa: {{title}}', level: 'info' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Famiglia Conti', tipo: 'Privato', email: 'laura.conti@example.com', telefono: '347 5512098', citta: 'Bergamo', genitore2: 'Stefano Conti', telefonoEmergenza: '347 5512099' },
      { id: 'c2', nome: 'Famiglia Esposito', tipo: 'Privato', email: 'francesca.esposito@example.com', telefono: '339 8834512', citta: 'Bergamo', genitore2: 'Gennaro Esposito' },
      { id: 'c3', nome: 'Famiglia Bruno', tipo: 'Privato', email: 'andrea.bruno@example.com', telefono: '328 4471203', citta: 'Seriate', telefonoEmergenza: '035 296611' },
      { id: 'c4', nome: 'Famiglia Lombardi', tipo: 'Privato', email: 'valentina.lombardi@example.com', telefono: '366 1209874', citta: 'Bergamo', genitore2: 'Paolo Lombardi' },
      { id: 'c5', nome: 'Famiglia Mancini', tipo: 'Privato', email: 'roberta.mancini@example.com', telefono: '348 7703215', citta: 'Torre Boldone' },
    ],
    'bambini-iscritti': [
      { id: 'b1', nome: 'Tommaso Conti', famiglia: 'c1', dataNascita: day(-700), sezione: 'Divezzi', frequenza: 'Tempo pieno', dataInserimento: day(-90), allergie: 'Nessuna', delegati: 'Nonna Giovanna Conti', stato: 'Iscritto' },
      { id: 'b2', nome: 'Aurora Esposito', famiglia: 'c2', dataNascita: day(-420), sezione: 'Semidivezzi', frequenza: 'Part-time mattina', dataInserimento: day(-60), allergie: 'Proteine del latte vaccino', stato: 'Iscritto' },
      { id: 'b3', nome: 'Leonardo Bruno', famiglia: 'c3', dataNascita: day(-280), sezione: 'Lattanti', frequenza: 'Part-time mattina', dataInserimento: day(-3), stato: 'In inserimento' },
      { id: 'b4', nome: 'Emma Lombardi', famiglia: 'c4', dataNascita: day(-860), sezione: 'Divezzi', frequenza: 'Tempo pieno', dataInserimento: day(-400), allergie: 'Frutta a guscio', stato: 'Iscritto' },
      { id: 'b5', nome: 'Gabriele Lombardi', famiglia: 'c4', dataNascita: day(-200), sezione: 'Lattanti', frequenza: 'Tempo pieno', stato: "Lista d'attesa" },
      { id: 'b6', nome: 'Alice Mancini', famiglia: 'c5', dataNascita: day(-1300), sezione: 'Ludoteca', frequenza: 'Pacchetto ore', dataInserimento: day(-30), stato: 'Iscritto' },
    ],
    'rette-nido': [
      { id: 'r1', descrizione: 'Retta mese corrente — Tommaso', famiglia: 'c1', bambino: 'b1', importo: 610, scadenza: day(4), metodo: 'Bonifico', stato: 'Da pagare' },
      { id: 'r2', descrizione: 'Retta mese corrente — Aurora', famiglia: 'c2', bambino: 'b2', importo: 380, scadenza: day(4), metodo: 'Bonus nido INPS', stato: 'Da pagare' },
      { id: 'r3', descrizione: 'Retta mese corrente — Emma', famiglia: 'c4', bambino: 'b4', importo: 610, scadenza: day(4), metodo: 'Carta', stato: 'Pagata' },
      { id: 'r4', descrizione: 'Retta mese scorso — Aurora', famiglia: 'c2', bambino: 'b2', importo: 380, scadenza: day(-26), metodo: 'Bonifico', stato: 'In ritardo' },
      { id: 'r5', descrizione: 'Pacchetto 20 ore ludoteca — Alice', famiglia: 'c5', bambino: 'b6', importo: 160, scadenza: day(-2), metodo: 'Contanti', stato: 'Pagata' },
      { id: 'r6', descrizione: 'Quota inserimento — Leonardo', famiglia: 'c3', bambino: 'b3', importo: 290, scadenza: day(10), metodo: 'Bonifico', stato: 'Da pagare' },
    ],
    'diario-giornaliero': [
      { id: 'g1', titolo: 'Giornata di Tommaso', bambino: 'b1', data: day(0), pasto: 'Tutto', nanna: 90, umore: 'Vivace', note: 'Ha giocato molto con la pasta di sale.' },
      { id: 'g2', titolo: 'Giornata di Aurora', bambino: 'b2', data: day(0), pasto: 'Metà', nanna: 60, umore: 'Sereno', note: 'Pranzo senza latticini come da dieta.' },
      { id: 'g3', titolo: 'Inserimento di Leonardo', bambino: 'b3', data: day(0), pasto: 'Poco', nanna: 30, umore: 'Irrequieto', note: 'Terzo giorno: è rimasto un\'ora senza mamma.' },
      { id: 'g4', titolo: 'Giornata di Emma', bambino: 'b4', data: day(0), pasto: 'Tutto', nanna: 75, umore: 'Sereno' },
      { id: 'g5', titolo: 'Giornata di Tommaso', bambino: 'b1', data: day(-1), pasto: 'Metà', nanna: 100, umore: 'Stanco' },
      { id: 'g6', titolo: 'Giornata di Emma', bambino: 'b4', data: day(-1), pasto: 'Tutto', nanna: 80, umore: 'Vivace' },
    ],
    'feste-ludoteca': [
      { id: 'f1', titolo: 'Compleanno Alice (4 anni)', cliente: 'c5', data: at(6, '16:00'), partecipanti: 14, pacchetto: 'Completo con merenda', prezzo: 320, stato: 'Confermata' },
      { id: 'f2', titolo: 'Compleanno Tommaso (2 anni)', cliente: 'c1', data: at(13, '15:30'), partecipanti: 10, pacchetto: 'Con animazione', prezzo: 240, stato: 'Richiesta' },
      { id: 'f3', titolo: 'Festa di Natale del nido', cliente: 'c4', data: at(15, '17:00'), partecipanti: 25, pacchetto: 'Completo con merenda', prezzo: 0, stato: 'Confermata' },
      { id: 'f4', titolo: 'Compleanno Emma (3 anni)', cliente: 'c4', data: at(-20, '16:00'), partecipanti: 12, pacchetto: 'Base', prezzo: 150, stato: 'Svolta' },
      { id: 'f5', titolo: 'Festa di Halloween', cliente: 'c2', data: at(-36, '16:30'), partecipanti: 18, pacchetto: 'Con animazione', prezzo: 260, stato: 'Svolta' },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Colloquio inserimento — Bruno', cliente: 'c3', bambino: 'b3', data: at(0, '09:30'), durata: 30, operatore: 'Educatrice Marta', stato: 'Completato' },
      { id: 'a2', titolo: 'Colloquio di metà anno — Conti', cliente: 'c1', bambino: 'b1', data: at(0, '16:30'), durata: 30, operatore: 'Educatrice Silvia', stato: 'Confermato' },
      { id: 'a3', titolo: 'Visita struttura — Lombardi', cliente: 'c4', bambino: 'b5', data: at(0, '17:15'), durata: 45, operatore: 'Coordinatrice Elisa', stato: 'Confermato' },
      { id: 'a4', titolo: 'Colloquio dieta — Esposito', cliente: 'c2', bambino: 'b2', data: at(1, '16:30'), durata: 30, operatore: 'Educatrice Marta', stato: 'Confermato' },
      { id: 'a5', titolo: 'Open day nuove iscrizioni', data: at(7, '10:00'), durata: 180, operatore: 'Coordinatrice Elisa', stato: 'Confermato' },
      { id: 'a6', titolo: 'Colloquio di metà anno — Lombardi', cliente: 'c4', bambino: 'b4', data: at(3, '16:45'), durata: 30, operatore: 'Educatrice Silvia', stato: 'In attesa' },
    ],
    documenti: [
      { id: 'd1', numero: 'RET-2026-001', tipo: 'ricevuta', template: 'ricevuta-retta', cliente: 'c4', data: day(0), stato: 'Pagato', iva: 0, righe: [{ descrizione: 'Retta mensile tempo pieno — Emma', quantita: 1, prezzo: 520 }, { descrizione: 'Buoni pasto', quantita: 20, prezzo: 4.5 }] },
      { id: 'd2', numero: 'ISC-2026-001', tipo: 'contratto', template: 'contratto-iscrizione-nido', cliente: 'c3', data: day(-10), stato: 'Accettato', iva: 0, righe: [{ descrizione: 'Quota di iscrizione annuale — Leonardo', quantita: 1, prezzo: 150 }] },
      { id: 'd3', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-festa', cliente: 'c1', data: day(-1), stato: 'Inviato', iva: 22, righe: [{ descrizione: 'Affitto sala ludoteca (3 ore)', quantita: 1, prezzo: 150 }, { descrizione: 'Animazione', quantita: 1, prezzo: 90 }] },
    ],
  }),
});
