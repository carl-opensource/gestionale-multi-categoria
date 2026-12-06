import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * ☕ Bar e caffetterie — listino banco, chiusure di cassa, scorte e ordini ai fornitori.
 */
export default defineSector({
  id: 'bar-caffetterie',
  name: 'Bar e caffetterie',
  emoji: '☕',
  family: 'ospitalita',
  description: 'Bar, caffetterie e pasticcerie da banco: listino prezzi, incassi di fine giornata, scorte di magazzino, ordini ai fornitori e turni del personale.',
  accent: '#8a4b14',

  entities: [
    {
      key: 'listino-bar',
      label: 'Prodotto a listino',
      labelPlural: 'Listino bar',
      icon: 'Coffee',
      titleField: 'nome',
      statusField: 'disponibilita',
      fields: [
        { key: 'nome', label: 'Prodotto', type: 'text', required: true, showInList: true },
        { key: 'categoria', label: 'Categoria', type: 'select', options: ['Caffetteria', 'Colazione', 'Bevande', 'Aperitivi', 'Panini e snack', 'Gelati'], showInList: true },
        { key: 'prezzoBanco', label: 'Prezzo al banco', type: 'money', required: true, showInList: true },
        { key: 'prezzoTavolo', label: 'Prezzo al tavolo', type: 'money', showInList: true },
        { key: 'disponibilita', label: 'Disponibilità', type: 'select', options: ['Disponibile', 'Esaurito', 'Stagionale'], default: 'Disponibile', showInList: true },
        { key: 'allergeni', label: 'Allergeni', type: 'text', placeholder: 'Es. latte, glutine, frutta a guscio' },
      ],
    },
    {
      key: 'chiusure-cassa',
      label: 'Chiusura di cassa',
      labelPlural: 'Chiusure di cassa',
      icon: 'Receipt',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'titolo', label: 'Chiusura', type: 'text', required: true, showInList: true },
        { key: 'data', label: 'Data', type: 'date', required: true, showInList: true },
        { key: 'turno', label: 'Turno', type: 'select', options: ['Mattina', 'Pomeriggio', 'Sera'], showInList: true },
        { key: 'contanti', label: 'Incasso contanti', type: 'money', showInList: true },
        { key: 'elettronico', label: 'Incasso carte / app', type: 'money', showInList: true },
        { key: 'totale', label: 'Totale giornata', type: 'money', required: true, showInList: true },
        { key: 'scontrini', label: 'Scontrini emessi', type: 'number', unit: 'pz' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Quadrata', 'Differenza da verificare', 'Versata in banca'], default: 'Quadrata', showInList: true },
      ],
    },
    {
      key: 'scorte-bar',
      label: 'Articolo di magazzino',
      labelPlural: 'Scorte',
      icon: 'Boxes',
      titleField: 'articolo',
      fields: [
        { key: 'articolo', label: 'Articolo', type: 'text', required: true, showInList: true },
        { key: 'categoria', label: 'Categoria', type: 'select', options: ['Caffè', 'Latte e latticini', 'Bevande', 'Alcolici', 'Dolci e cornetti', 'Monouso'], showInList: true },
        { key: 'giacenza', label: 'Giacenza', type: 'number', unit: 'pz', showInList: true },
        { key: 'scortaMinima', label: 'Scorta minima', type: 'number', unit: 'pz', showInList: true },
        { key: 'fornitore', label: 'Fornitore', type: 'text', showInList: true },
        { key: 'costoUnitario', label: 'Costo unitario', type: 'money' },
      ],
    },
    {
      key: 'ordini-fornitori-bar',
      label: 'Ordine fornitore',
      labelPlural: 'Ordini fornitori',
      icon: 'Truck',
      titleField: 'descrizione',
      statusField: 'stato',
      dateField: 'consegna',
      fields: [
        { key: 'descrizione', label: 'Ordine', type: 'text', required: true, showInList: true },
        { key: 'fornitore', label: 'Fornitore', type: 'text', required: true, showInList: true },
        { key: 'consegna', label: 'Consegna prevista', type: 'date', showInList: true },
        { key: 'importo', label: 'Importo', type: 'money', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Da inviare', 'Inviato', 'Consegnato', 'Annullato'], default: 'Da inviare', showInList: true },
        { key: 'note', label: 'Note', type: 'textarea' },
      ],
    },
  ],

  coreEntities: {
    appuntamenti: {
      label: 'Prenotazione',
      labelPlural: 'Prenotazioni',
      extraFields: [
        { key: 'coperti', label: 'Persone', type: 'number', unit: 'pers.', showInList: true },
        { key: 'occasione', label: 'Occasione', type: 'select', options: ['Colazione di lavoro', 'Aperitivo', 'Compleanno', 'Rinfresco', 'Altro'], showInList: true },
      ],
    },
  },

  agendaSources: [
    { entity: 'appuntamenti', dateField: 'data' },
    { entity: 'ordini-fornitori-bar', dateField: 'consegna' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'listino-bar', label: 'Listino prezzi' },
    { id: 'chiusure-cassa' },
    { id: 'scorte-bar', label: 'Magazzino' },
    { id: 'ordini-fornitori-bar' },
    { id: 'appuntamenti', label: 'Prenotazioni e rinfreschi' },
    { id: 'clienti' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'incasso-mese', title: 'Incassi del mese', type: 'kpi', entity: 'chiusure-cassa', metric: 'sum', field: 'totale', format: 'money', filters: [{ field: 'data', op: 'thisMonth' }], icon: 'Euro' },
    { id: 'prenotazioni-oggi', title: 'Prenotazioni oggi', type: 'kpi', entity: 'appuntamenti', metric: 'count', filters: [{ field: 'data', op: 'today' }], icon: 'CalendarCheck' },
    { id: 'ordini-aperti', title: 'Ordini in arrivo', type: 'kpi', entity: 'ordini-fornitori-bar', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'Inviato' }], icon: 'Truck' },
    { id: 'prodotti-listino', title: 'Prodotti a listino', type: 'kpi', entity: 'listino-bar', metric: 'count', filters: [{ field: 'disponibilita', op: 'eq', value: 'Disponibile' }], icon: 'Coffee' },
    { id: 'ultime-chiusure', title: 'Ultime chiusure di cassa', type: 'list', entity: 'chiusure-cassa', sortBy: '-data', limit: 6, span: 2 },
    { id: 'listino-categoria', title: 'Listino per categoria', type: 'pie', entity: 'listino-bar', groupBy: 'categoria', span: 2 },
    { id: 'scorte-categoria', title: 'Articoli di magazzino per categoria', type: 'bar', entity: 'scorte-bar', groupBy: 'categoria', span: 2 },
    { id: 'prossime-prenotazioni', title: 'Prossime prenotazioni', type: 'list', entity: 'appuntamenti', filters: [{ field: 'data', op: 'future' }], sortBy: 'data', limit: 6, span: 2 },
  ],

  documents: [
    { id: 'ricevuta-bar', name: 'Ricevuta consumazioni', kind: 'ricevuta', prefix: 'RIC', vatRate: 10, defaultLines: [{ descrizione: 'Caffè espresso', quantita: 2, prezzo: 1.2 }, { descrizione: 'Cornetto', quantita: 2, prezzo: 1.5 }] },
    { id: 'preventivo-rinfresco', name: 'Preventivo rinfresco / aperitivo', kind: 'preventivo', prefix: 'PRV', vatRate: 10, defaultLines: [{ descrizione: 'Aperitivo a buffet (a persona)', quantita: 20, prezzo: 12 }] },
    { id: 'fattura-bar', name: 'Fattura', kind: 'fattura', prefix: 'FT', vatRate: 10 },
  ],

  automations: [
    { id: 'scorta-bassa-bar', name: 'Scorta in esaurimento', description: 'Avvisa quando un articolo di magazzino scende sotto la scorta minima.', enabled: true, trigger: { type: 'threshold.below', entity: 'scorte-bar', field: 'giacenza', thresholdField: 'scortaMinima' }, action: { type: 'notify', message: 'Da riordinare: {{title}}', level: 'warning' } },
    { id: 'consegna-in-arrivo', name: 'Consegna in arrivo', description: 'Promemoria per gli ordini con consegna prevista entro 2 giorni.', enabled: true, trigger: { type: 'date.within', entity: 'ordini-fornitori-bar', field: 'consegna', days: 2, filters: [{ field: 'stato', op: 'eq', value: 'Inviato' }] }, action: { type: 'notify', message: 'Consegna in arrivo: {{title}}', level: 'info' } },
    { id: 'differenza-cassa', name: 'Differenza di cassa', description: 'Segnala una chiusura di cassa che non quadra.', enabled: false, trigger: { type: 'field.equals', entity: 'chiusure-cassa', field: 'stato', value: 'Differenza da verificare' }, action: { type: 'notify', message: 'Controllare la chiusura: {{title}}', level: 'warning' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Luca Ferrari', tipo: 'Privato', email: 'luca.ferrari@example.com', telefono: '333 1234567', citta: 'Bologna' },
      { id: 'c2', nome: 'Studio Notarile Benassi', tipo: 'Azienda', email: 'segreteria@studiobenassi.example', telefono: '051 2233445', citta: 'Bologna', piva: '03456789012' },
      { id: 'c3', nome: 'Francesca Rinaldi', tipo: 'Privato', email: 'francesca.rinaldi@example.com', telefono: '347 9988776', citta: 'Casalecchio di Reno' },
      { id: 'c4', nome: 'Palestra Fit Point', tipo: 'Azienda', email: 'info@fitpoint.example', telefono: '051 6677889', citta: 'Bologna', piva: '04567890123' },
      { id: 'c5', nome: 'Matteo Conti', tipo: 'Privato', telefono: '328 4455667', citta: 'San Lazzaro di Savena' },
    ],
    'listino-bar': [
      { id: 'l1', nome: 'Caffè espresso', categoria: 'Caffetteria', prezzoBanco: 1.2, prezzoTavolo: 1.8, disponibilita: 'Disponibile' },
      { id: 'l2', nome: 'Cappuccino', categoria: 'Caffetteria', prezzoBanco: 1.6, prezzoTavolo: 2.3, disponibilita: 'Disponibile', allergeni: 'Latte' },
      { id: 'l3', nome: 'Cornetto alla crema', categoria: 'Colazione', prezzoBanco: 1.5, prezzoTavolo: 2, disponibilita: 'Disponibile', allergeni: 'Glutine, latte, uova' },
      { id: 'l4', nome: 'Spremuta d\'arancia', categoria: 'Bevande', prezzoBanco: 3.5, prezzoTavolo: 4.5, disponibilita: 'Stagionale' },
      { id: 'l5', nome: 'Spritz', categoria: 'Aperitivi', prezzoBanco: 5, prezzoTavolo: 6.5, disponibilita: 'Disponibile' },
      { id: 'l6', nome: 'Tramezzino tonno e carciofi', categoria: 'Panini e snack', prezzoBanco: 3, prezzoTavolo: 3.8, disponibilita: 'Disponibile', allergeni: 'Glutine, pesce, uova' },
      { id: 'l7', nome: 'Toast prosciutto e formaggio', categoria: 'Panini e snack', prezzoBanco: 3.5, prezzoTavolo: 4.2, disponibilita: 'Disponibile', allergeni: 'Glutine, latte' },
      { id: 'l8', nome: 'Coppetta gelato 2 gusti', categoria: 'Gelati', prezzoBanco: 2.8, prezzoTavolo: 3.5, disponibilita: 'Esaurito', allergeni: 'Latte' },
    ],
    'chiusure-cassa': [
      { id: 'k1', titolo: 'Chiusura mattina', data: day(0), turno: 'Mattina', contanti: 412.5, elettronico: 388, totale: 800.5, scontrini: 312, stato: 'Quadrata' },
      { id: 'k2', titolo: 'Chiusura sera', data: day(-1), turno: 'Sera', contanti: 655, elettronico: 742.3, totale: 1397.3, scontrini: 418, stato: 'Versata in banca' },
      { id: 'k3', titolo: 'Chiusura sera', data: day(-2), turno: 'Sera', contanti: 590.2, elettronico: 701, totale: 1291.2, scontrini: 395, stato: 'Differenza da verificare' },
      { id: 'k4', titolo: 'Chiusura sera', data: day(-3), turno: 'Sera', contanti: 701.4, elettronico: 812.6, totale: 1514, scontrini: 461, stato: 'Versata in banca' },
      { id: 'k5', titolo: 'Chiusura sera', data: day(-4), turno: 'Sera', contanti: 498, elettronico: 640.5, totale: 1138.5, scontrini: 356, stato: 'Versata in banca' },
      { id: 'k6', titolo: 'Chiusura sera', data: day(-5), turno: 'Sera', contanti: 620, elettronico: 702, totale: 1322, scontrini: 402, stato: 'Versata in banca' },
    ],
    'scorte-bar': [
      { id: 's1', articolo: 'Caffè in grani miscela bar 1 kg', categoria: 'Caffè', giacenza: 6, scortaMinima: 8, fornitore: 'Torrefazione Emiliana', costoUnitario: 18.5 },
      { id: 's2', articolo: 'Latte fresco intero 1 L', categoria: 'Latte e latticini', giacenza: 24, scortaMinima: 12, fornitore: 'Latteria Valsamoggia', costoUnitario: 1.1 },
      { id: 's3', articolo: 'Acqua naturale 0,5 L', categoria: 'Bevande', giacenza: 96, scortaMinima: 48, fornitore: 'Distribuzione Bevande Reno', costoUnitario: 0.25 },
      { id: 's4', articolo: 'Aperitivo bitter 1 L', categoria: 'Alcolici', giacenza: 3, scortaMinima: 4, fornitore: 'Distribuzione Bevande Reno', costoUnitario: 11.9 },
      { id: 's5', articolo: 'Cornetti surgelati (cartone 60 pz)', categoria: 'Dolci e cornetti', giacenza: 4, scortaMinima: 2, fornitore: 'Dolciaria Felsinea', costoUnitario: 27 },
      { id: 's6', articolo: 'Bicchieri compostabili 200 ml', categoria: 'Monouso', giacenza: 350, scortaMinima: 200, fornitore: 'Eco Forniture Bologna', costoUnitario: 0.06 },
    ],
    'ordini-fornitori-bar': [
      { id: 'o1', descrizione: 'Caffè in grani 10 kg', fornitore: 'Torrefazione Emiliana', consegna: day(1), importo: 185, stato: 'Inviato' },
      { id: 'o2', descrizione: 'Bibite e acque settimanali', fornitore: 'Distribuzione Bevande Reno', consegna: day(2), importo: 240, stato: 'Inviato' },
      { id: 'o3', descrizione: 'Cornetti e mignon', fornitore: 'Dolciaria Felsinea', consegna: day(-1), importo: 162, stato: 'Consegnato' },
      { id: 'o4', descrizione: 'Monouso e tovaglioli', fornitore: 'Eco Forniture Bologna', consegna: day(5), importo: 78, stato: 'Da inviare' },
      { id: 'o5', descrizione: 'Latte e panna', fornitore: 'Latteria Valsamoggia', consegna: day(-3), importo: 64, stato: 'Consegnato' },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Colazione di lavoro — Studio Benassi', cliente: 'c2', data: at(0, '08:30'), durata: 60, operatore: 'Sofia', stato: 'Completato', coperti: 6, occasione: 'Colazione di lavoro' },
      { id: 'a2', titolo: 'Tavolo aperitivo — Ferrari', cliente: 'c1', data: at(0, '18:30'), durata: 90, operatore: 'Andrea', stato: 'Confermato', coperti: 4, occasione: 'Aperitivo' },
      { id: 'a3', titolo: 'Compleanno — Rinaldi', cliente: 'c3', data: at(0, '19:00'), durata: 120, operatore: 'Andrea', stato: 'Confermato', coperti: 12, occasione: 'Compleanno' },
      { id: 'a4', titolo: 'Rinfresco inaugurazione — Fit Point', cliente: 'c4', data: at(2, '18:00'), durata: 150, operatore: 'Sofia', stato: 'Confermato', coperti: 40, occasione: 'Rinfresco' },
      { id: 'a5', titolo: 'Aperitivo — Conti', cliente: 'c5', data: at(3, '19:00'), durata: 90, operatore: 'Andrea', stato: 'In attesa', coperti: 6, occasione: 'Aperitivo' },
      { id: 'a6', titolo: 'Colazione di lavoro — Studio Benassi', cliente: 'c2', data: at(7, '08:30'), durata: 60, operatore: 'Sofia', stato: 'Confermato', coperti: 8, occasione: 'Colazione di lavoro' },
    ],
    documenti: [
      { id: 'd1', numero: 'RIC-2026-001', tipo: 'ricevuta', template: 'ricevuta-bar', cliente: 'c2', data: day(0), stato: 'Pagato', iva: 10, righe: [{ descrizione: 'Cappuccino', quantita: 6, prezzo: 2.3 }, { descrizione: 'Cornetto alla crema', quantita: 6, prezzo: 2 }] },
      { id: 'd2', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-rinfresco', cliente: 'c4', data: day(-6), stato: 'Accettato', iva: 10, righe: [{ descrizione: 'Aperitivo a buffet (a persona)', quantita: 40, prezzo: 12 }, { descrizione: 'Torta celebrativa', quantita: 1, prezzo: 65 }] },
      { id: 'd3', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura-bar', cliente: 'c2', data: day(-10), stato: 'Inviato', iva: 10, righe: [{ descrizione: 'Colazioni di lavoro (mese precedente)', quantita: 4, prezzo: 38 }] },
    ],
  }),
});
