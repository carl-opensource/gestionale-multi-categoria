import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 👓 Ottici — esami della vista, ordini occhiali, catalogo montature e riparazioni.
 */
export default defineSector({
  id: 'ottici',
  name: 'Ottici',
  emoji: '👓',
  family: 'commercio',
  description: 'Negozi di ottica: esami della vista, ordini di occhiali al laboratorio, catalogo di montature e lenti, riparazioni e consegne.',
  accent: '#334155',

  entities: [
    {
      key: 'catalogo-ottica',
      label: 'Articolo',
      labelPlural: 'Montature e lenti',
      icon: 'Tag',
      titleField: 'nome',
      fields: [
        { key: 'nome', label: 'Articolo', type: 'text', required: true, showInList: true },
        { key: 'categoria', label: 'Categoria', type: 'select', options: ['Montature da vista', 'Occhiali da sole', 'Lenti oftalmiche', 'Lenti a contatto', 'Accessori'], showInList: true },
        { key: 'marca', label: 'Marca / linea', type: 'text', showInList: true },
        { key: 'giacenza', label: 'Giacenza', type: 'number', unit: 'pz', showInList: true },
        { key: 'scortaMinima', label: 'Scorta minima', type: 'number', unit: 'pz' },
        { key: 'prezzo', label: 'Prezzo di vendita', type: 'money', required: true, showInList: true },
      ],
    },
    {
      key: 'esami-vista',
      label: 'Esame della vista',
      labelPlural: 'Esami della vista',
      icon: 'Eye',
      titleField: 'titolo',
      dateField: 'data',
      fields: [
        { key: 'titolo', label: 'Esame', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'data', label: 'Data esame', type: 'date', required: true, showInList: true },
        { key: 'sferaOD', label: 'Sfera OD', type: 'number', unit: 'D', showInList: true },
        { key: 'cilindroOD', label: 'Cilindro OD', type: 'number', unit: 'D' },
        { key: 'sferaOS', label: 'Sfera OS', type: 'number', unit: 'D', showInList: true },
        { key: 'cilindroOS', label: 'Cilindro OS', type: 'number', unit: 'D' },
        { key: 'addizione', label: 'Addizione', type: 'number', unit: 'D' },
        { key: 'prossimoControllo', label: 'Prossimo controllo', type: 'date', showInList: true },
        { key: 'note', label: 'Note', type: 'textarea' },
      ],
    },
    {
      key: 'ordini-occhiali',
      label: 'Ordine occhiali',
      labelPlural: 'Ordini occhiali',
      icon: 'ShoppingCart',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'consegnaPrevista',
      fields: [
        { key: 'titolo', label: 'Ordine', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'esame', label: 'Esame di riferimento', type: 'relation', relation: 'esami-vista' },
        { key: 'montatura', label: 'Montatura', type: 'relation', relation: 'catalogo-ottica' },
        { key: 'tipoLente', label: 'Tipo di lente', type: 'select', options: ['Monofocale', 'Progressiva', 'Bifocale', 'Da ufficio', 'Solare graduata'], showInList: true },
        { key: 'consegnaPrevista', label: 'Consegna prevista', type: 'date', showInList: true },
        { key: 'importo', label: 'Importo', type: 'money', required: true, showInList: true },
        { key: 'acconto', label: 'Acconto versato', type: 'money' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Ordinato', 'In laboratorio', 'Pronto', 'Consegnato', 'Annullato'], default: 'Ordinato', showInList: true },
      ],
    },
    {
      key: 'riparazioni-occhiali',
      label: 'Riparazione',
      labelPlural: 'Riparazioni',
      icon: 'Wrench',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'dataRitiro',
      fields: [
        { key: 'titolo', label: 'Riparazione', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', showInList: true },
        { key: 'dataRitiro', label: 'Ricevuto il', type: 'date', required: true, showInList: true },
        { key: 'descrizione', label: 'Intervento', type: 'textarea' },
        { key: 'costo', label: 'Costo', type: 'money', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Ricevuto', 'In lavorazione', 'Pronto', 'Consegnato'], default: 'Ricevuto', showInList: true },
      ],
    },
  ],

  coreEntities: {
    appuntamenti: {
      extraFields: [
        { key: 'tipoVisita', label: 'Tipo di appuntamento', type: 'select', options: ['Esame della vista', 'Applicazione lenti a contatto', 'Ritiro occhiali', 'Controllo e regolazione'], showInList: true },
      ],
    },
  },

  agendaSources: [
    { entity: 'appuntamenti', dateField: 'data' },
    { entity: 'ordini-occhiali', dateField: 'consegnaPrevista' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'appuntamenti' },
    { id: 'ordini-occhiali' },
    { id: 'esami-vista' },
    { id: 'riparazioni-occhiali' },
    { id: 'catalogo-ottica', label: 'Catalogo' },
    { id: 'clienti' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'app-oggi', title: 'Appuntamenti oggi', type: 'kpi', entity: 'appuntamenti', metric: 'count', filters: [{ field: 'data', op: 'today' }], icon: 'CalendarCheck' },
    { id: 'ordini-pronti', title: 'Occhiali pronti da consegnare', type: 'kpi', entity: 'ordini-occhiali', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'Pronto' }], icon: 'CircleCheck' },
    { id: 'clienti-tot', title: 'Clienti in anagrafica', type: 'kpi', entity: 'clienti', metric: 'count', icon: 'Users' },
    { id: 'valore-laboratorio', title: 'Ordini in laboratorio', type: 'kpi', entity: 'ordini-occhiali', metric: 'sum', field: 'importo', format: 'money', filters: [{ field: 'stato', op: 'eq', value: 'In laboratorio' }], icon: 'Euro' },
    { id: 'prossime-consegne', title: 'Prossime consegne', type: 'list', entity: 'ordini-occhiali', filters: [{ field: 'consegnaPrevista', op: 'future' }], sortBy: 'consegnaPrevista', limit: 6, span: 2 },
    { id: 'catalogo-categoria', title: 'Catalogo per categoria', type: 'pie', entity: 'catalogo-ottica', groupBy: 'categoria', span: 2 },
    { id: 'ordini-lente', title: 'Ordini per tipo di lente', type: 'bar', entity: 'ordini-occhiali', groupBy: 'tipoLente', span: 2 },
    { id: 'ultime-riparazioni', title: 'Ultime riparazioni', type: 'list', entity: 'riparazioni-occhiali', sortBy: '-dataRitiro', limit: 6, span: 2 },
  ],

  documents: [
    { id: 'preventivo-occhiali', name: 'Preventivo occhiali da vista', kind: 'preventivo', prefix: 'PRV', vatRate: 4, defaultNotes: 'Occhiali correttivi su misura: IVA agevolata 4%.', defaultLines: [{ descrizione: 'Montatura da vista', quantita: 1, prezzo: 140 }, { descrizione: 'Lenti monofocali antiriflesso (coppia)', quantita: 1, prezzo: 120 }] },
    { id: 'ricevuta', name: 'Ricevuta vendita', kind: 'ricevuta', prefix: 'RIC', vatRate: 22, defaultLines: [{ descrizione: 'Occhiali da sole', quantita: 1, prezzo: 110 }] },
    { id: 'fattura', name: 'Fattura', kind: 'fattura', prefix: 'FT', vatRate: 22 },
  ],

  automations: [
    { id: 'occhiali-pronti', name: 'Occhiali pronti', description: 'Avvisa quando un ordine è pronto per essere consegnato al cliente.', enabled: true, trigger: { type: 'field.equals', entity: 'ordini-occhiali', field: 'stato', value: 'Pronto' }, action: { type: 'notify', message: 'Chiamare il cliente, occhiali pronti: {{title}}', level: 'success' } },
    { id: 'scorta-catalogo', name: 'Articolo sotto scorta', description: 'Avvisa quando un articolo del catalogo scende sotto la scorta minima.', enabled: true, trigger: { type: 'threshold.below', entity: 'catalogo-ottica', field: 'giacenza', thresholdField: 'scortaMinima' }, action: { type: 'notify', message: 'Riordinare: {{title}}', level: 'warning' } },
    { id: 'controllo-vista', name: 'Controllo della vista', description: 'Promemoria per i clienti con il controllo periodico entro 30 giorni.', enabled: false, trigger: { type: 'date.within', entity: 'esami-vista', field: 'prossimoControllo', days: 30 }, action: { type: 'notify', message: 'Proporre il controllo della vista: {{title}}', level: 'info' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Giovanni De Luca', tipo: 'Privato', email: 'giovanni.deluca@example.com', telefono: '333 9081726', citta: 'Bari' },
      { id: 'c2', nome: 'Simona Ruggiero', tipo: 'Privato', email: 'simona.ruggiero@example.com', telefono: '349 3344556', citta: 'Bari' },
      { id: 'c3', nome: 'Antonio Leone', tipo: 'Privato', telefono: '320 7788112', citta: 'Modugno' },
      { id: 'c4', nome: 'Rosa Santoro', tipo: 'Privato', email: 'rosa.santoro@example.com', telefono: '338 2299001', citta: 'Bitonto' },
      { id: 'c5', nome: 'Michele Vitale', tipo: 'Privato', email: 'michele.vitale@example.com', telefono: '347 6600123', citta: 'Bari' },
    ],
    'catalogo-ottica': [
      { id: 'o1', nome: 'Montatura acetato nero 52', categoria: 'Montature da vista', marca: 'Linea Classica', giacenza: 6, scortaMinima: 3, prezzo: 140 },
      { id: 'o2', nome: 'Montatura titanio leggera 54', categoria: 'Montature da vista', marca: 'Linea Titan', giacenza: 2, scortaMinima: 3, prezzo: 220 },
      { id: 'o3', nome: 'Occhiale da sole polarizzato', categoria: 'Occhiali da sole', marca: 'Linea Mare', giacenza: 8, scortaMinima: 4, prezzo: 110 },
      { id: 'o4', nome: 'Lenti monofocali antiriflesso (coppia)', categoria: 'Lenti oftalmiche', marca: 'Laboratorio partner', giacenza: 20, scortaMinima: 10, prezzo: 120 },
      { id: 'o5', nome: 'Lenti progressive (coppia)', categoria: 'Lenti oftalmiche', marca: 'Laboratorio partner', giacenza: 10, scortaMinima: 5, prezzo: 390 },
      { id: 'o6', nome: 'Lenti a contatto mensili (6 pz)', categoria: 'Lenti a contatto', marca: 'Linea Comfort', giacenza: 3, scortaMinima: 6, prezzo: 28 },
      { id: 'o7', nome: 'Spray pulizia lenti 30 ml', categoria: 'Accessori', giacenza: 25, scortaMinima: 10, prezzo: 6 },
    ],
    'esami-vista': [
      { id: 'e1', titolo: 'Esame vista — De Luca', cliente: 'c1', data: day(-10), sferaOD: -2.25, cilindroOD: -0.5, sferaOS: -2, cilindroOS: -0.75, prossimoControllo: day(355) },
      { id: 'e2', titolo: 'Esame vista — Ruggiero', cliente: 'c2', data: day(-6), sferaOD: 1.5, sferaOS: 1.75, addizione: 2, prossimoControllo: day(359), note: 'Prima correzione per presbiopia, consigliate progressive.' },
      { id: 'e3', titolo: 'Esame vista — Leone', cliente: 'c3', data: day(-340), sferaOD: -0.75, sferaOS: -1, prossimoControllo: day(25) },
      { id: 'e4', titolo: 'Esame vista — Santoro', cliente: 'c4', data: day(-3), sferaOD: 0.5, cilindroOD: -1.25, sferaOS: 0.75, cilindroOS: -1, addizione: 1.5, prossimoControllo: day(362) },
      { id: 'e5', titolo: 'Esame vista — Vitale', cliente: 'c5', data: day(0), sferaOD: -4, sferaOS: -3.75, prossimoControllo: day(365) },
    ],
    'ordini-occhiali': [
      { id: 'r1', titolo: 'Occhiali da vista — De Luca', cliente: 'c1', esame: 'e1', montatura: 'o1', tipoLente: 'Monofocale', consegnaPrevista: day(-1), importo: 260, acconto: 100, stato: 'Pronto' },
      { id: 'r2', titolo: 'Progressive — Ruggiero', cliente: 'c2', esame: 'e2', montatura: 'o2', tipoLente: 'Progressiva', consegnaPrevista: day(4), importo: 610, acconto: 200, stato: 'In laboratorio' },
      { id: 'r3', titolo: 'Occhiali da ufficio — Santoro', cliente: 'c4', esame: 'e4', montatura: 'o1', tipoLente: 'Da ufficio', consegnaPrevista: day(6), importo: 330, acconto: 100, stato: 'In laboratorio' },
      { id: 'r4', titolo: 'Sole graduato — Vitale', cliente: 'c5', esame: 'e5', montatura: 'o3', tipoLente: 'Solare graduata', consegnaPrevista: day(9), importo: 290, stato: 'Ordinato' },
      { id: 'r5', titolo: 'Occhiali da vista — Leone', cliente: 'c3', montatura: 'o1', tipoLente: 'Monofocale', consegnaPrevista: day(-300), importo: 240, acconto: 240, stato: 'Consegnato' },
      { id: 'r6', titolo: 'Seconda montatura — Ruggiero', cliente: 'c2', esame: 'e2', montatura: 'o1', tipoLente: 'Progressiva', consegnaPrevista: day(0), importo: 450, acconto: 150, stato: 'Pronto' },
    ],
    'riparazioni-occhiali': [
      { id: 'x1', titolo: 'Sostituzione aste — Leone', cliente: 'c3', dataRitiro: day(-2), descrizione: 'Asta sinistra spezzata, ricambio originale.', costo: 25, stato: 'In lavorazione' },
      { id: 'x2', titolo: 'Saldatura ponte — De Luca', cliente: 'c1', dataRitiro: day(-5), costo: 30, stato: 'Pronto' },
      { id: 'x3', titolo: 'Sostituzione naselli — Santoro', cliente: 'c4', dataRitiro: day(0), costo: 0, stato: 'Consegnato' },
      { id: 'x4', titolo: 'Viti e regolazione — Vitale', cliente: 'c5', dataRitiro: day(-1), costo: 10, stato: 'Ricevuto' },
      { id: 'x5', titolo: 'Lente scheggiata — Ruggiero', cliente: 'c2', dataRitiro: day(-12), descrizione: 'Sostituzione lente destra.', costo: 60, stato: 'Consegnato' },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Esame della vista — Vitale', cliente: 'c5', tipoVisita: 'Esame della vista', data: at(0, '09:30'), durata: 40, operatore: 'Dott. Ottico Ferri', stato: 'Completato' },
      { id: 'a2', titolo: 'Ritiro occhiali — De Luca', cliente: 'c1', tipoVisita: 'Ritiro occhiali', data: at(0, '11:00'), durata: 15, operatore: 'Valeria', stato: 'Confermato' },
      { id: 'a3', titolo: 'Applicazione lenti a contatto — Leone', cliente: 'c3', tipoVisita: 'Applicazione lenti a contatto', data: at(0, '16:00'), durata: 45, operatore: 'Dott. Ottico Ferri', stato: 'Confermato' },
      { id: 'a4', titolo: 'Ritiro seconda montatura — Ruggiero', cliente: 'c2', tipoVisita: 'Ritiro occhiali', data: at(0, '18:30'), durata: 15, operatore: 'Valeria', stato: 'In attesa' },
      { id: 'a5', titolo: 'Ritiro progressive — Ruggiero', cliente: 'c2', tipoVisita: 'Ritiro occhiali', data: at(4, '17:00'), durata: 30, operatore: 'Dott. Ottico Ferri', stato: 'Confermato' },
      { id: 'a6', titolo: 'Controllo e regolazione — Santoro', cliente: 'c4', tipoVisita: 'Controllo e regolazione', data: at(6, '10:00'), durata: 20, operatore: 'Valeria', stato: 'Confermato' },
    ],
    documenti: [
      { id: 'd1', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-occhiali', cliente: 'c2', data: day(-6), stato: 'Accettato', iva: 4, righe: [{ descrizione: 'Montatura titanio leggera 54', quantita: 1, prezzo: 220 }, { descrizione: 'Lenti progressive (coppia)', quantita: 1, prezzo: 390 }] },
      { id: 'd2', numero: 'RIC-2026-001', tipo: 'ricevuta', template: 'ricevuta', cliente: 'c5', data: day(0), stato: 'Pagato', iva: 22, righe: [{ descrizione: 'Occhiale da sole polarizzato', quantita: 1, prezzo: 110 }, { descrizione: 'Spray pulizia lenti 30 ml', quantita: 1, prezzo: 6 }] },
      { id: 'd3', numero: 'PRV-2026-002', tipo: 'preventivo', template: 'preventivo-occhiali', cliente: 'c4', data: day(-3), stato: 'Accettato', iva: 4, righe: [{ descrizione: 'Montatura acetato nero 52', quantita: 1, prezzo: 140 }, { descrizione: 'Lenti da ufficio (coppia)', quantita: 1, prezzo: 190 }] },
    ],
  }),
});
