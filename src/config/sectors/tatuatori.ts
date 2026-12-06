import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 🖋️ Studi di tatuaggi e piercing — progetti, consensi, materiali e gioielli.
 */
export default defineSector({
  id: 'tatuatori',
  name: 'Studi di tatuaggi e piercing',
  emoji: '🖋️',
  family: 'creativi-eventi',
  description: 'Studi di tatuaggio e piercing: progetti dei clienti, sedute in agenda, consensi firmati, materiali con scadenza e gioielli.',
  accent: '#18181b',

  entities: [
    {
      key: 'progetti-tatuaggio',
      label: 'Progetto',
      labelPlural: 'Progetti tatuaggio',
      icon: 'PenTool',
      titleField: 'titolo',
      statusField: 'stato',
      fields: [
        { key: 'titolo', label: 'Progetto', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'artista', label: 'Artista', type: 'select', options: ['Marta', 'Diego', 'Kenji'], showInList: true },
        { key: 'stile', label: 'Stile', type: 'select', options: ['Realistico', 'Old school', 'Fine line', 'Blackwork', 'Lettering', 'Giapponese'], showInList: true },
        { key: 'zona', label: 'Zona del corpo', type: 'text' },
        { key: 'dimensione', label: 'Dimensione', type: 'number', unit: 'cm' },
        { key: 'sedutePreviste', label: 'Sedute previste', type: 'number' },
        { key: 'preventivo', label: 'Preventivo', type: 'money', showInList: true },
        { key: 'acconto', label: 'Acconto versato', type: 'money' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Bozza', 'Disegno approvato', 'In corso', 'Completato'], default: 'Bozza', showInList: true },
        { key: 'note', label: 'Note sul disegno', type: 'textarea' },
      ],
    },
    {
      key: 'consensi-tatuaggio',
      label: 'Consenso informato',
      labelPlural: 'Consensi informati',
      icon: 'FileSignature',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'titolo', label: 'Consenso', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'trattamento', label: 'Trattamento', type: 'select', options: ['Tatuaggio', 'Piercing', 'Ritocco'], showInList: true },
        { key: 'data', label: 'Data', type: 'date', required: true, showInList: true },
        { key: 'maggiorenne', label: 'Maggiorenne', type: 'boolean', default: true },
        { key: 'documentoVerificato', label: 'Documento verificato', type: 'boolean' },
        { key: 'allergie', label: 'Allergie / patologie dichiarate', type: 'text' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Da firmare', 'Firmato'], default: 'Da firmare', showInList: true },
      ],
    },
    {
      key: 'materiali-studio',
      label: 'Materiale',
      labelPlural: 'Materiali e inchiostri',
      icon: 'Droplets',
      titleField: 'nome',
      dateField: 'scadenza',
      fields: [
        { key: 'nome', label: 'Materiale', type: 'text', required: true, showInList: true },
        { key: 'categoria', label: 'Categoria', type: 'select', options: ['Inchiostri', 'Aghi e cartucce', 'Monouso', 'Igiene', 'Aftercare'], showInList: true },
        { key: 'lotto', label: 'Lotto', type: 'text' },
        { key: 'scadenza', label: 'Scadenza', type: 'date', showInList: true },
        { key: 'quantita', label: 'Giacenza', type: 'number', unit: 'pz', showInList: true },
        { key: 'scortaMinima', label: 'Scorta minima', type: 'number', unit: 'pz' },
      ],
    },
    {
      key: 'gioielli-piercing',
      label: 'Gioiello',
      labelPlural: 'Gioielli piercing',
      icon: 'Sparkles',
      titleField: 'nome',
      fields: [
        { key: 'nome', label: 'Gioiello', type: 'text', required: true, showInList: true },
        { key: 'tipo', label: 'Tipo', type: 'select', options: ['Labret', 'Anello', 'Barbell', 'Banana', 'Nostril'], showInList: true },
        { key: 'materiale', label: 'Materiale', type: 'select', options: ['Titanio implantare', 'Acciaio chirurgico', 'Oro 18 kt', 'Bioplast'], showInList: true },
        { key: 'misura', label: 'Misura', type: 'text', placeholder: 'Es. 1,2 × 8 mm' },
        { key: 'quantita', label: 'Giacenza', type: 'number', unit: 'pz', showInList: true },
        { key: 'prezzo', label: 'Prezzo', type: 'money', showInList: true },
      ],
    },
  ],

  coreEntities: {
    appuntamenti: {
      label: 'Seduta',
      labelPlural: 'Sedute',
      extraFields: [
        { key: 'tipoSeduta', label: 'Tipo', type: 'select', options: ['Consulenza', 'Tatuaggio', 'Piercing', 'Ritocco'], default: 'Tatuaggio', showInList: true },
        { key: 'progetto', label: 'Progetto', type: 'relation', relation: 'progetti-tatuaggio' },
      ],
    },
  },

  agendaSources: [
    { entity: 'appuntamenti', dateField: 'data' },
    { entity: 'consensi-tatuaggio', dateField: 'data' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'appuntamenti', label: 'Sedute' },
    { id: 'progetti-tatuaggio', label: 'Progetti' },
    { id: 'consensi-tatuaggio' },
    { id: 'materiali-studio' },
    { id: 'gioielli-piercing' },
    { id: 'clienti' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'sedute-oggi', title: 'Sedute oggi', type: 'kpi', entity: 'appuntamenti', metric: 'count', filters: [{ field: 'data', op: 'today' }], icon: 'CalendarCheck' },
    { id: 'progetti-corso', title: 'Progetti in corso', type: 'kpi', entity: 'progetti-tatuaggio', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'In corso' }], icon: 'PenTool' },
    { id: 'consensi-da-firmare', title: 'Consensi da firmare', type: 'kpi', entity: 'consensi-tatuaggio', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'Da firmare' }], icon: 'FileSignature' },
    { id: 'acconti', title: 'Acconti incassati', type: 'kpi', entity: 'progetti-tatuaggio', metric: 'sum', field: 'acconto', format: 'money', filters: [{ field: 'stato', op: 'neq', value: 'Completato' }], icon: 'Euro' },
    { id: 'prossime-sedute', title: 'Prossime sedute', type: 'list', entity: 'appuntamenti', filters: [{ field: 'data', op: 'future' }], sortBy: 'data', limit: 6, span: 2 },
    { id: 'progetti-stile', title: 'Progetti per stile', type: 'pie', entity: 'progetti-tatuaggio', groupBy: 'stile', span: 2 },
    { id: 'progetti-artista', title: 'Progetti per artista', type: 'bar', entity: 'progetti-tatuaggio', groupBy: 'artista', span: 2 },
    { id: 'materiali-scadenza', title: 'Materiali in scadenza', type: 'list', entity: 'materiali-studio', filters: [{ field: 'scadenza', op: 'within', value: 90 }], sortBy: 'scadenza', limit: 6, span: 2 },
  ],

  documents: [
    { id: 'ricevuta', name: 'Ricevuta seduta', kind: 'ricevuta', prefix: 'RIC', vatRate: 22, defaultLines: [{ descrizione: 'Seduta tatuaggio (ore)', quantita: 2, prezzo: 100 }] },
    { id: 'preventivo-tatuaggio', name: 'Preventivo tatuaggio', kind: 'preventivo', prefix: 'PRV', vatRate: 22, defaultNotes: 'Acconto del 30% alla conferma del disegno, non rimborsabile.', defaultLines: [{ descrizione: 'Progettazione disegno', quantita: 1, prezzo: 80 }, { descrizione: 'Seduta tatuaggio (ore)', quantita: 3, prezzo: 100 }] },
    { id: 'scheda-consenso', name: 'Scheda consenso e cura', kind: 'scheda', prefix: 'CONS', defaultNotes: 'Il cliente dichiara di essere maggiorenne e di aver ricevuto le istruzioni per la cura del tatuaggio o del piercing.' },
  ],

  automations: [
    { id: 'scorta-materiali', name: 'Materiale in esaurimento', description: 'Avvisa quando un materiale scende sotto la scorta minima.', enabled: true, trigger: { type: 'threshold.below', entity: 'materiali-studio', field: 'quantita', thresholdField: 'scortaMinima' }, action: { type: 'notify', message: 'Riordinare: {{title}}', level: 'warning' } },
    { id: 'scadenza-materiali', name: 'Materiale in scadenza', description: 'Avvisa 30 giorni prima della scadenza di inchiostri e materiali sterili.', enabled: true, trigger: { type: 'date.within', entity: 'materiali-studio', field: 'scadenza', days: 30 }, action: { type: 'notify', message: 'In scadenza: {{title}}', level: 'warning' } },
    { id: 'disegno-approvato', name: 'Disegno approvato', description: 'Ricorda di fissare la prima seduta quando il cliente approva il disegno.', enabled: false, trigger: { type: 'field.equals', entity: 'progetti-tatuaggio', field: 'stato', value: 'Disegno approvato' }, action: { type: 'notify', message: 'Fissare la prima seduta: {{title}}', level: 'info' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Giulia Marino', tipo: 'Privato', email: 'giulia.marino@example.com', telefono: '333 9081726', citta: 'Roma' },
      { id: 'c2', nome: 'Simone Greco', tipo: 'Privato', email: 'simone.greco@example.com', telefono: '347 6655443', citta: 'Roma' },
      { id: 'c3', nome: 'Federica Colombo', tipo: 'Privato', telefono: '320 1122339', citta: 'Fiumicino' },
      { id: 'c4', nome: 'Andrea Gallo', tipo: 'Privato', email: 'andrea.gallo@example.com', telefono: '339 4433221', citta: 'Tivoli' },
      { id: 'c5', nome: 'Irene Fontana', tipo: 'Privato', email: 'irene.fontana@example.com', telefono: '328 5544332', citta: 'Roma' },
    ],
    'progetti-tatuaggio': [
      { id: 'p1', titolo: 'Manica giapponese con koi', cliente: 'c2', artista: 'Kenji', stile: 'Giapponese', zona: 'Braccio destro', dimensione: 60, sedutePreviste: 6, preventivo: 1800, acconto: 300, stato: 'In corso' },
      { id: 'p2', titolo: 'Rametto di ulivo fine line', cliente: 'c1', artista: 'Marta', stile: 'Fine line', zona: 'Avambraccio interno', dimensione: 12, sedutePreviste: 1, preventivo: 150, acconto: 50, stato: 'Disegno approvato' },
      { id: 'p3', titolo: 'Ritratto del cane', cliente: 'c4', artista: 'Diego', stile: 'Realistico', zona: 'Polpaccio', dimensione: 18, sedutePreviste: 2, preventivo: 550, acconto: 150, stato: 'In corso' },
      { id: 'p4', titolo: 'Rondine old school', cliente: 'c3', artista: 'Diego', stile: 'Old school', zona: 'Clavicola', dimensione: 10, sedutePreviste: 1, preventivo: 180, acconto: 50, stato: 'Completato' },
      { id: 'p5', titolo: 'Scritta data di nascita', cliente: 'c5', artista: 'Marta', stile: 'Lettering', zona: 'Costole', dimensione: 8, sedutePreviste: 1, preventivo: 100, stato: 'Bozza' },
      { id: 'p6', titolo: 'Mandala blackwork schiena', cliente: 'c2', artista: 'Kenji', stile: 'Blackwork', zona: 'Schiena', dimensione: 35, sedutePreviste: 3, preventivo: 900, acconto: 200, stato: 'Bozza', note: 'In attesa di fine manica.' },
    ],
    'consensi-tatuaggio': [
      { id: 'k1', titolo: 'Consenso Simone Greco — manica', cliente: 'c2', trattamento: 'Tatuaggio', data: day(-30), maggiorenne: true, documentoVerificato: true, allergie: 'Nessuna', stato: 'Firmato' },
      { id: 'k2', titolo: 'Consenso Andrea Gallo — ritratto', cliente: 'c4', trattamento: 'Tatuaggio', data: day(-7), maggiorenne: true, documentoVerificato: true, allergie: 'Lattice', stato: 'Firmato' },
      { id: 'k3', titolo: 'Consenso Giulia Marino — fine line', cliente: 'c1', trattamento: 'Tatuaggio', data: day(0), maggiorenne: true, documentoVerificato: false, stato: 'Da firmare' },
      { id: 'k4', titolo: 'Consenso Irene Fontana — piercing helix', cliente: 'c5', trattamento: 'Piercing', data: day(0), maggiorenne: true, documentoVerificato: true, allergie: 'Nichel', stato: 'Da firmare' },
      { id: 'k5', titolo: 'Consenso Federica Colombo — rondine', cliente: 'c3', trattamento: 'Tatuaggio', data: day(-20), maggiorenne: true, documentoVerificato: true, allergie: 'Nessuna', stato: 'Firmato' },
    ],
    'materiali-studio': [
      { id: 'm1', nome: 'Inchiostro nero linea 120 ml', categoria: 'Inchiostri', lotto: 'NL-2411', scadenza: day(20), quantita: 3, scortaMinima: 2 },
      { id: 'm2', nome: 'Set colori base 12 pz', categoria: 'Inchiostri', lotto: 'CB-2502', scadenza: day(180), quantita: 2, scortaMinima: 1 },
      { id: 'm3', nome: 'Cartucce 3RL', categoria: 'Aghi e cartucce', lotto: 'RL3-118', scadenza: day(400), quantita: 40, scortaMinima: 60 },
      { id: 'm4', nome: 'Cartucce 9RM', categoria: 'Aghi e cartucce', lotto: 'RM9-077', scadenza: day(60), quantita: 80, scortaMinima: 40 },
      { id: 'm5', nome: 'Guanti nitrile M (100 pz)', categoria: 'Monouso', scadenza: day(500), quantita: 6, scortaMinima: 4 },
      { id: 'm6', nome: 'Pellicola protettiva', categoria: 'Aftercare', lotto: 'PP-31', scadenza: day(75), quantita: 15, scortaMinima: 10 },
      { id: 'm7', nome: 'Disinfettante cutaneo 1 L', categoria: 'Igiene', lotto: 'DC-904', scadenza: day(45), quantita: 2, scortaMinima: 3 },
    ],
    'gioielli-piercing': [
      { id: 'j1', nome: 'Labret titanio sfera 3 mm', tipo: 'Labret', materiale: 'Titanio implantare', misura: '1,2 × 8 mm', quantita: 25, prezzo: 25 },
      { id: 'j2', nome: 'Anello segmento clicker', tipo: 'Anello', materiale: 'Titanio implantare', misura: '1,2 × 8 mm', quantita: 12, prezzo: 35 },
      { id: 'j3', nome: 'Barbell lingua', tipo: 'Barbell', materiale: 'Acciaio chirurgico', misura: '1,6 × 16 mm', quantita: 10, prezzo: 18 },
      { id: 'j4', nome: 'Banana ombelico con zircone', tipo: 'Banana', materiale: 'Titanio implantare', misura: '1,6 × 10 mm', quantita: 8, prezzo: 30 },
      { id: 'j5', nome: 'Nostril oro', tipo: 'Nostril', materiale: 'Oro 18 kt', misura: '0,8 × 6 mm', quantita: 4, prezzo: 75 },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Manica koi, 3ª seduta — Greco', cliente: 'c2', tipoSeduta: 'Tatuaggio', progetto: 'p1', data: at(0, '10:00'), durata: 240, operatore: 'Kenji', stato: 'Confermato' },
      { id: 'a2', titolo: 'Rametto di ulivo — Marino', cliente: 'c1', tipoSeduta: 'Tatuaggio', progetto: 'p2', data: at(0, '14:30'), durata: 90, operatore: 'Marta', stato: 'Confermato' },
      { id: 'a3', titolo: 'Piercing helix — Fontana', cliente: 'c5', tipoSeduta: 'Piercing', data: at(0, '16:30'), durata: 30, operatore: 'Marta', stato: 'Confermato' },
      { id: 'a4', titolo: 'Consulenza lettering — Fontana', cliente: 'c5', tipoSeduta: 'Consulenza', progetto: 'p5', data: at(0, '17:15'), durata: 30, operatore: 'Marta', stato: 'In attesa' },
      { id: 'a5', titolo: 'Ritratto cane, 2ª seduta — Gallo', cliente: 'c4', tipoSeduta: 'Tatuaggio', progetto: 'p3', data: at(3, '11:00'), durata: 180, operatore: 'Diego', stato: 'Confermato' },
      { id: 'a6', titolo: 'Ritocco rondine — Colombo', cliente: 'c3', tipoSeduta: 'Ritocco', progetto: 'p4', data: at(9, '15:00'), durata: 45, operatore: 'Diego', stato: 'Confermato' },
      { id: 'a7', titolo: 'Manica koi, 4ª seduta — Greco', cliente: 'c2', tipoSeduta: 'Tatuaggio', progetto: 'p1', data: at(14, '10:00'), durata: 240, operatore: 'Kenji', stato: 'In attesa' },
    ],
    documenti: [
      { id: 'd1', numero: 'RIC-2026-001', tipo: 'ricevuta', template: 'ricevuta', cliente: 'c3', data: day(-20), stato: 'Pagato', iva: 22, righe: [{ descrizione: 'Tatuaggio rondine old school', quantita: 1, prezzo: 180 }] },
      { id: 'd2', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-tatuaggio', cliente: 'c2', data: day(-6), stato: 'Inviato', iva: 22, righe: [{ descrizione: 'Progettazione mandala', quantita: 1, prezzo: 120 }, { descrizione: 'Seduta tatuaggio (ore)', quantita: 8, prezzo: 100 }] },
      { id: 'd3', numero: 'RIC-2026-002', tipo: 'ricevuta', template: 'ricevuta', cliente: 'c4', data: day(-7), stato: 'Pagato', iva: 22, righe: [{ descrizione: 'Acconto ritratto realistico', quantita: 1, prezzo: 150 }] },
    ],
  }),
});
