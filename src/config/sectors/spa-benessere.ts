import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 🧖 SPA e centri benessere — trattamenti, cabine, abbonamenti e buoni regalo.
 */
export default defineSector({
  id: 'spa-benessere',
  name: 'SPA e centri benessere',
  emoji: '🧖',
  family: 'benessere-salute',
  description: 'SPA, centri benessere e day spa: prenotazioni di trattamenti e cabine, abbonamenti agli ingressi e buoni regalo.',
  accent: '#0f766e',

  entities: [
    {
      key: 'trattamenti-spa',
      label: 'Trattamento',
      labelPlural: 'Menu trattamenti',
      icon: 'Sparkles',
      titleField: 'nome',
      fields: [
        { key: 'nome', label: 'Trattamento', type: 'text', required: true, showInList: true },
        { key: 'categoria', label: 'Categoria', type: 'select', options: ['Massaggi', 'Viso', 'Corpo', 'Percorsi spa', 'Rituali di coppia'], showInList: true },
        { key: 'durata', label: 'Durata', type: 'number', unit: 'min', default: 50, showInList: true },
        { key: 'prezzo', label: 'Prezzo', type: 'money', required: true, showInList: true },
        { key: 'descrizione', label: 'Descrizione', type: 'textarea' },
      ],
    },
    {
      key: 'cabine-spa',
      label: 'Cabina',
      labelPlural: 'Cabine e aree',
      icon: 'Bath',
      titleField: 'nome',
      statusField: 'stato',
      fields: [
        { key: 'nome', label: 'Cabina / area', type: 'text', required: true, showInList: true },
        { key: 'tipo', label: 'Tipo', type: 'select', options: ['Cabina singola', 'Cabina di coppia', 'Area umida', 'Sauna e bagno turco', 'Area relax'], showInList: true },
        { key: 'capienza', label: 'Capienza', type: 'number', unit: 'persone', default: 1, showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Disponibile', 'In uso', 'In pulizia', 'In manutenzione'], default: 'Disponibile', showInList: true },
        { key: 'note', label: 'Note', type: 'textarea' },
      ],
    },
    {
      key: 'abbonamenti-spa',
      label: 'Abbonamento',
      labelPlural: 'Abbonamenti',
      icon: 'Ticket',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'scadenza',
      fields: [
        { key: 'titolo', label: 'Abbonamento', type: 'text', required: true, showInList: true },
        { key: 'ospite', label: 'Ospite', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'formula', label: 'Formula', type: 'select', options: ['10 ingressi', 'Mensile', 'Trimestrale', 'Annuale'], showInList: true },
        { key: 'ingressiResidui', label: 'Ingressi residui', type: 'number', showInList: true },
        { key: 'importo', label: 'Importo', type: 'money', showInList: true },
        { key: 'scadenza', label: 'Scadenza', type: 'date', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Attivo', 'Sospeso', 'Scaduto'], default: 'Attivo', showInList: true },
      ],
    },
    {
      key: 'buoni-regalo',
      label: 'Buono regalo',
      labelPlural: 'Buoni regalo',
      icon: 'Gift',
      titleField: 'codice',
      statusField: 'stato',
      dateField: 'scadenza',
      fields: [
        { key: 'codice', label: 'Codice buono', type: 'text', required: true, showInList: true },
        { key: 'acquirente', label: 'Acquistato da', type: 'relation', relation: 'clienti', showInList: true },
        { key: 'beneficiario', label: 'Beneficiario', type: 'text', showInList: true },
        { key: 'trattamento', label: 'Trattamento incluso', type: 'relation', relation: 'trattamenti-spa' },
        { key: 'valore', label: 'Valore', type: 'money', required: true, showInList: true },
        { key: 'scadenza', label: 'Scadenza', type: 'date', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Attivo', 'Utilizzato', 'Scaduto'], default: 'Attivo', showInList: true },
      ],
    },
  ],

  coreEntities: {
    clienti: { label: 'Ospite', labelPlural: 'Ospiti' },
    appuntamenti: {
      label: 'Prenotazione',
      labelPlural: 'Prenotazioni',
      extraFields: [
        { key: 'trattamento', label: 'Trattamento', type: 'relation', relation: 'trattamenti-spa', showInList: true },
        { key: 'cabina', label: 'Cabina', type: 'relation', relation: 'cabine-spa', showInList: true },
      ],
    },
  },

  agendaSources: [
    { entity: 'appuntamenti', dateField: 'data' },
    { entity: 'buoni-regalo', dateField: 'scadenza' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'appuntamenti', label: 'Prenotazioni' },
    { id: 'trattamenti-spa' },
    { id: 'cabine-spa' },
    { id: 'abbonamenti-spa' },
    { id: 'buoni-regalo' },
    { id: 'clienti', label: 'Ospiti' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'prenotazioni-oggi', title: 'Prenotazioni oggi', type: 'kpi', entity: 'appuntamenti', metric: 'count', filters: [{ field: 'data', op: 'today' }], icon: 'CalendarCheck' },
    { id: 'abbonamenti-attivi', title: 'Abbonamenti attivi', type: 'kpi', entity: 'abbonamenti-spa', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'Attivo' }], icon: 'Ticket' },
    { id: 'ospiti-tot', title: 'Ospiti in anagrafica', type: 'kpi', entity: 'clienti', metric: 'count', icon: 'Users' },
    { id: 'buoni-attivi', title: 'Valore buoni regalo attivi', type: 'kpi', entity: 'buoni-regalo', metric: 'sum', field: 'valore', format: 'money', filters: [{ field: 'stato', op: 'eq', value: 'Attivo' }], icon: 'Gift' },
    { id: 'prossime-prenotazioni', title: 'Prossime prenotazioni', type: 'list', entity: 'appuntamenti', filters: [{ field: 'data', op: 'future' }], sortBy: 'data', limit: 6, span: 2 },
    { id: 'trattamenti-categoria', title: 'Trattamenti per categoria', type: 'pie', entity: 'trattamenti-spa', groupBy: 'categoria', span: 2 },
    { id: 'cabine-stato', title: 'Cabine per stato', type: 'bar', entity: 'cabine-spa', groupBy: 'stato', span: 2 },
    { id: 'buoni-scadenza', title: 'Buoni regalo in scadenza', type: 'list', entity: 'buoni-regalo', filters: [{ field: 'stato', op: 'eq', value: 'Attivo' }, { field: 'scadenza', op: 'future' }], sortBy: 'scadenza', limit: 6, span: 2 },
  ],

  documents: [
    { id: 'ricevuta', name: 'Ricevuta trattamenti', kind: 'ricevuta', prefix: 'RIC', vatRate: 22, defaultLines: [{ descrizione: 'Massaggio rilassante 50 min', quantita: 1, prezzo: 70 }] },
    { id: 'fattura', name: 'Fattura', kind: 'fattura', prefix: 'FT', vatRate: 22 },
    { id: 'preventivo-gruppi', name: 'Preventivo gruppi e aziende', kind: 'preventivo', prefix: 'PRV', vatRate: 22, defaultLines: [{ descrizione: 'Ingresso percorso spa (mezza giornata)', quantita: 10, prezzo: 45 }, { descrizione: 'Massaggio rilassante 25 min', quantita: 10, prezzo: 40 }] },
  ],

  automations: [
    { id: 'buono-in-scadenza', name: 'Buono regalo in scadenza', description: 'Avvisa quando un buono regalo attivo scade entro 30 giorni.', enabled: true, trigger: { type: 'date.within', entity: 'buoni-regalo', field: 'scadenza', days: 30, filters: [{ field: 'stato', op: 'eq', value: 'Attivo' }] }, action: { type: 'notify', message: 'Buono in scadenza, avvisare il beneficiario: {{title}}', level: 'warning' } },
    { id: 'ingressi-finiti', name: 'Abbonamento quasi esaurito', description: 'Avvisa quando a un abbonamento restano meno di 2 ingressi.', enabled: true, trigger: { type: 'threshold.below', entity: 'abbonamenti-spa', field: 'ingressiResidui', value: 2 }, action: { type: 'notify', message: 'Proporre il rinnovo: {{title}}', level: 'info' } },
    { id: 'cabina-manutenzione', name: 'Cabina in manutenzione', description: 'Notifica quando una cabina viene messa in manutenzione.', enabled: false, trigger: { type: 'field.equals', entity: 'cabine-spa', field: 'stato', value: 'In manutenzione' }, action: { type: 'notify', message: 'Cabina fuori servizio, spostare le prenotazioni: {{title}}', level: 'warning' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Federica Rinaldi', tipo: 'Privato', email: 'federica.rinaldi@example.com', telefono: '333 7788221', citta: 'Merano' },
      { id: 'c2', nome: 'Andrea Gatti', tipo: 'Privato', email: 'andrea.gatti@example.com', telefono: '346 1199002', citta: 'Bolzano' },
      { id: 'c3', nome: 'Laura Testa', tipo: 'Privato', telefono: '329 5500667', citta: 'Merano' },
      { id: 'c4', nome: 'Studio Associato Valle Verde', tipo: 'Azienda', email: 'amministrazione@valleverde.example', telefono: '0471 223344', citta: 'Bolzano', piva: '02233445566' },
      { id: 'c5', nome: 'Matteo Caruso', tipo: 'Privato', email: 'matteo.caruso@example.com', telefono: '338 6611774', citta: 'Lana' },
    ],
    'trattamenti-spa': [
      { id: 't1', nome: 'Massaggio rilassante', categoria: 'Massaggi', durata: 50, prezzo: 70 },
      { id: 't2', nome: 'Massaggio decontratturante', categoria: 'Massaggi', durata: 50, prezzo: 75 },
      { id: 't3', nome: 'Massaggio con pietre calde', categoria: 'Massaggi', durata: 60, prezzo: 85 },
      { id: 't4', nome: 'Pulizia viso profonda', categoria: 'Viso', durata: 60, prezzo: 65 },
      { id: 't5', nome: 'Scrub corpo al sale alpino', categoria: 'Corpo', durata: 40, prezzo: 55 },
      { id: 't6', nome: 'Percorso spa mezza giornata', categoria: 'Percorsi spa', durata: 240, prezzo: 45, descrizione: 'Sauna, bagno turco, piscina idromassaggio e tisaneria.' },
      { id: 't7', nome: 'Rituale di coppia al cirmolo', categoria: 'Rituali di coppia', durata: 90, prezzo: 180 },
    ],
    'cabine-spa': [
      { id: 'b1', nome: 'Cabina Larice', tipo: 'Cabina singola', capienza: 1, stato: 'In uso' },
      { id: 'b2', nome: 'Cabina Cirmolo', tipo: 'Cabina di coppia', capienza: 2, stato: 'Disponibile' },
      { id: 'b3', nome: 'Cabina Genziana', tipo: 'Cabina singola', capienza: 1, stato: 'In pulizia' },
      { id: 'b4', nome: 'Piscina idromassaggio', tipo: 'Area umida', capienza: 8, stato: 'Disponibile' },
      { id: 'b5', nome: 'Sauna finlandese e bagno turco', tipo: 'Sauna e bagno turco', capienza: 10, stato: 'Disponibile' },
      { id: 'b6', nome: 'Cabina Stella alpina', tipo: 'Cabina singola', capienza: 1, stato: 'In manutenzione', note: 'Sostituzione lettino riscaldato.' },
    ],
    'abbonamenti-spa': [
      { id: 's1', titolo: '10 ingressi — Rinaldi', ospite: 'c1', formula: '10 ingressi', ingressiResidui: 1, importo: 380, scadenza: day(60), stato: 'Attivo' },
      { id: 's2', titolo: 'Trimestrale — Gatti', ospite: 'c2', formula: 'Trimestrale', ingressiResidui: 20, importo: 390, scadenza: day(45), stato: 'Attivo' },
      { id: 's3', titolo: 'Annuale — Testa', ospite: 'c3', formula: 'Annuale', ingressiResidui: 70, importo: 1200, scadenza: day(200), stato: 'Attivo' },
      { id: 's4', titolo: 'Mensile — Caruso', ospite: 'c5', formula: 'Mensile', ingressiResidui: 0, importo: 140, scadenza: day(-10), stato: 'Scaduto' },
      { id: 's5', titolo: 'Convenzione dipendenti — Valle Verde', ospite: 'c4', formula: '10 ingressi', ingressiResidui: 6, importo: 340, scadenza: day(90), stato: 'Sospeso' },
    ],
    'buoni-regalo': [
      { id: 'g1', codice: 'GIFT-2026-041', acquirente: 'c1', beneficiario: 'Marta Rinaldi', trattamento: 't7', valore: 180, scadenza: day(20), stato: 'Attivo' },
      { id: 'g2', codice: 'GIFT-2026-042', acquirente: 'c2', beneficiario: 'Sofia Gatti', trattamento: 't1', valore: 70, scadenza: day(150), stato: 'Attivo' },
      { id: 'g3', codice: 'GIFT-2026-043', acquirente: 'c4', beneficiario: 'Dipendente Valle Verde', trattamento: 't6', valore: 45, scadenza: day(90), stato: 'Attivo' },
      { id: 'g4', codice: 'GIFT-2026-035', acquirente: 'c5', beneficiario: 'Chiara Caruso', trattamento: 't4', valore: 65, scadenza: day(30), stato: 'Utilizzato' },
      { id: 'g5', codice: 'GIFT-2025-118', acquirente: 'c3', beneficiario: 'Paola Testa', valore: 100, scadenza: day(-15), stato: 'Scaduto' },
      { id: 'g6', codice: 'GIFT-2026-044', acquirente: 'c3', beneficiario: 'Giovanni Testa', trattamento: 't3', valore: 85, scadenza: day(10), stato: 'Attivo' },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Massaggio rilassante — Rinaldi', cliente: 'c1', trattamento: 't1', cabina: 'b1', data: at(0, '10:00'), durata: 50, operatore: 'Anna', stato: 'Completato' },
      { id: 'a2', titolo: 'Percorso spa — Gatti', cliente: 'c2', trattamento: 't6', cabina: 'b5', data: at(0, '11:00'), durata: 240, operatore: 'Reception', stato: 'Confermato' },
      { id: 'a3', titolo: 'Pulizia viso — Testa', cliente: 'c3', trattamento: 't4', cabina: 'b3', data: at(0, '14:00'), durata: 60, operatore: 'Giada', stato: 'Confermato' },
      { id: 'a4', titolo: 'Rituale di coppia — Caruso', cliente: 'c5', trattamento: 't7', cabina: 'b2', data: at(0, '16:30'), durata: 90, operatore: 'Anna', stato: 'Confermato' },
      { id: 'a5', titolo: 'Pietre calde — Rinaldi', cliente: 'c1', trattamento: 't3', cabina: 'b1', data: at(0, '18:00'), durata: 60, operatore: 'Giada', stato: 'In attesa' },
      { id: 'a6', titolo: 'Scrub al sale alpino — Testa', cliente: 'c3', trattamento: 't5', cabina: 'b3', data: at(2, '15:00'), durata: 40, operatore: 'Giada', stato: 'Confermato' },
      { id: 'a7', titolo: 'Massaggio decontratturante — Gatti', cliente: 'c2', trattamento: 't2', cabina: 'b1', data: at(5, '17:00'), durata: 50, operatore: 'Anna', stato: 'Confermato' },
    ],
    documenti: [
      { id: 'd1', numero: 'RIC-2026-001', tipo: 'ricevuta', template: 'ricevuta', cliente: 'c1', data: day(0), stato: 'Pagato', iva: 22, righe: [{ descrizione: 'Massaggio rilassante 50 min', quantita: 1, prezzo: 70 }] },
      { id: 'd2', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura', cliente: 'c4', data: day(-12), stato: 'Inviato', iva: 22, righe: [{ descrizione: 'Abbonamento 10 ingressi convenzione', quantita: 1, prezzo: 340 }] },
      { id: 'd3', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-gruppi', cliente: 'c4', data: day(-4), stato: 'Accettato', iva: 22, righe: [{ descrizione: 'Ingresso percorso spa (mezza giornata)', quantita: 12, prezzo: 45 }, { descrizione: 'Massaggio rilassante 25 min', quantita: 12, prezzo: 40 }] },
    ],
  }),
});
