import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 🦷 Studi dentistici — pazienti, piani di cura, richiami, listino e materiali.
 */
export default defineSector({
  id: 'dentisti',
  name: 'Studi dentistici',
  emoji: '🦷',
  family: 'benessere-salute',
  description: 'Studi dentistici e odontoiatrici: agenda delle poltrone, piani di cura con preventivo, cartelle dei pazienti, richiami e scorte di materiale.',
  accent: '#0369a1',

  entities: [
    {
      key: 'trattamenti-dentali',
      label: 'Trattamento',
      labelPlural: 'Listino trattamenti',
      icon: 'Smile',
      titleField: 'nome',
      fields: [
        { key: 'nome', label: 'Trattamento', type: 'text', required: true, showInList: true },
        { key: 'categoria', label: 'Categoria', type: 'select', options: ['Igiene', 'Conservativa', 'Endodonzia', 'Protesi', 'Implantologia', 'Ortodonzia', 'Chirurgia'], showInList: true },
        { key: 'durata', label: 'Durata', type: 'number', unit: 'min', default: 30, showInList: true },
        { key: 'prezzo', label: 'Prezzo', type: 'money', required: true, showInList: true },
        { key: 'descrizione', label: 'Descrizione', type: 'textarea' },
      ],
    },
    {
      key: 'piani-cura-dentali',
      label: 'Piano di cura',
      labelPlural: 'Piani di cura',
      icon: 'ClipboardList',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'dataInizio',
      fields: [
        { key: 'titolo', label: 'Piano di cura', type: 'text', required: true, showInList: true },
        { key: 'paziente', label: 'Paziente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'dataInizio', label: 'Data proposta', type: 'date', required: true, showInList: true },
        { key: 'importoTotale', label: 'Importo totale', type: 'money', showInList: true },
        { key: 'avanzamento', label: 'Avanzamento', type: 'number', unit: '%', default: 0, showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Proposto', 'Accettato', 'In corso', 'Concluso', 'Rifiutato'], default: 'Proposto', showInList: true },
        { key: 'dettaglio', label: 'Dettaglio cure', type: 'textarea', placeholder: 'Es. 2.6 devitalizzazione + corona in zirconia…' },
      ],
    },
    {
      key: 'cartelle-odontoiatriche',
      label: 'Cartella clinica',
      labelPlural: 'Cartelle cliniche',
      icon: 'Stethoscope',
      titleField: 'titolo',
      dateField: 'prossimoRichiamo',
      fields: [
        { key: 'titolo', label: 'Cartella', type: 'text', required: true, showInList: true },
        { key: 'paziente', label: 'Paziente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'allergie', label: 'Allergie', type: 'text', showInList: true },
        { key: 'farmaci', label: 'Farmaci in uso', type: 'text' },
        { key: 'anamnesi', label: 'Anamnesi', type: 'textarea' },
        { key: 'ultimoControllo', label: 'Ultimo controllo', type: 'date', showInList: true },
        { key: 'prossimoRichiamo', label: 'Prossimo richiamo', type: 'date', showInList: true },
      ],
    },
    {
      key: 'materiali-studio-dentistico',
      label: 'Materiale',
      labelPlural: 'Materiali',
      icon: 'Package',
      titleField: 'nome',
      fields: [
        { key: 'nome', label: 'Materiale', type: 'text', required: true, showInList: true },
        { key: 'categoria', label: 'Categoria', type: 'select', options: ['Consumabili', 'Anestetici', 'Materiali da impronta', 'Compositi', 'Igiene e sterilizzazione'], showInList: true },
        { key: 'fornitore', label: 'Fornitore', type: 'text', showInList: true },
        { key: 'giacenza', label: 'Giacenza', type: 'number', unit: 'pz', showInList: true },
        { key: 'scortaMinima', label: 'Scorta minima', type: 'number', unit: 'pz' },
        { key: 'costo', label: 'Costo unitario', type: 'money' },
      ],
    },
  ],

  coreEntities: {
    clienti: { label: 'Paziente', labelPlural: 'Pazienti' },
    appuntamenti: {
      extraFields: [
        { key: 'trattamento', label: 'Trattamento', type: 'relation', relation: 'trattamenti-dentali', showInList: true },
        { key: 'poltrona', label: 'Poltrona', type: 'select', options: ['Poltrona 1', 'Poltrona 2', 'Sala igiene'], showInList: true },
      ],
    },
  },

  agendaSources: [
    { entity: 'appuntamenti', dateField: 'data' },
    { entity: 'cartelle-odontoiatriche', dateField: 'prossimoRichiamo' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'appuntamenti', label: 'Agenda poltrone' },
    { id: 'piani-cura-dentali' },
    { id: 'cartelle-odontoiatriche' },
    { id: 'trattamenti-dentali', label: 'Listino' },
    { id: 'materiali-studio-dentistico' },
    { id: 'clienti', label: 'Pazienti' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'app-oggi', title: 'Appuntamenti oggi', type: 'kpi', entity: 'appuntamenti', metric: 'count', filters: [{ field: 'data', op: 'today' }], icon: 'CalendarCheck' },
    { id: 'piani-in-corso', title: 'Piani di cura in corso', type: 'kpi', entity: 'piani-cura-dentali', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'In corso' }], icon: 'ClipboardList' },
    { id: 'pazienti-tot', title: 'Pazienti in anagrafica', type: 'kpi', entity: 'clienti', metric: 'count', icon: 'Users' },
    { id: 'richiami-30', title: 'Richiami nei prossimi 30 giorni', type: 'kpi', entity: 'cartelle-odontoiatriche', metric: 'count', filters: [{ field: 'prossimoRichiamo', op: 'within', value: 30 }], icon: 'Bell' },
    { id: 'prossimi-app', title: 'Prossimi appuntamenti', type: 'list', entity: 'appuntamenti', filters: [{ field: 'data', op: 'future' }], sortBy: 'data', limit: 6, span: 2 },
    { id: 'avanzamento-piani', title: 'Avanzamento piani di cura', type: 'progress', entity: 'piani-cura-dentali', field: 'avanzamento', filters: [{ field: 'stato', op: 'eq', value: 'In corso' }], limit: 5, span: 2 },
    { id: 'piani-stato', title: 'Piani di cura per stato', type: 'bar', entity: 'piani-cura-dentali', groupBy: 'stato', span: 2 },
    { id: 'trattamenti-categoria', title: 'Listino per categoria', type: 'pie', entity: 'trattamenti-dentali', groupBy: 'categoria', span: 2 },
  ],

  documents: [
    { id: 'preventivo-cure', name: 'Preventivo piano di cura', kind: 'preventivo', prefix: 'PRV', vatRate: 0, defaultNotes: 'Prestazioni sanitarie esenti IVA (art. 10 DPR 633/72).', defaultLines: [{ descrizione: 'Visita e radiografia endorale', quantita: 1, prezzo: 50 }, { descrizione: 'Otturazione in composito', quantita: 1, prezzo: 110 }] },
    { id: 'fattura-sanitaria', name: 'Fattura sanitaria', kind: 'fattura', prefix: 'FT', vatRate: 0, defaultNotes: 'Operazione esente IVA ai sensi dell\'art. 10 DPR 633/72. Spesa detraibile.' },
    { id: 'scheda-igiene', name: 'Scheda igiene domiciliare', kind: 'scheda', prefix: 'SCH', vatRate: 0, defaultLines: [{ descrizione: 'Ablazione tartaro e lucidatura', quantita: 1, prezzo: 80 }] },
  ],

  automations: [
    { id: 'richiamo-igiene', name: 'Richiamo controllo', description: 'Avvisa quando il richiamo periodico di un paziente cade entro 14 giorni.', enabled: true, trigger: { type: 'date.within', entity: 'cartelle-odontoiatriche', field: 'prossimoRichiamo', days: 14 }, action: { type: 'notify', message: 'Richiamo da fissare: {{title}}', level: 'info' } },
    { id: 'scorta-materiali', name: 'Materiale in esaurimento', description: 'Avvisa quando un materiale scende sotto la scorta minima.', enabled: true, trigger: { type: 'threshold.below', entity: 'materiali-studio-dentistico', field: 'giacenza', thresholdField: 'scortaMinima' }, action: { type: 'notify', message: 'Riordinare: {{title}}', level: 'warning' } },
    { id: 'preventivo-fermo', name: 'Piano di cura senza risposta', description: 'Promemoria per i piani proposti da oltre 15 giorni e non ancora accettati.', enabled: false, trigger: { type: 'record.stale', entity: 'piani-cura-dentali', dateField: 'dataInizio', days: 15, filters: [{ field: 'stato', op: 'eq', value: 'Proposto' }] }, action: { type: 'notify', message: 'Ricontattare il paziente per: {{title}}', level: 'info' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Paolo Ferrari', tipo: 'Privato', email: 'paolo.ferrari@example.com', telefono: '333 1029384', citta: 'Bologna' },
      { id: 'c2', nome: 'Giulia Bianchi', tipo: 'Privato', email: 'giulia.bianchi@example.com', telefono: '347 5566778', citta: 'Bologna' },
      { id: 'c3', nome: 'Marco Esposito', tipo: 'Privato', telefono: '320 8877665', citta: 'Casalecchio di Reno' },
      { id: 'c4', nome: 'Lucia Romano', tipo: 'Privato', email: 'lucia.romano@example.com', telefono: '339 4433221', citta: 'San Lazzaro di Savena' },
      { id: 'c5', nome: 'Francesca Colombo', tipo: 'Privato', email: 'francesca.colombo@example.com', telefono: '328 6655443', citta: 'Bologna' },
    ],
    'trattamenti-dentali': [
      { id: 't1', nome: 'Visita e controllo', categoria: 'Igiene', durata: 20, prezzo: 40 },
      { id: 't2', nome: 'Igiene professionale', categoria: 'Igiene', durata: 45, prezzo: 80 },
      { id: 't3', nome: 'Otturazione in composito', categoria: 'Conservativa', durata: 45, prezzo: 110 },
      { id: 't4', nome: 'Devitalizzazione molare', categoria: 'Endodonzia', durata: 90, prezzo: 350 },
      { id: 't5', nome: 'Corona in zirconia', categoria: 'Protesi', durata: 60, prezzo: 750 },
      { id: 't6', nome: 'Impianto in titanio', categoria: 'Implantologia', durata: 90, prezzo: 1200, descrizione: 'Pilastro e corona provvisoria esclusi.' },
      { id: 't7', nome: 'Allineatori trasparenti (trattamento)', categoria: 'Ortodonzia', durata: 30, prezzo: 3500 },
      { id: 't8', nome: 'Estrazione semplice', categoria: 'Chirurgia', durata: 30, prezzo: 90 },
    ],
    'piani-cura-dentali': [
      { id: 'p1', titolo: 'Riabilitazione arcata inferiore — Ferrari', paziente: 'c1', dataInizio: day(-40), importoTotale: 2300, avanzamento: 60, stato: 'In corso', dettaglio: '3.6 impianto + corona, 4.5 otturazione' },
      { id: 'p2', titolo: 'Allineatori trasparenti — Bianchi', paziente: 'c2', dataInizio: day(-90), importoTotale: 3500, avanzamento: 35, stato: 'In corso' },
      { id: 'p3', titolo: 'Devitalizzazione e corona 2.6 — Esposito', paziente: 'c3', dataInizio: day(-10), importoTotale: 1100, avanzamento: 20, stato: 'In corso' },
      { id: 'p4', titolo: 'Otturazioni multiple — Romano', paziente: 'c4', dataInizio: day(-20), importoTotale: 330, avanzamento: 0, stato: 'Proposto' },
      { id: 'p5', titolo: 'Igiene e sbiancamento — Colombo', paziente: 'c5', dataInizio: day(-60), importoTotale: 380, avanzamento: 100, stato: 'Concluso' },
      { id: 'p6', titolo: 'Impianto 4.6 — Esposito', paziente: 'c3', dataInizio: day(-5), importoTotale: 1950, avanzamento: 0, stato: 'Accettato' },
    ],
    'cartelle-odontoiatriche': [
      { id: 'r1', titolo: 'Cartella Paolo Ferrari', paziente: 'c1', allergie: 'Nessuna', farmaci: 'Antipertensivo', ultimoControllo: day(-40), prossimoRichiamo: day(6) },
      { id: 'r2', titolo: 'Cartella Giulia Bianchi', paziente: 'c2', allergie: 'Lattice', ultimoControllo: day(-30), prossimoRichiamo: day(18) },
      { id: 'r3', titolo: 'Cartella Marco Esposito', paziente: 'c3', allergie: 'Penicillina', farmaci: 'Nessuno', ultimoControllo: day(-10), prossimoRichiamo: day(60) },
      { id: 'r4', titolo: 'Cartella Lucia Romano', paziente: 'c4', allergie: 'Nessuna', ultimoControllo: day(-180), prossimoRichiamo: day(3) },
      { id: 'r5', titolo: 'Cartella Francesca Colombo', paziente: 'c5', allergie: 'Nessuna', anamnesi: 'Bruxismo notturno, usa bite.', ultimoControllo: day(-60), prossimoRichiamo: day(120) },
    ],
    'materiali-studio-dentistico': [
      { id: 'm1', nome: 'Guanti nitrile M (100 pz)', categoria: 'Consumabili', fornitore: 'Dental Forniture Srl', giacenza: 4, scortaMinima: 6, costo: 7.5 },
      { id: 'm2', nome: 'Articaina 4% con adrenalina', categoria: 'Anestetici', fornitore: 'Dental Forniture Srl', giacenza: 30, scortaMinima: 20, costo: 1.2 },
      { id: 'm3', nome: 'Alginato per impronte 500 g', categoria: 'Materiali da impronta', fornitore: 'Odontomed Emilia', giacenza: 2, scortaMinima: 3, costo: 11 },
      { id: 'm4', nome: 'Composito A2 siringa', categoria: 'Compositi', fornitore: 'Odontomed Emilia', giacenza: 9, scortaMinima: 4, costo: 28 },
      { id: 'm5', nome: 'Buste sterilizzazione 200 pz', categoria: 'Igiene e sterilizzazione', fornitore: 'Dental Forniture Srl', giacenza: 6, scortaMinima: 3, costo: 14 },
      { id: 'm6', nome: 'Aspirasaliva monouso 100 pz', categoria: 'Consumabili', fornitore: 'Odontomed Emilia', giacenza: 12, scortaMinima: 5, costo: 4.8 },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Igiene professionale — Colombo', cliente: 'c5', trattamento: 't2', poltrona: 'Sala igiene', data: at(0, '08:30'), durata: 45, operatore: 'Igienista Sara', stato: 'Completato' },
      { id: 'a2', titolo: 'Controllo impianto — Ferrari', cliente: 'c1', trattamento: 't1', poltrona: 'Poltrona 1', data: at(0, '09:30'), durata: 20, operatore: 'Dott. Rinaldi', stato: 'Completato' },
      { id: 'a3', titolo: 'Devitalizzazione 2.6 — Esposito', cliente: 'c3', trattamento: 't4', poltrona: 'Poltrona 1', data: at(0, '11:00'), durata: 90, operatore: 'Dott. Rinaldi', stato: 'Confermato' },
      { id: 'a4', titolo: 'Consegna allineatori — Bianchi', cliente: 'c2', trattamento: 't7', poltrona: 'Poltrona 2', data: at(0, '14:30'), durata: 30, operatore: 'Dott.ssa Neri', stato: 'Confermato' },
      { id: 'a5', titolo: 'Prima visita — Romano', cliente: 'c4', trattamento: 't1', poltrona: 'Poltrona 2', data: at(0, '16:00'), durata: 20, operatore: 'Dott.ssa Neri', stato: 'In attesa' },
      { id: 'a6', titolo: 'Otturazione 4.5 — Ferrari', cliente: 'c1', trattamento: 't3', poltrona: 'Poltrona 1', data: at(2, '10:00'), durata: 45, operatore: 'Dott. Rinaldi', stato: 'Confermato' },
      { id: 'a7', titolo: 'Igiene professionale — Romano', cliente: 'c4', trattamento: 't2', poltrona: 'Sala igiene', data: at(5, '09:00'), durata: 45, operatore: 'Igienista Sara', stato: 'Confermato' },
    ],
    documenti: [
      { id: 'd1', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura-sanitaria', cliente: 'c5', data: day(0), stato: 'Pagato', iva: 0, righe: [{ descrizione: 'Igiene professionale', quantita: 1, prezzo: 80 }] },
      { id: 'd2', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-cure', cliente: 'c4', data: day(-20), stato: 'Inviato', iva: 0, righe: [{ descrizione: 'Otturazione in composito', quantita: 3, prezzo: 110 }] },
      { id: 'd3', numero: 'PRV-2026-002', tipo: 'preventivo', template: 'preventivo-cure', cliente: 'c3', data: day(-5), stato: 'Accettato', iva: 0, righe: [{ descrizione: 'Impianto in titanio', quantita: 1, prezzo: 1200 }, { descrizione: 'Corona in zirconia', quantita: 1, prezzo: 750 }] },
    ],
  }),
});
