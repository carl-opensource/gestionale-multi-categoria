import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 🏥 Studi medici / Professionali — pazienti, visite, pratiche, scadenze e documenti.
 */
export default defineSector({
  id: 'studi-medici',
  name: 'Studi medici / Professionali',
  emoji: '🏥',
  family: 'benessere-salute',
  description: 'Studi medici, dentistici e professionali: anagrafica pazienti, visite, pratiche, scadenze e documentazione.',
  accent: '#0891b2',

  entities: [
    {
      key: 'visite',
      label: 'Visita',
      labelPlural: 'Visite',
      icon: 'Stethoscope',
      titleField: 'motivo',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'motivo', label: 'Motivo / Prestazione', type: 'text', required: true, showInList: true },
        { key: 'paziente', label: 'Paziente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'data', label: 'Data e ora', type: 'datetime', required: true, showInList: true },
        { key: 'tipo', label: 'Tipo', type: 'select', options: ['Prima visita', 'Controllo', 'Urgenza', 'Certificato'], showInList: true },
        { key: 'diagnosi', label: 'Diagnosi / Note cliniche', type: 'textarea' },
        { key: 'tariffa', label: 'Tariffa', type: 'money', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Programmata', 'In corso', 'Eseguita', 'Annullata'], default: 'Programmata', showInList: true },
      ],
    },
    {
      key: 'pratiche',
      label: 'Pratica',
      labelPlural: 'Pratiche',
      icon: 'FolderOpen',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'apertura',
      fields: [
        { key: 'titolo', label: 'Pratica', type: 'text', required: true, showInList: true },
        { key: 'paziente', label: 'Paziente', type: 'relation', relation: 'clienti', showInList: true },
        { key: 'categoria', label: 'Categoria', type: 'select', options: ['Cartella clinica', 'Assicurazione', 'Invalidità / INPS', 'Piano terapeutico', 'Amministrativa'], showInList: true },
        { key: 'apertura', label: 'Apertura', type: 'date', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Aperta', 'In lavorazione', 'In attesa documenti', 'Chiusa'], default: 'Aperta', showInList: true },
        { key: 'note', label: 'Note', type: 'textarea' },
      ],
    },
    {
      key: 'scadenze',
      label: 'Scadenza',
      labelPlural: 'Scadenze',
      icon: 'Clock',
      titleField: 'descrizione',
      statusField: 'stato',
      dateField: 'scadenza',
      fields: [
        { key: 'descrizione', label: 'Descrizione', type: 'text', required: true, showInList: true },
        { key: 'tipo', label: 'Tipo', type: 'select', options: ['Richiamo paziente', 'Rinnovo certificato', 'Adempimento fiscale', 'Formazione ECM', 'Rinnovo polizza'], showInList: true },
        { key: 'scadenza', label: 'Scadenza', type: 'date', required: true, showInList: true },
        { key: 'paziente', label: 'Paziente (se applicabile)', type: 'relation', relation: 'clienti' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Da fare', 'In corso', 'Completata'], default: 'Da fare', showInList: true },
      ],
    },
    {
      key: 'documenti-clinici',
      label: 'Documento clinico',
      labelPlural: 'Documenti clinici',
      icon: 'FileSignature',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'titolo', label: 'Documento', type: 'text', required: true, showInList: true },
        { key: 'paziente', label: 'Paziente', type: 'relation', relation: 'clienti', showInList: true },
        { key: 'tipo', label: 'Tipo', type: 'select', options: ['Referto', 'Consenso informato', 'Certificato', 'Prescrizione', 'Esame esterno'], showInList: true },
        { key: 'data', label: 'Data', type: 'date', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Da firmare', 'Firmato', 'Archiviato'], default: 'Da firmare', showInList: true },
      ],
    },
  ],

  coreEntities: {
    clienti: {
      label: 'Paziente',
      labelPlural: 'Pazienti',
      extraFields: [
        { key: 'dataNascita', label: 'Data di nascita', type: 'date' },
        { key: 'codiceFiscale', label: 'Codice fiscale', type: 'text' },
        { key: 'medicoCurante', label: 'Medico curante', type: 'text' },
      ],
    },
  },

  agendaSources: [
    { entity: 'visite', dateField: 'data' },
    { entity: 'appuntamenti', dateField: 'data' },
    { entity: 'scadenze', dateField: 'scadenza' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'visite' },
    { id: 'pratiche' },
    { id: 'scadenze' },
    { id: 'documenti-clinici' },
    { id: 'clienti' },
    { id: 'documenti', label: 'Parcelle & Fatture' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'visite-oggi', title: 'Visite oggi', type: 'kpi', entity: 'visite', metric: 'count', filters: [{ field: 'data', op: 'today' }], icon: 'Stethoscope' },
    { id: 'pazienti-tot', title: 'Pazienti in anagrafica', type: 'kpi', entity: 'clienti', metric: 'count', icon: 'Users' },
    { id: 'pratiche-aperte', title: 'Pratiche aperte', type: 'kpi', entity: 'pratiche', metric: 'count', filters: [{ field: 'stato', op: 'neq', value: 'Chiusa' }], icon: 'FolderOpen' },
    { id: 'fatturato-visite', title: 'Visite eseguite (mese)', type: 'kpi', entity: 'visite', metric: 'sum', field: 'tariffa', format: 'money', filters: [{ field: 'stato', op: 'eq', value: 'Eseguita' }, { field: 'data', op: 'thisMonth' }], icon: 'Euro' },
    { id: 'prossime-visite', title: 'Prossime visite', type: 'list', entity: 'visite', filters: [{ field: 'data', op: 'future' }], sortBy: 'data', limit: 6, span: 2 },
    { id: 'scadenze-vicine', title: 'Scadenze da gestire', type: 'list', entity: 'scadenze', filters: [{ field: 'stato', op: 'neq', value: 'Completata' }], sortBy: 'scadenza', limit: 6, span: 2 },
    { id: 'pratiche-categoria', title: 'Pratiche per categoria', type: 'pie', entity: 'pratiche', groupBy: 'categoria', span: 2 },
    { id: 'visite-tipo', title: 'Visite per tipo', type: 'bar', entity: 'visite', groupBy: 'tipo', span: 2 },
  ],

  documents: [
    { id: 'parcella', name: 'Parcella prestazione sanitaria', kind: 'parcella', prefix: 'PAR', vatRate: 0, defaultNotes: 'Prestazione sanitaria esente IVA ai sensi dell\'art. 10 DPR 633/72.', defaultLines: [{ descrizione: 'Visita specialistica', quantita: 1, prezzo: 90 }] },
    { id: 'fattura', name: 'Fattura', kind: 'fattura', prefix: 'FT', vatRate: 22 },
    { id: 'preventivo-cure', name: 'Preventivo piano di cura', kind: 'preventivo', prefix: 'PRV', vatRate: 0 },
    { id: 'scheda-paziente', name: 'Scheda paziente', kind: 'scheda', prefix: 'SCH', vatRate: 0 },
  ],

  automations: [
    { id: 'scadenze-7gg', name: 'Scadenze in arrivo', description: 'Avvisa 7 giorni prima di ogni scadenza non completata.', enabled: true, trigger: { type: 'date.within', entity: 'scadenze', field: 'scadenza', days: 7, filters: [{ field: 'stato', op: 'neq', value: 'Completata' }] }, action: { type: 'notify', message: 'Scadenza: {{title}} il {{field:scadenza}}', level: 'warning' } },
    { id: 'documenti-da-firmare', name: 'Documento da firmare', description: 'Notifica quando un documento clinico richiede la firma.', enabled: true, trigger: { type: 'field.equals', entity: 'documenti-clinici', field: 'stato', value: 'Da firmare' }, action: { type: 'notify', message: 'Documento da firmare: {{title}}', level: 'info' } },
    { id: 'nuova-pratica', name: 'Nuova pratica', description: 'Notifica ad ogni nuova pratica aperta.', enabled: false, trigger: { type: 'record.created', entity: 'pratiche' }, action: { type: 'notify', message: 'Nuova pratica: {{title}}', level: 'info' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Anna Colombo', tipo: 'Privato', email: 'anna.colombo@example.com', telefono: '333 6001001', citta: 'Milano', dataNascita: '1978-04-12', codiceFiscale: 'CLMNNA78D52F205X', medicoCurante: 'Dott. Pini' },
      { id: 'c2', nome: 'Giorgio Fontana', tipo: 'Privato', email: 'giorgio.fontana@example.com', telefono: '347 6002002', citta: 'Monza', dataNascita: '1955-11-03', codiceFiscale: 'FNTGRG55S03F704Y', medicoCurante: 'Dott.ssa Valli' },
      { id: 'c3', nome: 'Martina Sala', tipo: 'Privato', telefono: '320 6003003', citta: 'Milano', dataNascita: '1992-07-25', codiceFiscale: 'SLAMTN92L65F205Z', medicoCurante: 'Dott. Pini' },
      { id: 'c4', nome: 'Paolo Bernardi', tipo: 'Privato', email: 'paolo.bernardi@example.com', telefono: '339 6004004', citta: 'Sesto San Giovanni', dataNascita: '1969-01-30', codiceFiscale: 'BRNPLA69A30I690W', medicoCurante: 'Dott.ssa Valli' },
      { id: 'c5', nome: 'Azienda Meccanica Lombarda', tipo: 'Azienda', email: 'hr@meccanicalombarda.example', telefono: '02 5550123', citta: 'Milano', piva: '07788990011' },
    ],
    visite: [
      { id: 'v1', motivo: 'Controllo pressione e ECG', paziente: 'c2', data: at(0, '09:00'), tipo: 'Controllo', tariffa: 80, stato: 'Eseguita', diagnosi: 'Valori nella norma, proseguire terapia.' },
      { id: 'v2', motivo: 'Visita cardiologica', paziente: 'c4', data: at(0, '10:30'), tipo: 'Prima visita', tariffa: 120, stato: 'In corso' },
      { id: 'v3', motivo: 'Certificato idoneità sportiva', paziente: 'c3', data: at(0, '15:00'), tipo: 'Certificato', tariffa: 50, stato: 'Programmata' },
      { id: 'v4', motivo: 'Controllo post-intervento', paziente: 'c1', data: at(2, '11:00'), tipo: 'Controllo', tariffa: 70, stato: 'Programmata' },
      { id: 'v5', motivo: 'Visita per dolore toracico', paziente: 'c4', data: at(-3, '18:20'), tipo: 'Urgenza', tariffa: 150, stato: 'Eseguita', diagnosi: 'Escluse cause cardiache, richiesti esami.' },
      { id: 'v6', motivo: 'Idoneità lavorativa dipendenti', paziente: 'c5', data: at(5, '09:30'), tipo: 'Certificato', tariffa: 400, stato: 'Programmata' },
      { id: 'v7', motivo: 'Prima visita', paziente: 'c1', data: at(-10, '16:00'), tipo: 'Prima visita', tariffa: 110, stato: 'Eseguita' },
    ],
    pratiche: [
      { id: 'p1', titolo: 'Cartella clinica Colombo', paziente: 'c1', categoria: 'Cartella clinica', apertura: day(-10), stato: 'In lavorazione' },
      { id: 'p2', titolo: 'Pratica rimborso assicurativo Fontana', paziente: 'c2', categoria: 'Assicurazione', apertura: day(-25), stato: 'In attesa documenti', note: 'Manca fattura esami ematici.' },
      { id: 'p3', titolo: 'Domanda invalidità civile Bernardi', paziente: 'c4', categoria: 'Invalidità / INPS', apertura: day(-40), stato: 'In lavorazione' },
      { id: 'p4', titolo: 'Piano terapeutico Sala', paziente: 'c3', categoria: 'Piano terapeutico', apertura: day(-5), stato: 'Aperta' },
      { id: 'p5', titolo: 'Convenzione medicina del lavoro', paziente: 'c5', categoria: 'Amministrativa', apertura: day(-60), stato: 'Chiusa' },
    ],
    scadenze: [
      { id: 's1', descrizione: 'Richiamo controllo annuale — Fontana', tipo: 'Richiamo paziente', scadenza: day(4), paziente: 'c2', stato: 'Da fare' },
      { id: 's2', descrizione: 'Rinnovo polizza RC professionale', tipo: 'Rinnovo polizza', scadenza: day(20), stato: 'Da fare' },
      { id: 's3', descrizione: 'Crediti ECM annuali', tipo: 'Formazione ECM', scadenza: day(45), stato: 'In corso' },
      { id: 's4', descrizione: 'Certificato idoneità — Sala (scadenza)', tipo: 'Rinnovo certificato', scadenza: day(6), paziente: 'c3', stato: 'Da fare' },
      { id: 's5', descrizione: 'Liquidazione IVA trimestrale', tipo: 'Adempimento fiscale', scadenza: day(-3), stato: 'Completata' },
    ],
    'documenti-clinici': [
      { id: 'k1', titolo: 'Referto ECG — Fontana', paziente: 'c2', tipo: 'Referto', data: day(0), stato: 'Firmato' },
      { id: 'k2', titolo: 'Consenso informato — Bernardi', paziente: 'c4', tipo: 'Consenso informato', data: day(0), stato: 'Da firmare' },
      { id: 'k3', titolo: 'Certificato sportivo — Sala', paziente: 'c3', tipo: 'Certificato', data: day(0), stato: 'Da firmare' },
      { id: 'k4', titolo: 'Esami ematici esterni — Colombo', paziente: 'c1', tipo: 'Esame esterno', data: day(-9), stato: 'Archiviato' },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Colloquio piano terapeutico', cliente: 'c3', data: at(1, '14:00'), durata: 30, operatore: 'Dott. Pini', stato: 'Confermato' },
      { id: 'a2', titolo: 'Consulto telefonico esiti esami', cliente: 'c1', data: at(3, '17:30'), durata: 15, operatore: 'Dott.ssa Valli', stato: 'In attesa' },
    ],
    documenti: [
      { id: 'd1', numero: 'PAR-2026-001', tipo: 'parcella', template: 'parcella', cliente: 'c2', data: day(0), stato: 'Pagato', iva: 0, righe: [{ descrizione: 'Controllo pressione e ECG', quantita: 1, prezzo: 80 }] },
      { id: 'd2', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura', cliente: 'c5', data: day(-14), stato: 'Inviato', iva: 22, righe: [{ descrizione: 'Convenzione annuale medicina del lavoro', quantita: 1, prezzo: 1800 }] },
      { id: 'd3', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-cure', cliente: 'c4', data: day(-4), stato: 'Bozza', iva: 0, righe: [{ descrizione: 'Ciclo di 6 sedute riabilitative', quantita: 6, prezzo: 45 }] },
    ],
  }),
});
