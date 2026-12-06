import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 🌾 Agriturismi — alloggi, soggiorni degli ospiti, esperienze in fattoria e spaccio aziendale.
 */
export default defineSector({
  id: 'agriturismi',
  name: 'Agriturismi',
  emoji: '🌾',
  family: 'ospitalita',
  description: 'Agriturismi e fattorie didattiche: camere e appartamenti, soggiorni degli ospiti, esperienze in azienda e vendita dei prodotti della fattoria.',
  accent: '#4d7c0f',

  entities: [
    {
      key: 'alloggi-agriturismo',
      label: 'Alloggio',
      labelPlural: 'Alloggi',
      icon: 'House',
      titleField: 'nome',
      statusField: 'stato',
      fields: [
        { key: 'nome', label: 'Alloggio', type: 'text', required: true, showInList: true },
        { key: 'tipologia', label: 'Tipologia', type: 'select', options: ['Camera doppia', 'Camera familiare', 'Appartamento', 'Casale intero'], showInList: true },
        { key: 'postiLetto', label: 'Posti letto', type: 'number', unit: 'posti', showInList: true },
        { key: 'prezzoNotte', label: 'Prezzo a notte', type: 'money', required: true, showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Libero', 'Occupato', 'Da pulire', 'Chiuso per stagione'], default: 'Libero', showInList: true },
        { key: 'dotazioni', label: 'Dotazioni', type: 'textarea', placeholder: 'Es. cucinino, camino, vista vigneto…' },
      ],
    },
    {
      key: 'soggiorni-agriturismo',
      label: 'Soggiorno',
      labelPlural: 'Soggiorni',
      icon: 'BedDouble',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'arrivo',
      fields: [
        { key: 'titolo', label: 'Soggiorno', type: 'text', required: true, showInList: true },
        { key: 'ospite', label: 'Ospite', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'alloggio', label: 'Alloggio', type: 'relation', relation: 'alloggi-agriturismo', showInList: true },
        { key: 'arrivo', label: 'Arrivo', type: 'date', required: true, showInList: true },
        { key: 'partenza', label: 'Partenza', type: 'date', showInList: true },
        { key: 'persone', label: 'Persone', type: 'number', unit: 'pers.' },
        { key: 'trattamento', label: 'Trattamento', type: 'select', options: ['Pernottamento e colazione', 'Mezza pensione', 'Pensione completa'], default: 'Pernottamento e colazione', showInList: true },
        { key: 'totale', label: 'Totale soggiorno', type: 'money', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Richiesta', 'Confermato', 'In corso', 'Concluso', 'Cancellato'], default: 'Richiesta', showInList: true },
      ],
    },
    {
      key: 'esperienze-fattoria',
      label: 'Esperienza',
      labelPlural: 'Esperienze in fattoria',
      icon: 'Tractor',
      titleField: 'nome',
      dateField: 'data',
      fields: [
        { key: 'nome', label: 'Esperienza', type: 'text', required: true, showInList: true },
        { key: 'tipo', label: 'Tipo', type: 'select', options: ['Degustazione', 'Corso di cucina', 'Visita in fattoria', 'Vendemmia / raccolta', 'Escursione'], showInList: true },
        { key: 'data', label: 'Data e ora', type: 'datetime', showInList: true },
        { key: 'postiDisponibili', label: 'Posti disponibili', type: 'number', unit: 'posti', showInList: true },
        { key: 'iscritti', label: 'Iscritti', type: 'number', unit: 'pers.', showInList: true },
        { key: 'prezzo', label: 'Prezzo a persona', type: 'money', showInList: true },
      ],
    },
    {
      key: 'prodotti-aziendali',
      label: 'Prodotto aziendale',
      labelPlural: 'Prodotti aziendali',
      icon: 'Grape',
      titleField: 'nome',
      fields: [
        { key: 'nome', label: 'Prodotto', type: 'text', required: true, showInList: true },
        { key: 'categoria', label: 'Categoria', type: 'select', options: ['Vino', 'Olio', 'Conserve', 'Formaggi', 'Miele', 'Ortofrutta'], showInList: true },
        { key: 'formato', label: 'Formato', type: 'text', placeholder: 'Es. bottiglia 0,75 L', showInList: true },
        { key: 'giacenza', label: 'Giacenza', type: 'number', unit: 'pz', showInList: true },
        { key: 'scortaMinima', label: 'Scorta minima', type: 'number', unit: 'pz' },
        { key: 'prezzo', label: 'Prezzo vendita', type: 'money', showInList: true },
      ],
    },
  ],

  coreEntities: {
    clienti: {
      label: 'Ospite',
      labelPlural: 'Ospiti',
      extraFields: [
        { key: 'provenienza', label: 'Provenienza', type: 'select', options: ['Italia', 'Europa', 'Extra UE'], showInList: true },
      ],
    },
    appuntamenti: {
      label: 'Prenotazione tavolo / attività',
      labelPlural: 'Prenotazioni tavoli e attività',
      extraFields: [
        { key: 'persone', label: 'Persone', type: 'number', unit: 'pers.', showInList: true },
      ],
    },
  },

  agendaSources: [
    { entity: 'soggiorni-agriturismo', dateField: 'arrivo' },
    { entity: 'esperienze-fattoria', dateField: 'data' },
    { entity: 'appuntamenti', dateField: 'data' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'soggiorni-agriturismo' },
    { id: 'alloggi-agriturismo' },
    { id: 'esperienze-fattoria' },
    { id: 'prodotti-aziendali', label: 'Spaccio aziendale' },
    { id: 'appuntamenti', label: 'Tavoli e attività' },
    { id: 'clienti', label: 'Ospiti' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'soggiorni-in-corso', title: 'Soggiorni in corso', type: 'kpi', entity: 'soggiorni-agriturismo', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'In corso' }], icon: 'BedDouble' },
    { id: 'arrivi-prossimi', title: 'Arrivi nei prossimi 7 giorni', type: 'kpi', entity: 'soggiorni-agriturismo', metric: 'count', filters: [{ field: 'arrivo', op: 'within', value: 7 }], icon: 'Luggage' },
    { id: 'prenotazioni-oggi', title: 'Tavoli e attività oggi', type: 'kpi', entity: 'appuntamenti', metric: 'count', filters: [{ field: 'data', op: 'today' }], icon: 'Utensils' },
    { id: 'valore-soggiorni', title: 'Valore soggiorni confermati', type: 'kpi', entity: 'soggiorni-agriturismo', metric: 'sum', field: 'totale', format: 'money', filters: [{ field: 'stato', op: 'eq', value: 'Confermato' }], icon: 'Euro' },
    { id: 'prossimi-arrivi', title: 'Prossimi arrivi', type: 'list', entity: 'soggiorni-agriturismo', filters: [{ field: 'arrivo', op: 'future' }], sortBy: 'arrivo', limit: 6, span: 2 },
    { id: 'alloggi-stato', title: 'Alloggi per stato', type: 'pie', entity: 'alloggi-agriturismo', groupBy: 'stato', span: 2 },
    { id: 'soggiorni-trattamento', title: 'Soggiorni per trattamento', type: 'bar', entity: 'soggiorni-agriturismo', groupBy: 'trattamento', span: 2 },
    { id: 'prossime-esperienze', title: 'Prossime esperienze in fattoria', type: 'list', entity: 'esperienze-fattoria', filters: [{ field: 'data', op: 'future' }], sortBy: 'data', limit: 6, span: 2 },
  ],

  documents: [
    { id: 'preventivo-soggiorno', name: 'Preventivo soggiorno', kind: 'preventivo', prefix: 'PRV', vatRate: 10, defaultLines: [{ descrizione: 'Pernottamento camera doppia con colazione (a notte)', quantita: 3, prezzo: 110 }] },
    { id: 'ricevuta-soggiorno', name: 'Ricevuta soggiorno', kind: 'ricevuta', prefix: 'RIC', vatRate: 10, defaultLines: [{ descrizione: 'Soggiorno in agriturismo', quantita: 1, prezzo: 330 }] },
    { id: 'fattura-agriturismo', name: 'Fattura', kind: 'fattura', prefix: 'FT', vatRate: 10 },
  ],

  automations: [
    { id: 'arrivo-ospiti', name: 'Arrivo ospiti', description: 'Promemoria per i soggiorni confermati con arrivo entro 2 giorni.', enabled: true, trigger: { type: 'date.within', entity: 'soggiorni-agriturismo', field: 'arrivo', days: 2, filters: [{ field: 'stato', op: 'eq', value: 'Confermato' }] }, action: { type: 'notify', message: 'Ospiti in arrivo: {{title}}', level: 'info' } },
    { id: 'scorta-spaccio', name: 'Prodotti dello spaccio in esaurimento', description: 'Avvisa quando un prodotto aziendale scende sotto la scorta minima.', enabled: true, trigger: { type: 'threshold.below', entity: 'prodotti-aziendali', field: 'giacenza', thresholdField: 'scortaMinima' }, action: { type: 'notify', message: 'Prodotto in esaurimento: {{title}}', level: 'warning' } },
    { id: 'richiesta-senza-risposta', name: 'Richieste senza risposta', description: 'Segnala le richieste di soggiorno ancora da confermare con arrivo entro 14 giorni.', enabled: false, trigger: { type: 'date.within', entity: 'soggiorni-agriturismo', field: 'arrivo', days: 14, filters: [{ field: 'stato', op: 'eq', value: 'Richiesta' }] }, action: { type: 'notify', message: 'Rispondere alla richiesta: {{title}}', level: 'warning' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Giorgio Bianchi', tipo: 'Privato', email: 'giorgio.bianchi@example.com', telefono: '335 1122334', citta: 'Milano', provenienza: 'Italia' },
      { id: 'c2', nome: 'Anna Schneider', tipo: 'Privato', email: 'anna.schneider@example.com', telefono: '+49 151 2345678', citta: 'Monaco di Baviera', provenienza: 'Europa' },
      { id: 'c3', nome: 'Famiglia Lombardi', tipo: 'Privato', email: 'paola.lombardi@example.com', telefono: '348 5566778', citta: 'Roma', provenienza: 'Italia' },
      { id: 'c4', nome: 'Circolo Escursionisti Valdelsa', tipo: 'Azienda', email: 'info@escursionistivaldelsa.example', telefono: '0577 445566', citta: 'Poggibonsi', piva: '01234509876', provenienza: 'Italia' },
      { id: 'c5', nome: 'Emily Clarke', tipo: 'Privato', email: 'emily.clarke@example.com', telefono: '+1 415 5550199', citta: 'San Francisco', provenienza: 'Extra UE' },
    ],
    'alloggi-agriturismo': [
      { id: 'al1', nome: 'Camera Ulivo', tipologia: 'Camera doppia', postiLetto: 2, prezzoNotte: 95, stato: 'Occupato', dotazioni: 'Bagno privato, vista oliveto' },
      { id: 'al2', nome: 'Camera Vigna', tipologia: 'Camera doppia', postiLetto: 2, prezzoNotte: 110, stato: 'Libero', dotazioni: 'Terrazzino sul vigneto' },
      { id: 'al3', nome: 'Camera Girasole', tipologia: 'Camera familiare', postiLetto: 4, prezzoNotte: 140, stato: 'Occupato' },
      { id: 'al4', nome: 'Appartamento Fienile', tipologia: 'Appartamento', postiLetto: 4, prezzoNotte: 160, stato: 'Da pulire', dotazioni: 'Cucina attrezzata, camino' },
      { id: 'al5', nome: 'Appartamento Granaio', tipologia: 'Appartamento', postiLetto: 6, prezzoNotte: 190, stato: 'Libero' },
      { id: 'al6', nome: 'Casale Poggio Alto', tipologia: 'Casale intero', postiLetto: 10, prezzoNotte: 420, stato: 'Chiuso per stagione', dotazioni: 'Piscina, giardino, barbecue' },
    ],
    'soggiorni-agriturismo': [
      { id: 'sg1', titolo: 'Soggiorno Bianchi', ospite: 'c1', alloggio: 'al1', arrivo: day(-2), partenza: day(2), persone: 2, trattamento: 'Pernottamento e colazione', totale: 380, stato: 'In corso' },
      { id: 'sg2', titolo: 'Soggiorno famiglia Lombardi', ospite: 'c3', alloggio: 'al3', arrivo: day(-1), partenza: day(4), persone: 4, trattamento: 'Mezza pensione', totale: 980, stato: 'In corso' },
      { id: 'sg3', titolo: 'Soggiorno Schneider', ospite: 'c2', alloggio: 'al2', arrivo: day(1), partenza: day(6), persone: 2, trattamento: 'Mezza pensione', totale: 750, stato: 'Confermato' },
      { id: 'sg4', titolo: 'Soggiorno Clarke', ospite: 'c5', alloggio: 'al5', arrivo: day(5), partenza: day(12), persone: 3, trattamento: 'Pernottamento e colazione', totale: 1330, stato: 'Confermato' },
      { id: 'sg5', titolo: 'Weekend Circolo Escursionisti', ospite: 'c4', alloggio: 'al4', arrivo: day(10), partenza: day(12), persone: 4, trattamento: 'Pensione completa', totale: 640, stato: 'Richiesta' },
      { id: 'sg6', titolo: 'Soggiorno Bianchi (primavera)', ospite: 'c1', alloggio: 'al2', arrivo: day(-40), partenza: day(-37), persone: 2, trattamento: 'Pernottamento e colazione', totale: 330, stato: 'Concluso' },
    ],
    'esperienze-fattoria': [
      { id: 'e1', nome: 'Degustazione vini e olio', tipo: 'Degustazione', data: at(0, '17:30'), postiDisponibili: 12, iscritti: 8, prezzo: 25 },
      { id: 'e2', nome: 'Corso di pasta fatta in casa', tipo: 'Corso di cucina', data: at(1, '10:00'), postiDisponibili: 10, iscritti: 6, prezzo: 45 },
      { id: 'e3', nome: 'Visita agli animali per bambini', tipo: 'Visita in fattoria', data: at(2, '10:30'), postiDisponibili: 20, iscritti: 9, prezzo: 8 },
      { id: 'e4', nome: 'Passeggiata tra i vigneti', tipo: 'Escursione', data: at(4, '09:00'), postiDisponibili: 15, iscritti: 4, prezzo: 15 },
      { id: 'e5', nome: 'Raccolta delle olive', tipo: 'Vendemmia / raccolta', data: at(6, '09:30'), postiDisponibili: 12, iscritti: 3, prezzo: 30 },
    ],
    'prodotti-aziendali': [
      { id: 'p1', nome: 'Chianti DOCG', categoria: 'Vino', formato: 'Bottiglia 0,75 L', giacenza: 84, scortaMinima: 24, prezzo: 14 },
      { id: 'p2', nome: 'Olio extravergine di oliva', categoria: 'Olio', formato: 'Lattina 1 L', giacenza: 9, scortaMinima: 12, prezzo: 18 },
      { id: 'p3', nome: 'Confettura di fichi', categoria: 'Conserve', formato: 'Vasetto 220 g', giacenza: 30, scortaMinima: 10, prezzo: 6.5 },
      { id: 'p4', nome: 'Pecorino stagionato', categoria: 'Formaggi', formato: 'Forma 1 kg circa', giacenza: 5, scortaMinima: 6, prezzo: 22 },
      { id: 'p5', nome: 'Miele di millefiori', categoria: 'Miele', formato: 'Vasetto 500 g', giacenza: 22, scortaMinima: 8, prezzo: 9 },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Pranzo — famiglia Lombardi', cliente: 'c3', data: at(0, '13:00'), durata: 90, operatore: 'Rosa', stato: 'Confermato', persone: 4 },
      { id: 'a2', titolo: 'Degustazione — Bianchi', cliente: 'c1', data: at(0, '17:30'), durata: 90, operatore: 'Marco', stato: 'Confermato', persone: 2 },
      { id: 'a3', titolo: 'Cena — Bianchi', cliente: 'c1', data: at(0, '20:00'), durata: 120, operatore: 'Rosa', stato: 'Confermato', persone: 2 },
      { id: 'a4', titolo: 'Corso di pasta — Schneider', cliente: 'c2', data: at(1, '10:00'), durata: 180, operatore: 'Rosa', stato: 'Confermato', persone: 2 },
      { id: 'a5', titolo: 'Pranzo di gruppo — Circolo Escursionisti', cliente: 'c4', data: at(10, '13:00'), durata: 150, operatore: 'Rosa', stato: 'In attesa', persone: 18 },
      { id: 'a6', titolo: 'Cena di benvenuto — Clarke', cliente: 'c5', data: at(5, '20:00'), durata: 120, operatore: 'Rosa', stato: 'Confermato', persone: 3 },
    ],
    documenti: [
      { id: 'd1', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-soggiorno', cliente: 'c4', data: day(-2), stato: 'Inviato', iva: 10, righe: [{ descrizione: 'Appartamento Fienile, pensione completa (a notte)', quantita: 2, prezzo: 320 }] },
      { id: 'd2', numero: 'RIC-2026-001', tipo: 'ricevuta', template: 'ricevuta-soggiorno', cliente: 'c1', data: day(-37), stato: 'Pagato', iva: 10, righe: [{ descrizione: 'Camera Vigna con colazione (a notte)', quantita: 3, prezzo: 110 }] },
      { id: 'd3', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura-agriturismo', cliente: 'c3', data: day(0), stato: 'Bozza', iva: 10, righe: [{ descrizione: 'Camera Girasole, mezza pensione (a notte)', quantita: 5, prezzo: 196 }] },
    ],
  }),
});
