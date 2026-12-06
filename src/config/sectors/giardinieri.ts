import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 🌿 Giardinieri e manutenzione del verde — giardini seguiti, lavori, contratti di manutenzione e materiali.
 */
export default defineSector({
  id: 'giardinieri',
  name: 'Giardinieri e manutenzione del verde',
  emoji: '🌿',
  family: 'tecnici',
  description: 'Per giardinieri e manutentori del verde: giardini dei clienti, lavori in calendario, contratti di manutenzione e scorte di materiali.',
  accent: '#166534',

  entities: [
    {
      key: 'giardini-clienti',
      label: 'Giardino',
      labelPlural: 'Giardini',
      icon: 'Trees',
      titleField: 'nome',
      fields: [
        { key: 'nome', label: 'Giardino', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'indirizzo', label: 'Indirizzo', type: 'text', showInList: true },
        { key: 'tipo', label: 'Tipo', type: 'select', options: ['Giardino privato', 'Condominio', 'Area aziendale', 'Terrazzo', 'Parco pubblico'], showInList: true },
        { key: 'superficie', label: 'Superficie', type: 'number', unit: 'm²', showInList: true },
        { key: 'irrigazione', label: 'Irrigazione', type: 'select', options: ['Assente', 'Manuale', 'Automatica'], default: 'Assente' },
        { key: 'note', label: 'Note (piante, accessi, chiavi)', type: 'textarea' },
      ],
    },
    {
      key: 'lavori-verde',
      label: 'Lavoro',
      labelPlural: 'Lavori',
      icon: 'Shovel',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'titolo', label: 'Lavoro', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'giardino', label: 'Giardino', type: 'relation', relation: 'giardini-clienti' },
        { key: 'tipo', label: 'Tipo di lavoro', type: 'select', options: ['Taglio erba', 'Potatura', 'Siepi', 'Impianto irrigazione', 'Nuovo prato', 'Trattamento antiparassitario', 'Pulizia foglie'], showInList: true },
        { key: 'data', label: 'Data e ora', type: 'datetime', required: true, showInList: true },
        { key: 'ore', label: 'Ore previste', type: 'number', unit: 'h' },
        { key: 'squadra', label: 'Squadra', type: 'text' },
        { key: 'importo', label: 'Importo', type: 'money', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Programmato', 'In corso', 'Completato', 'Rimandato per meteo', 'Annullato'], default: 'Programmato', showInList: true },
      ],
    },
    {
      key: 'contratti-verde',
      label: 'Contratto di manutenzione',
      labelPlural: 'Contratti di manutenzione',
      icon: 'FileSignature',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'scadenza',
      fields: [
        { key: 'titolo', label: 'Contratto', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'giardino', label: 'Giardino', type: 'relation', relation: 'giardini-clienti' },
        { key: 'frequenza', label: 'Frequenza interventi', type: 'select', options: ['Settimanale', 'Quindicinale', 'Mensile', 'Stagionale'], default: 'Quindicinale', showInList: true },
        { key: 'canone', label: 'Canone mensile', type: 'money', required: true, showInList: true },
        { key: 'inizio', label: 'Inizio', type: 'date' },
        { key: 'scadenza', label: 'Scadenza', type: 'date', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Attivo', 'In scadenza', 'Scaduto'], default: 'Attivo', showInList: true },
      ],
    },
    {
      key: 'materiali-verde',
      label: 'Materiale',
      labelPlural: 'Materiali e piante',
      icon: 'Sprout',
      titleField: 'nome',
      fields: [
        { key: 'nome', label: 'Materiale', type: 'text', required: true, showInList: true },
        { key: 'categoria', label: 'Categoria', type: 'select', options: ['Concimi', 'Sementi', 'Piante e arbusti', 'Antiparassitari', 'Irrigazione', 'Terriccio e pacciamatura'], showInList: true },
        { key: 'quantita', label: 'Giacenza', type: 'number', unit: 'pz', showInList: true },
        { key: 'scortaMinima', label: 'Scorta minima', type: 'number', unit: 'pz' },
        { key: 'prezzo', label: 'Costo unitario', type: 'money', showInList: true },
        { key: 'fornitore', label: 'Fornitore', type: 'text' },
      ],
    },
  ],

  coreEntities: {
    appuntamenti: {
      extraFields: [
        { key: 'giardino', label: 'Giardino', type: 'relation', relation: 'giardini-clienti', showInList: true },
      ],
    },
  },

  agendaSources: [
    { entity: 'lavori-verde', dateField: 'data' },
    { entity: 'appuntamenti', dateField: 'data' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'lavori-verde', label: 'Calendario lavori' },
    { id: 'giardini-clienti' },
    { id: 'contratti-verde' },
    { id: 'materiali-verde' },
    { id: 'clienti' },
    { id: 'appuntamenti', label: 'Sopralluoghi' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'lavori-oggi', title: 'Lavori di oggi', type: 'kpi', entity: 'lavori-verde', metric: 'count', filters: [{ field: 'data', op: 'today' }], icon: 'Shovel' },
    { id: 'lavori-settimana', title: 'Lavori nei prossimi 7 giorni', type: 'kpi', entity: 'lavori-verde', metric: 'count', filters: [{ field: 'data', op: 'within', value: 7 }], icon: 'CalendarDays' },
    { id: 'canoni-attivi', title: 'Canoni mensili attivi', type: 'kpi', entity: 'contratti-verde', metric: 'sum', field: 'canone', format: 'money', filters: [{ field: 'stato', op: 'neq', value: 'Scaduto' }], icon: 'Euro' },
    { id: 'giardini-tot', title: 'Giardini seguiti', type: 'kpi', entity: 'giardini-clienti', metric: 'count', icon: 'Trees' },
    { id: 'prossimi-lavori', title: 'Prossimi lavori', type: 'list', entity: 'lavori-verde', filters: [{ field: 'data', op: 'future' }], sortBy: 'data', limit: 6, span: 2 },
    { id: 'lavori-tipo', title: 'Lavori per tipo', type: 'pie', entity: 'lavori-verde', groupBy: 'tipo', span: 2 },
    { id: 'contratti-frequenza', title: 'Contratti per frequenza', type: 'bar', entity: 'contratti-verde', groupBy: 'frequenza', span: 2 },
    { id: 'contratti-scadenza', title: 'Contratti in scadenza', type: 'list', entity: 'contratti-verde', filters: [{ field: 'scadenza', op: 'future' }], sortBy: 'scadenza', limit: 6, span: 2 },
  ],

  documents: [
    { id: 'preventivo-verde', name: 'Preventivo lavori', kind: 'preventivo', prefix: 'PRV', vatRate: 22, defaultNotes: 'Smaltimento del verde di risulta incluso. Offerta valida 30 giorni.', defaultLines: [{ descrizione: 'Potatura alberi ad alto fusto', quantita: 3, prezzo: 120 }, { descrizione: 'Smaltimento ramaglie', quantita: 1, prezzo: 80 }] },
    { id: 'contratto-manutenzione-verde', name: 'Contratto di manutenzione annuale', kind: 'contratto', prefix: 'CTR', vatRate: 22, defaultNotes: 'Interventi da marzo a novembre secondo la frequenza concordata.', defaultLines: [{ descrizione: 'Manutenzione ordinaria giardino (canone mensile)', quantita: 12, prezzo: 150 }] },
    { id: 'fattura', name: 'Fattura', kind: 'fattura', prefix: 'FT', vatRate: 22 },
  ],

  automations: [
    { id: 'scorta-materiali', name: 'Materiali in esaurimento', description: 'Avvisa quando un materiale scende sotto la scorta minima.', enabled: true, trigger: { type: 'threshold.below', entity: 'materiali-verde', field: 'quantita', thresholdField: 'scortaMinima' }, action: { type: 'notify', message: 'Riordinare: {{title}}', level: 'warning' } },
    { id: 'contratti-in-scadenza', name: 'Contratti in scadenza', description: 'Promemoria per i contratti di manutenzione che scadono entro 30 giorni.', enabled: true, trigger: { type: 'date.within', entity: 'contratti-verde', field: 'scadenza', days: 30 }, action: { type: 'notify', message: 'Proporre il rinnovo: {{title}}', level: 'info' } },
    { id: 'preventivi-senza-risposta', name: 'Preventivi senza risposta', description: 'Segnala i preventivi inviati da più di 15 giorni senza risposta.', enabled: false, trigger: { type: 'record.stale', entity: 'documenti', dateField: 'data', days: 15, filters: [{ field: 'stato', op: 'eq', value: 'Inviato' }] }, action: { type: 'notify', message: 'Richiamare il cliente per il preventivo {{title}}', level: 'info' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Condominio Le Magnolie', tipo: 'Azienda', email: 'amministrazione@lemagnolie.example.com', telefono: '0332 284411', citta: 'Varese', piva: '95012340126' },
      { id: 'c2', nome: 'Roberto Galimberti', tipo: 'Privato', email: 'roberto.galimberti@example.com', telefono: '335 6127843', citta: 'Gallarate' },
      { id: 'c3', nome: 'Villa Serena Residenza Anziani', tipo: 'Azienda', email: 'direzione@villaserena.example.com', telefono: '0331 778902', citta: 'Busto Arsizio', piva: '02345670129' },
      { id: 'c4', nome: 'Patrizia Colombo', tipo: 'Privato', email: 'patrizia.colombo@example.com', telefono: '349 2201567', citta: 'Varese' },
      { id: 'c5', nome: 'Officine Meccaniche Brambilla Spa', tipo: 'Azienda', email: 'servizi.generali@omb.example.com', telefono: '0332 457800', citta: 'Malnate', piva: '01987650128' },
    ],
    'giardini-clienti': [
      { id: 'g1', nome: 'Parco condominiale Le Magnolie', cliente: 'c1', indirizzo: 'Via Sacco 18, Varese', tipo: 'Condominio', superficie: 2400, irrigazione: 'Automatica', note: 'Chiavi del cancello in portineria.' },
      { id: 'g2', nome: 'Giardino villa Galimberti', cliente: 'c2', indirizzo: 'Via Mazzini 7, Gallarate', tipo: 'Giardino privato', superficie: 650, irrigazione: 'Automatica' },
      { id: 'g3', nome: 'Parco Villa Serena', cliente: 'c3', indirizzo: 'Viale Italia 120, Busto Arsizio', tipo: 'Area aziendale', superficie: 3800, irrigazione: 'Manuale', note: 'Lavorare dopo le 9:30, rispettare il riposo degli ospiti.' },
      { id: 'g4', nome: 'Terrazzo Colombo', cliente: 'c4', indirizzo: 'Corso Matteotti 3, Varese', tipo: 'Terrazzo', superficie: 60, irrigazione: 'Manuale' },
      { id: 'g5', nome: 'Aiuole stabilimento Brambilla', cliente: 'c5', indirizzo: 'Via dell\'Industria 44, Malnate', tipo: 'Area aziendale', superficie: 1500, irrigazione: 'Assente' },
    ],
    'lavori-verde': [
      { id: 'l1', titolo: 'Raccolta foglie parco condominiale', cliente: 'c1', giardino: 'g1', tipo: 'Pulizia foglie', data: at(0, '07:30'), ore: 4, squadra: 'Squadra A', importo: 220, stato: 'Completato' },
      { id: 'l2', titolo: 'Potatura tigli viale', cliente: 'c3', giardino: 'g3', tipo: 'Potatura', data: at(0, '10:00'), ore: 6, squadra: 'Squadra B', importo: 780, stato: 'In corso' },
      { id: 'l3', titolo: 'Rifilatura siepe di lauro', cliente: 'c2', giardino: 'g2', tipo: 'Siepi', data: at(0, '14:30'), ore: 3, squadra: 'Squadra A', importo: 180, stato: 'Programmato' },
      { id: 'l4', titolo: 'Trattamento antiparassitario rose', cliente: 'c4', giardino: 'g4', tipo: 'Trattamento antiparassitario', data: at(1, '09:00'), ore: 1, squadra: 'Squadra A', importo: 65, stato: 'Programmato' },
      { id: 'l5', titolo: 'Pulizia foglie aiuole ingresso', cliente: 'c5', giardino: 'g5', tipo: 'Pulizia foglie', data: at(3, '08:00'), ore: 3, squadra: 'Squadra B', importo: 190, stato: 'Programmato' },
      { id: 'l6', titolo: 'Svuotamento impianto irrigazione', cliente: 'c2', giardino: 'g2', tipo: 'Impianto irrigazione', data: at(-2, '15:00'), ore: 2, squadra: 'Squadra A', importo: 120, stato: 'Completato' },
      { id: 'l7', titolo: 'Ultimo taglio erba stagionale', cliente: 'c1', giardino: 'g1', tipo: 'Taglio erba', data: at(-1, '08:00'), ore: 5, squadra: 'Squadra B', importo: 260, stato: 'Rimandato per meteo' },
    ],
    'contratti-verde': [
      { id: 'k1', titolo: 'Manutenzione parco Le Magnolie', cliente: 'c1', giardino: 'g1', frequenza: 'Quindicinale', canone: 380, inizio: day(-340), scadenza: day(25), stato: 'In scadenza' },
      { id: 'k2', titolo: 'Manutenzione villa Galimberti', cliente: 'c2', giardino: 'g2', frequenza: 'Mensile', canone: 140, inizio: day(-200), scadenza: day(165), stato: 'Attivo' },
      { id: 'k3', titolo: 'Global service verde Villa Serena', cliente: 'c3', giardino: 'g3', frequenza: 'Settimanale', canone: 650, inizio: day(-100), scadenza: day(265), stato: 'Attivo' },
      { id: 'k4', titolo: 'Aiuole stabilimento Brambilla', cliente: 'c5', giardino: 'g5', frequenza: 'Mensile', canone: 210, inizio: day(-60), scadenza: day(305), stato: 'Attivo' },
      { id: 'k5', titolo: 'Cura terrazzo Colombo', cliente: 'c4', giardino: 'g4', frequenza: 'Stagionale', canone: 45, inizio: day(-400), scadenza: day(-35), stato: 'Scaduto' },
    ],
    'materiali-verde': [
      { id: 'm1', nome: 'Concime granulare per prati 25 kg', categoria: 'Concimi', quantita: 4, scortaMinima: 6, prezzo: 38, fornitore: 'Agraria Prealpi' },
      { id: 'm2', nome: 'Miscuglio sementi prato rustico 5 kg', categoria: 'Sementi', quantita: 10, scortaMinima: 4, prezzo: 42, fornitore: 'Agraria Prealpi' },
      { id: 'm3', nome: 'Lauroceraso in vaso h 120 cm', categoria: 'Piante e arbusti', quantita: 18, scortaMinima: 10, prezzo: 14, fornitore: 'Vivai del Lago' },
      { id: 'm4', nome: 'Insetticida biologico 1 L', categoria: 'Antiparassitari', quantita: 2, scortaMinima: 3, prezzo: 27, fornitore: 'Agraria Prealpi' },
      { id: 'm5', nome: 'Gocciolatori autocompensanti', categoria: 'Irrigazione', quantita: 150, scortaMinima: 50, prezzo: 0.4, fornitore: 'Idrotecnica Insubria' },
      { id: 'm6', nome: 'Corteccia di pino 70 L', categoria: 'Terriccio e pacciamatura', quantita: 22, scortaMinima: 10, prezzo: 9.5, fornitore: 'Vivai del Lago' },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Sopralluogo nuovo prato — Colombo', cliente: 'c4', giardino: 'g4', data: at(0, '12:30'), durata: 30, operatore: 'Davide Bernasconi', stato: 'Confermato' },
      { id: 'a2', titolo: 'Riunione amministratore condominio', cliente: 'c1', giardino: 'g1', data: at(0, '17:30'), durata: 45, operatore: 'Davide Bernasconi', stato: 'Confermato' },
      { id: 'a3', titolo: 'Verifica alberi pericolanti', cliente: 'c3', giardino: 'g3', data: at(0, '09:00'), durata: 60, operatore: 'Simone Ferrario', stato: 'Completato' },
      { id: 'a4', titolo: 'Progetto aiuole fiorite primavera', cliente: 'c5', giardino: 'g5', data: at(2, '10:00'), durata: 60, operatore: 'Davide Bernasconi', stato: 'Confermato' },
      { id: 'a5', titolo: 'Preventivo impianto irrigazione', cliente: 'c2', giardino: 'g2', data: at(4, '16:00'), durata: 45, operatore: 'Simone Ferrario', stato: 'In attesa' },
      { id: 'a6', titolo: 'Consegna piante in vaso', cliente: 'c4', giardino: 'g4', data: at(-3, '11:00'), durata: 30, operatore: 'Simone Ferrario', stato: 'Completato' },
    ],
    documenti: [
      { id: 'd1', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-verde', cliente: 'c3', data: day(-6), stato: 'Accettato', iva: 22, righe: [{ descrizione: 'Potatura tigli del viale', quantita: 6, prezzo: 120 }, { descrizione: 'Smaltimento ramaglie', quantita: 1, prezzo: 60 }] },
      { id: 'd2', numero: 'CTR-2026-001', tipo: 'contratto', template: 'contratto-manutenzione-verde', cliente: 'c5', data: day(-60), stato: 'Accettato', iva: 22, righe: [{ descrizione: 'Manutenzione aiuole stabilimento (canone mensile)', quantita: 12, prezzo: 210 }] },
      { id: 'd3', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura', cliente: 'c1', data: day(0), stato: 'Inviato', iva: 22, righe: [{ descrizione: 'Raccolta foglie parco condominiale', quantita: 1, prezzo: 220 }, { descrizione: 'Canone manutenzione mensile', quantita: 1, prezzo: 380 }] },
    ],
  }),
});
