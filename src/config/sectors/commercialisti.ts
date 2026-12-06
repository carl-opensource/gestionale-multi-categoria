import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 🧾 Commercialisti e CAF — scadenze fiscali, pratiche CAF, incarichi e documenti ricevuti.
 */
export default defineSector({
  id: 'commercialisti',
  name: 'Commercialisti e CAF',
  emoji: '🧾',
  family: 'professioni',
  description: 'Studi di commercialisti e centri di assistenza fiscale: scadenze dei clienti, pratiche 730 e ISEE, incarichi annuali e documenti consegnati.',
  accent: '#1e3a8a',

  entities: [
    {
      key: 'scadenze-fiscali',
      label: 'Scadenza fiscale',
      labelPlural: 'Scadenze fiscali',
      icon: 'Calendar',
      titleField: 'adempimento',
      statusField: 'stato',
      dateField: 'scadenza',
      fields: [
        { key: 'adempimento', label: 'Adempimento', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'tipo', label: 'Tipo', type: 'select', options: ['F24', 'Liquidazione IVA', 'Dichiarazione redditi', 'IMU', 'Certificazione Unica', 'Bilancio', 'Altro'], showInList: true },
        { key: 'scadenza', label: 'Scadenza', type: 'date', required: true, showInList: true },
        { key: 'importo', label: 'Importo da versare', type: 'money', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Da fare', 'In lavorazione', 'Pronto', 'Trasmesso'], default: 'Da fare', showInList: true },
        { key: 'note', label: 'Note', type: 'textarea' },
      ],
    },
    {
      key: 'pratiche-caf',
      label: 'Pratica CAF',
      labelPlural: 'Pratiche CAF',
      icon: 'FolderOpen',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'dataApertura',
      fields: [
        { key: 'titolo', label: 'Pratica', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'tipoPratica', label: 'Tipo di pratica', type: 'select', options: ['730', 'ISEE', 'RED', 'Successione', 'Bonus e agevolazioni', 'Contratto di locazione'], showInList: true },
        { key: 'dataApertura', label: 'Data apertura', type: 'date', required: true, showInList: true },
        { key: 'operatore', label: 'Operatore', type: 'text' },
        { key: 'documentiMancanti', label: 'Documenti mancanti', type: 'textarea', placeholder: 'Es. ricevute spese mediche, CU 2026…' },
        { key: 'compenso', label: 'Compenso', type: 'money', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['In attesa documenti', 'In lavorazione', 'Trasmessa', 'Chiusa'], default: 'In attesa documenti', showInList: true },
      ],
    },
    {
      key: 'incarichi-professionali',
      label: 'Incarico',
      labelPlural: 'Incarichi',
      icon: 'FileSignature',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'inizio',
      fields: [
        { key: 'titolo', label: 'Incarico', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'servizio', label: 'Servizio', type: 'select', options: ['Contabilità ordinaria', 'Contabilità semplificata', 'Regime forfettario', 'Paghe', 'Dichiarativi', 'Consulenza societaria'], showInList: true },
        { key: 'canoneMensile', label: 'Onorario mensile', type: 'money', showInList: true },
        { key: 'inizio', label: 'Data inizio', type: 'date' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Attivo', 'Sospeso', 'Cessato'], default: 'Attivo', showInList: true },
      ],
    },
    {
      key: 'documenti-ricevuti',
      label: 'Documento ricevuto',
      labelPlural: 'Documenti ricevuti',
      icon: 'Clipboard',
      titleField: 'descrizione',
      statusField: 'stato',
      dateField: 'dataRicezione',
      fields: [
        { key: 'descrizione', label: 'Descrizione', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'categoria', label: 'Categoria', type: 'select', options: ['Fatture e corrispettivi', 'Estratti conto', 'Spese detraibili', 'Buste paga', 'Contratti', 'Altro'], showInList: true },
        { key: 'dataRicezione', label: 'Data ricezione', type: 'date', required: true, showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Da registrare', 'Registrato', 'Archiviato'], default: 'Da registrare', showInList: true },
      ],
    },
  ],

  coreEntities: {
    clienti: {
      extraFields: [
        { key: 'regime', label: 'Regime fiscale', type: 'select', options: ['Persona fisica', 'Forfettario', 'Semplificato', 'Ordinario', 'Società di capitali'], showInList: true },
        { key: 'codiceAteco', label: 'Codice ATECO', type: 'text' },
      ],
    },
    appuntamenti: {
      extraFields: [
        { key: 'motivo', label: 'Motivo', type: 'select', options: ['Consegna documenti', 'Dichiarazione 730', 'Consulenza', 'Firma bilancio', 'ISEE'], showInList: true },
      ],
    },
  },

  agendaSources: [
    { entity: 'appuntamenti', dateField: 'data' },
    { entity: 'scadenze-fiscali', dateField: 'scadenza' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'scadenze-fiscali', label: 'Scadenzario' },
    { id: 'pratiche-caf' },
    { id: 'incarichi-professionali', label: 'Incarichi e onorari' },
    { id: 'documenti-ricevuti' },
    { id: 'clienti' },
    { id: 'appuntamenti', label: 'Appuntamenti' },
    { id: 'documenti', label: 'Parcelle e fatture' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'scadenze-7gg', title: 'Scadenze entro 7 giorni', type: 'kpi', entity: 'scadenze-fiscali', metric: 'count', filters: [{ field: 'scadenza', op: 'within', value: 7 }, { field: 'stato', op: 'neq', value: 'Trasmesso' }], icon: 'TriangleAlert' },
    { id: 'pratiche-aperte', title: 'Pratiche CAF aperte', type: 'kpi', entity: 'pratiche-caf', metric: 'count', filters: [{ field: 'stato', op: 'neq', value: 'Chiusa' }], icon: 'FolderOpen' },
    { id: 'app-oggi', title: 'Appuntamenti oggi', type: 'kpi', entity: 'appuntamenti', metric: 'count', filters: [{ field: 'data', op: 'today' }], icon: 'CalendarCheck' },
    { id: 'onorari-mensili', title: 'Onorari mensili ricorrenti', type: 'kpi', entity: 'incarichi-professionali', metric: 'sum', field: 'canoneMensile', format: 'money', filters: [{ field: 'stato', op: 'eq', value: 'Attivo' }], icon: 'Euro' },
    { id: 'prossime-scadenze', title: 'Prossime scadenze', type: 'list', entity: 'scadenze-fiscali', filters: [{ field: 'scadenza', op: 'future' }], sortBy: 'scadenza', limit: 6, span: 2 },
    { id: 'pratiche-tipo', title: 'Pratiche CAF per tipo', type: 'pie', entity: 'pratiche-caf', groupBy: 'tipoPratica', span: 2 },
    { id: 'scadenze-stato', title: 'Scadenze per stato', type: 'bar', entity: 'scadenze-fiscali', groupBy: 'stato', span: 2 },
    { id: 'documenti-da-registrare', title: 'Documenti da registrare', type: 'list', entity: 'documenti-ricevuti', filters: [{ field: 'stato', op: 'eq', value: 'Da registrare' }], sortBy: '-dataRicezione', limit: 6, span: 2 },
  ],

  documents: [
    { id: 'parcella', name: 'Parcella / fattura professionale', kind: 'parcella', prefix: 'PAR', vatRate: 22, defaultLines: [{ descrizione: 'Tenuta contabilità — trimestre', quantita: 1, prezzo: 450 }] },
    { id: 'lettera-incarico', name: 'Lettera di incarico', kind: 'contratto', prefix: 'INC', vatRate: 22, defaultNotes: 'Incarico annuale con rinnovo tacito salvo disdetta entro il 30 novembre.', defaultLines: [{ descrizione: 'Onorario mensile contabilità', quantita: 12, prezzo: 150 }] },
    { id: 'ricevuta-caf', name: 'Ricevuta pratica CAF', kind: 'ricevuta', prefix: 'CAF', vatRate: 22, defaultLines: [{ descrizione: 'Compilazione e invio modello 730', quantita: 1, prezzo: 60 }] },
    { id: 'preventivo', name: 'Preventivo servizi', kind: 'preventivo', prefix: 'PRV', vatRate: 22 },
  ],

  automations: [
    { id: 'scadenza-vicina', name: 'Scadenza fiscale vicina', description: 'Avvisa 7 giorni prima di ogni scadenza non ancora trasmessa.', enabled: true, trigger: { type: 'date.within', entity: 'scadenze-fiscali', field: 'scadenza', days: 7, filters: [{ field: 'stato', op: 'neq', value: 'Trasmesso' }] }, action: { type: 'notify', message: 'Scadenza in arrivo: {{title}}', level: 'warning' } },
    { id: 'pratiche-ferme', name: 'Pratiche ferme per documenti', description: 'Segnala le pratiche CAF in attesa di documenti da più di 10 giorni.', enabled: true, trigger: { type: 'record.stale', entity: 'pratiche-caf', dateField: 'dataApertura', days: 10, filters: [{ field: 'stato', op: 'eq', value: 'In attesa documenti' }] }, action: { type: 'notify', message: 'Sollecitare i documenti: {{title}}', level: 'info' } },
    { id: 'nuovo-documento', name: 'Nuovo documento ricevuto', description: 'Notifica quando viene registrato un nuovo documento consegnato da un cliente.', enabled: false, trigger: { type: 'record.created', entity: 'documenti-ricevuti' }, action: { type: 'notify', message: 'Nuovo documento ricevuto: {{title}}', level: 'info' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Officina Meccanica Bassi srl', tipo: 'Azienda', email: 'amministrazione@officinabassi.example', telefono: '030 2233445', citta: 'Brescia', piva: '02345678901', regime: 'Società di capitali', codiceAteco: '45.20.10' },
      { id: 'c2', nome: 'Francesca Barbieri', tipo: 'Privato', email: 'francesca.barbieri@example.com', telefono: '338 1239876', citta: 'Brescia', regime: 'Forfettario', codiceAteco: '74.10.21' },
      { id: 'c3', nome: 'Luigi Pellegrini', tipo: 'Privato', email: 'luigi.pellegrini@example.com', telefono: '340 5566771', citta: 'Desenzano del Garda', regime: 'Persona fisica' },
      { id: 'c4', nome: 'Bar Pasticceria Centrale snc', tipo: 'Azienda', email: 'barcentrale@example.com', telefono: '030 9988776', citta: 'Rovato', piva: '03216549870', regime: 'Semplificato', codiceAteco: '56.30.00' },
      { id: 'c5', nome: 'Anna Ferri', tipo: 'Privato', telefono: '347 6655443', citta: 'Brescia', regime: 'Persona fisica' },
    ],
    'scadenze-fiscali': [
      { id: 's1', adempimento: 'F24 ritenute dipendenti', cliente: 'c1', tipo: 'F24', scadenza: day(2), importo: 3840, stato: 'Pronto' },
      { id: 's2', adempimento: 'Liquidazione IVA mensile', cliente: 'c1', tipo: 'Liquidazione IVA', scadenza: day(2), importo: 5210, stato: 'In lavorazione' },
      { id: 's3', adempimento: 'Saldo IMU seconda casa', cliente: 'c3', tipo: 'IMU', scadenza: day(5), importo: 612, stato: 'Da fare' },
      { id: 's4', adempimento: 'Acconto imposte forfettario', cliente: 'c2', tipo: 'F24', scadenza: day(-6), importo: 1450, stato: 'Trasmesso' },
      { id: 's5', adempimento: 'Liquidazione IVA trimestrale', cliente: 'c4', tipo: 'Liquidazione IVA', scadenza: day(20), importo: 2380, stato: 'Da fare' },
      { id: 's6', adempimento: 'Invio Certificazioni Uniche', cliente: 'c1', tipo: 'Certificazione Unica', scadenza: day(60), stato: 'Da fare' },
      { id: 's7', adempimento: 'Deposito bilancio d\'esercizio', cliente: 'c1', tipo: 'Bilancio', scadenza: day(120), stato: 'Da fare' },
    ],
    'pratiche-caf': [
      { id: 'p1', titolo: 'ISEE 2027 — Ferri', cliente: 'c5', tipoPratica: 'ISEE', dataApertura: day(-14), operatore: 'Monica', documentiMancanti: 'Giacenza media conti correnti, targa auto', compenso: 0, stato: 'In attesa documenti' },
      { id: 'p2', titolo: '730 integrativo — Pellegrini', cliente: 'c3', tipoPratica: '730', dataApertura: day(-5), operatore: 'Monica', compenso: 45, stato: 'In lavorazione' },
      { id: 'p3', titolo: 'Successione — Pellegrini', cliente: 'c3', tipoPratica: 'Successione', dataApertura: day(-30), operatore: 'Dott. Rossi', documentiMancanti: 'Visure catastali aggiornate', compenso: 650, stato: 'In attesa documenti' },
      { id: 'p4', titolo: 'Registrazione contratto affitto — Ferri', cliente: 'c5', tipoPratica: 'Contratto di locazione', dataApertura: day(-3), operatore: 'Monica', compenso: 80, stato: 'Trasmessa' },
      { id: 'p5', titolo: 'Bonus ristrutturazione — Barbieri', cliente: 'c2', tipoPratica: 'Bonus e agevolazioni', dataApertura: day(-45), operatore: 'Dott. Rossi', compenso: 120, stato: 'Chiusa' },
      { id: 'p6', titolo: 'RED pensionato — Ferri', cliente: 'c5', tipoPratica: 'RED', dataApertura: day(-1), operatore: 'Monica', compenso: 0, stato: 'In lavorazione' },
    ],
    'incarichi-professionali': [
      { id: 'i1', titolo: 'Contabilità e bilancio — Officina Bassi', cliente: 'c1', servizio: 'Contabilità ordinaria', canoneMensile: 380, inizio: day(-900), stato: 'Attivo' },
      { id: 'i2', titolo: 'Paghe 6 dipendenti — Officina Bassi', cliente: 'c1', servizio: 'Paghe', canoneMensile: 150, inizio: day(-900), stato: 'Attivo' },
      { id: 'i3', titolo: 'Forfettario — Barbieri', cliente: 'c2', servizio: 'Regime forfettario', canoneMensile: 60, inizio: day(-400), stato: 'Attivo' },
      { id: 'i4', titolo: 'Contabilità semplificata — Bar Centrale', cliente: 'c4', servizio: 'Contabilità semplificata', canoneMensile: 160, inizio: day(-700), stato: 'Attivo' },
      { id: 'i5', titolo: 'Dichiarativi — Pellegrini', cliente: 'c3', servizio: 'Dichiarativi', canoneMensile: 15, inizio: day(-1200), stato: 'Sospeso' },
    ],
    'documenti-ricevuti': [
      { id: 'r1', descrizione: 'Fatture acquisto novembre', cliente: 'c1', categoria: 'Fatture e corrispettivi', dataRicezione: day(0), stato: 'Da registrare' },
      { id: 'r2', descrizione: 'Corrispettivi giornalieri novembre', cliente: 'c4', categoria: 'Fatture e corrispettivi', dataRicezione: day(-1), stato: 'Da registrare' },
      { id: 'r3', descrizione: 'Estratto conto banca ottobre', cliente: 'c1', categoria: 'Estratti conto', dataRicezione: day(-8), stato: 'Registrato' },
      { id: 'r4', descrizione: 'Scontrini farmacia e visite', cliente: 'c3', categoria: 'Spese detraibili', dataRicezione: day(-4), stato: 'Archiviato' },
      { id: 'r5', descrizione: 'Contratto di locazione firmato', cliente: 'c5', categoria: 'Contratti', dataRicezione: day(-3), stato: 'Archiviato' },
      { id: 'r6', descrizione: 'Fatture emesse novembre', cliente: 'c2', categoria: 'Fatture e corrispettivi', dataRicezione: day(-2), stato: 'Da registrare' },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Consegna documenti — Bar Centrale', cliente: 'c4', data: at(0, '09:30'), durata: 30, operatore: 'Dott. Rossi', stato: 'Completato', motivo: 'Consegna documenti' },
      { id: 'a2', titolo: 'ISEE — Ferri', cliente: 'c5', data: at(0, '11:00'), durata: 45, operatore: 'Monica', stato: 'Confermato', motivo: 'ISEE' },
      { id: 'a3', titolo: 'Consulenza apertura P.IVA — Barbieri', cliente: 'c2', data: at(0, '15:00'), durata: 60, operatore: 'Dott. Rossi', stato: 'Confermato', motivo: 'Consulenza' },
      { id: 'a4', titolo: 'Successione — Pellegrini', cliente: 'c3', data: at(0, '17:00'), durata: 60, operatore: 'Dott. Rossi', stato: 'In attesa', motivo: 'Consulenza' },
      { id: 'a5', titolo: 'Firma F24 — Officina Bassi', cliente: 'c1', data: at(1, '10:00'), durata: 30, operatore: 'Dott. Rossi', stato: 'Confermato', motivo: 'Consegna documenti' },
      { id: 'a6', titolo: 'Revisione bilancio provvisorio — Officina Bassi', cliente: 'c1', data: at(6, '14:30'), durata: 90, operatore: 'Dott. Rossi', stato: 'Confermato', motivo: 'Firma bilancio' },
    ],
    documenti: [
      { id: 'd1', numero: 'PAR-2026-001', tipo: 'parcella', template: 'parcella', cliente: 'c1', data: day(-5), stato: 'Inviato', iva: 22, righe: [{ descrizione: 'Tenuta contabilità ordinaria — novembre', quantita: 1, prezzo: 380 }, { descrizione: 'Elaborazione cedolini', quantita: 6, prezzo: 25 }] },
      { id: 'd2', numero: 'CAF-2026-001', tipo: 'ricevuta', template: 'ricevuta-caf', cliente: 'c5', data: day(-3), stato: 'Pagato', iva: 22, righe: [{ descrizione: 'Registrazione contratto di locazione', quantita: 1, prezzo: 80 }] },
      { id: 'd3', numero: 'INC-2026-001', tipo: 'contratto', template: 'lettera-incarico', cliente: 'c2', data: day(-20), stato: 'Accettato', iva: 22, righe: [{ descrizione: 'Onorario mensile regime forfettario', quantita: 12, prezzo: 60 }] },
    ],
  }),
});
