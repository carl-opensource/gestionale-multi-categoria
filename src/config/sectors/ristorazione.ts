import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 🍽️ Ristorazione — tavoli, comande, menu, prenotazioni, magazzino.
 * File di riferimento: tutti i settori seguono questa struttura.
 */
export default defineSector({
  id: 'ristorazione',
  name: 'Ristorazione',
  emoji: '🍽️',
  family: 'ospitalita',
  description: 'Ristoranti, trattorie, pizzerie e bar: sala, comande, menu, prenotazioni e magazzino.',
  accent: '#c2410c',

  entities: [
    {
      key: 'tavoli',
      label: 'Tavolo',
      labelPlural: 'Tavoli',
      icon: 'Armchair',
      titleField: 'nome',
      statusField: 'stato',
      fields: [
        { key: 'nome', label: 'Tavolo', type: 'text', required: true, showInList: true },
        { key: 'sala', label: 'Sala', type: 'select', options: ['Interna', 'Veranda', 'Dehors'], showInList: true },
        { key: 'coperti', label: 'Coperti', type: 'number', required: true, showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Libero', 'Occupato', 'Prenotato', 'Da pulire'], default: 'Libero', showInList: true },
      ],
    },
    {
      key: 'comande',
      label: 'Comanda',
      labelPlural: 'Comande',
      icon: 'ClipboardList',
      titleField: 'codice',
      statusField: 'stato',
      dateField: 'ora',
      fields: [
        { key: 'codice', label: 'Comanda', type: 'text', required: true, showInList: true },
        { key: 'tavolo', label: 'Tavolo', type: 'relation', relation: 'tavoli', showInList: true },
        { key: 'ora', label: 'Ora', type: 'datetime', showInList: true },
        { key: 'piatti', label: 'Piatti', type: 'textarea', placeholder: '2x Carbonara, 1x Tagliata…' },
        { key: 'coperti', label: 'Coperti', type: 'number' },
        { key: 'totale', label: 'Totale', type: 'money', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['In preparazione', 'Servita', 'Chiusa'], default: 'In preparazione', showInList: true },
      ],
    },
    {
      key: 'menu-piatti',
      label: 'Piatto',
      labelPlural: 'Menu',
      icon: 'BookOpen',
      titleField: 'nome',
      fields: [
        { key: 'nome', label: 'Piatto', type: 'text', required: true, showInList: true },
        { key: 'categoria', label: 'Categoria', type: 'select', options: ['Antipasti', 'Primi', 'Secondi', 'Pizze', 'Dolci', 'Bevande'], showInList: true },
        { key: 'prezzo', label: 'Prezzo', type: 'money', required: true, showInList: true },
        { key: 'allergeni', label: 'Allergeni', type: 'text' },
        { key: 'disponibile', label: 'Disponibile', type: 'boolean', default: true, showInList: true },
      ],
    },
    {
      key: 'prenotazioni',
      label: 'Prenotazione',
      labelPlural: 'Prenotazioni',
      icon: 'CalendarCheck',
      titleField: 'nome',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'nome', label: 'Nome', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti' },
        { key: 'data', label: 'Data e ora', type: 'datetime', required: true, showInList: true },
        { key: 'persone', label: 'Persone', type: 'number', required: true, showInList: true },
        { key: 'tavolo', label: 'Tavolo', type: 'relation', relation: 'tavoli', showInList: true },
        { key: 'telefono', label: 'Telefono', type: 'phone' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Confermata', 'In attesa', 'Arrivati', 'No-show'], default: 'Confermata', showInList: true },
        { key: 'note', label: 'Note', type: 'textarea' },
      ],
    },
    {
      key: 'magazzino',
      label: 'Articolo',
      labelPlural: 'Magazzino',
      icon: 'Warehouse',
      titleField: 'articolo',
      fields: [
        { key: 'articolo', label: 'Articolo', type: 'text', required: true, showInList: true },
        { key: 'categoria', label: 'Categoria', type: 'select', options: ['Secco', 'Fresco', 'Surgelato', 'Bevande', 'Pulizia'], showInList: true },
        { key: 'quantita', label: 'Quantità', type: 'number', showInList: true },
        { key: 'unita', label: 'Unità', type: 'select', options: ['kg', 'lt', 'pz', 'cartoni'] },
        { key: 'scortaMinima', label: 'Scorta minima', type: 'number', showInList: true },
        { key: 'fornitore', label: 'Fornitore', type: 'text' },
        { key: 'scadenza', label: 'Scadenza', type: 'date' },
      ],
    },
  ],

  agendaSources: [
    { entity: 'prenotazioni', dateField: 'data' },
    { entity: 'appuntamenti', dateField: 'data' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'tavoli', label: 'Sala & Tavoli' },
    { id: 'comande' },
    { id: 'prenotazioni' },
    { id: 'menu-piatti' },
    { id: 'magazzino' },
    { id: 'clienti' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'coperti-oggi', title: 'Prenotazioni oggi', type: 'kpi', entity: 'prenotazioni', metric: 'count', filters: [{ field: 'data', op: 'today' }], icon: 'CalendarCheck' },
    { id: 'persone-oggi', title: 'Coperti prenotati oggi', type: 'kpi', entity: 'prenotazioni', metric: 'sum', field: 'persone', filters: [{ field: 'data', op: 'today' }], icon: 'Users' },
    { id: 'incasso', title: 'Incasso comande chiuse', type: 'kpi', entity: 'comande', metric: 'sum', field: 'totale', format: 'money', filters: [{ field: 'stato', op: 'eq', value: 'Chiusa' }], icon: 'Euro' },
    { id: 'tavoli-occupati', title: 'Tavoli occupati', type: 'kpi', entity: 'tavoli', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'Occupato' }], icon: 'Armchair' },
    { id: 'prossime-prenotazioni', title: 'Prossime prenotazioni', type: 'list', entity: 'prenotazioni', filters: [{ field: 'data', op: 'future' }], sortBy: 'data', limit: 6, span: 2 },
    { id: 'piatti-categoria', title: 'Menu per categoria', type: 'pie', entity: 'menu-piatti', groupBy: 'categoria', span: 2 },
    { id: 'comande-stato', title: 'Comande per stato', type: 'bar', entity: 'comande', groupBy: 'stato', span: 2 },
    { id: 'scorte', title: 'Articoli di magazzino', type: 'list', entity: 'magazzino', sortBy: 'quantita', limit: 6, span: 2 },
  ],

  documents: [
    { id: 'preventivo-evento', name: 'Preventivo evento / banchetto', kind: 'preventivo', prefix: 'PRV', vatRate: 10, defaultLines: [{ descrizione: 'Menu degustazione', quantita: 30, prezzo: 45 }] },
    { id: 'ricevuta', name: 'Ricevuta', kind: 'ricevuta', prefix: 'RIC', vatRate: 10 },
    { id: 'fattura', name: 'Fattura', kind: 'fattura', prefix: 'FT', vatRate: 10 },
    { id: 'ordine-fornitore', name: 'Ordine fornitore', kind: 'ordine', prefix: 'ORD', vatRate: 10 },
  ],

  automations: [
    { id: 'scorte-basse', name: 'Avviso scorte basse', description: 'Notifica quando un articolo scende sotto la scorta minima.', enabled: true, trigger: { type: 'threshold.below', entity: 'magazzino', field: 'quantita', thresholdField: 'scortaMinima' }, action: { type: 'notify', message: 'Scorta bassa: {{title}}', level: 'warning' } },
    { id: 'prodotti-scadenza', name: 'Prodotti in scadenza', description: 'Avvisa 3 giorni prima della scadenza di un articolo.', enabled: true, trigger: { type: 'date.within', entity: 'magazzino', field: 'scadenza', days: 3 }, action: { type: 'notify', message: '{{title}} scade il {{field:scadenza}}', level: 'warning' } },
    { id: 'nuova-prenotazione', name: 'Nuova prenotazione', description: 'Notifica ad ogni nuova prenotazione.', enabled: false, trigger: { type: 'record.created', entity: 'prenotazioni' }, action: { type: 'notify', message: 'Nuova prenotazione: {{title}}', level: 'info' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Marco Bianchi', tipo: 'Privato', email: 'marco.bianchi@example.com', telefono: '333 1234567', citta: 'Bologna' },
      { id: 'c2', nome: 'Studio Ferri & Associati', tipo: 'Azienda', email: 'eventi@studioferri.example', telefono: '051 445566', citta: 'Bologna', piva: '01234567890' },
      { id: 'c3', nome: 'Giulia Rossi', tipo: 'Privato', email: 'giulia.r@example.com', telefono: '347 9876543', citta: 'Imola' },
      { id: 'c4', nome: 'Luca Conti', tipo: 'Privato', telefono: '320 5556677', citta: 'Bologna' },
    ],
    tavoli: [
      { id: 't1', nome: 'T1', sala: 'Interna', coperti: 2, stato: 'Occupato' },
      { id: 't2', nome: 'T2', sala: 'Interna', coperti: 4, stato: 'Libero' },
      { id: 't3', nome: 'T3', sala: 'Interna', coperti: 4, stato: 'Prenotato' },
      { id: 't4', nome: 'T4', sala: 'Interna', coperti: 6, stato: 'Occupato' },
      { id: 't5', nome: 'T5', sala: 'Veranda', coperti: 2, stato: 'Da pulire' },
      { id: 't6', nome: 'T6', sala: 'Veranda', coperti: 4, stato: 'Libero' },
      { id: 't7', nome: 'T7', sala: 'Veranda', coperti: 8, stato: 'Prenotato' },
      { id: 't8', nome: 'T8', sala: 'Dehors', coperti: 4, stato: 'Libero' },
      { id: 't9', nome: 'T9', sala: 'Dehors', coperti: 2, stato: 'Occupato' },
      { id: 't10', nome: 'T10', sala: 'Dehors', coperti: 6, stato: 'Libero' },
    ],
    'menu-piatti': [
      { id: 'p1', nome: 'Tagliere di salumi e squacquerone', categoria: 'Antipasti', prezzo: 14, disponibile: true, allergeni: 'Latte' },
      { id: 'p2', nome: 'Tortellini in brodo', categoria: 'Primi', prezzo: 16, disponibile: true, allergeni: 'Glutine, uova' },
      { id: 'p3', nome: 'Tagliatelle al ragù', categoria: 'Primi', prezzo: 13, disponibile: true, allergeni: 'Glutine, uova, sedano' },
      { id: 'p4', nome: 'Tagliata di manzo', categoria: 'Secondi', prezzo: 22, disponibile: true },
      { id: 'p5', nome: 'Cotoletta alla bolognese', categoria: 'Secondi', prezzo: 19, disponibile: false, allergeni: 'Glutine, latte, uova' },
      { id: 'p6', nome: 'Margherita', categoria: 'Pizze', prezzo: 8, disponibile: true, allergeni: 'Glutine, latte' },
      { id: 'p7', nome: 'Zuppa inglese', categoria: 'Dolci', prezzo: 7, disponibile: true, allergeni: 'Latte, uova' },
      { id: 'p8', nome: 'Sangiovese di Romagna (bottiglia)', categoria: 'Bevande', prezzo: 24, disponibile: true, allergeni: 'Solfiti' },
    ],
    comande: [
      { id: 'o1', codice: 'C-101', tavolo: 't1', ora: at(0, '12:40'), piatti: '1x Tagliatelle al ragù, 1x Tagliata', coperti: 2, totale: 41, stato: 'Servita' },
      { id: 'o2', codice: 'C-102', tavolo: 't4', ora: at(0, '13:05'), piatti: '3x Tortellini, 2x Margherita, 1x Sangiovese', coperti: 6, totale: 88, stato: 'In preparazione' },
      { id: 'o3', codice: 'C-099', tavolo: 't2', ora: at(-1, '20:15'), piatti: '2x Tagliere, 2x Tagliata, 2x Zuppa inglese', coperti: 4, totale: 108, stato: 'Chiusa' },
      { id: 'o4', codice: 'C-098', tavolo: 't7', ora: at(-1, '21:00'), piatti: 'Menu gruppo x8', coperti: 8, totale: 264, stato: 'Chiusa' },
      { id: 'o5', codice: 'C-103', tavolo: 't9', ora: at(0, '13:20'), piatti: '2x Margherita', coperti: 2, totale: 16, stato: 'In preparazione' },
    ],
    prenotazioni: [
      { id: 'b1', nome: 'Rossi', cliente: 'c3', data: at(0, '20:00'), persone: 4, tavolo: 't3', telefono: '347 9876543', stato: 'Confermata' },
      { id: 'b2', nome: 'Studio Ferri — cena aziendale', cliente: 'c2', data: at(0, '20:30'), persone: 8, tavolo: 't7', stato: 'Confermata', note: 'Menu fisso concordato' },
      { id: 'b3', nome: 'Bianchi', cliente: 'c1', data: at(1, '13:00'), persone: 2, tavolo: 't5', stato: 'In attesa' },
      { id: 'b4', nome: 'Conti', cliente: 'c4', data: at(2, '21:00'), persone: 6, tavolo: 't10', stato: 'Confermata' },
      { id: 'b5', nome: 'Verdi', data: at(-1, '20:00'), persone: 2, stato: 'No-show' },
    ],
    magazzino: [
      { id: 'm1', articolo: 'Farina 00', categoria: 'Secco', quantita: 8, unita: 'kg', scortaMinima: 20, fornitore: 'Molino Pasini', scadenza: day(120) },
      { id: 'm2', articolo: 'Mozzarella fior di latte', categoria: 'Fresco', quantita: 6, unita: 'kg', scortaMinima: 4, fornitore: 'Caseificio Emilia', scadenza: day(2) },
      { id: 'm3', articolo: 'Parmigiano Reggiano 24 mesi', categoria: 'Fresco', quantita: 3, unita: 'kg', scortaMinima: 5, fornitore: 'Caseificio Emilia', scadenza: day(60) },
      { id: 'm4', articolo: 'Sangiovese DOC', categoria: 'Bevande', quantita: 42, unita: 'pz', scortaMinima: 24, fornitore: 'Cantina Romagnola' },
      { id: 'm5', articolo: 'Manzo (controfiletto)', categoria: 'Fresco', quantita: 12, unita: 'kg', scortaMinima: 8, fornitore: 'Macelleria Neri', scadenza: day(4) },
      { id: 'm6', articolo: 'Detergente lavastoviglie', categoria: 'Pulizia', quantita: 2, unita: 'cartoni', scortaMinima: 2 },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Degustazione menu matrimonio', cliente: 'c2', data: at(3, '16:00'), durata: 90, stato: 'Confermato' },
      { id: 'a2', titolo: 'Consegna fornitore bevande', data: at(1, '10:00'), durata: 30, stato: 'Confermato' },
    ],
    documenti: [
      { id: 'd1', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-evento', cliente: 'c2', data: day(-5), stato: 'Inviato', iva: 10, righe: [{ descrizione: 'Cena aziendale — menu fisso', quantita: 25, prezzo: 42 }, { descrizione: 'Vini in abbinamento', quantita: 25, prezzo: 12 }] },
      { id: 'd2', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura', cliente: 'c2', data: day(-20), stato: 'Pagato', iva: 10, righe: [{ descrizione: 'Pranzo di lavoro', quantita: 12, prezzo: 28 }] },
      { id: 'd3', numero: 'ORD-2026-001', tipo: 'ordine', template: 'ordine-fornitore', data: day(-1), stato: 'Inviato', iva: 10, righe: [{ descrizione: 'Farina 00 (sacchi 25kg)', quantita: 4, prezzo: 18 }] },
    ],
  }),
});
