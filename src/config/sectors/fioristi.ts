import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 💐 Fioristi — ordini e consegne, composizioni, magazzino fiori e ricorrenze clienti.
 */
export default defineSector({
  id: 'fioristi',
  name: 'Fioristi',
  emoji: '💐',
  family: 'commercio',
  description: 'Negozi di fiori e piante: ordini con consegna, catalogo composizioni, fiori freschi in magazzino e promemoria per anniversari e ricorrenze.',
  accent: '#be185d',

  entities: [
    {
      key: 'ordini-fiori',
      label: 'Ordine',
      labelPlural: 'Ordini e consegne',
      icon: 'Truck',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'dataConsegna',
      fields: [
        { key: 'titolo', label: 'Ordine', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'composizione', label: 'Composizione', type: 'relation', relation: 'composizioni-floreali' },
        { key: 'occasione', label: 'Occasione', type: 'select', options: ['Compleanno', 'Anniversario', 'Matrimonio', 'Funerale', 'Nascita', 'Laurea', 'Altro'], showInList: true },
        { key: 'dataConsegna', label: 'Consegna', type: 'datetime', required: true, showInList: true },
        { key: 'modalita', label: 'Modalità', type: 'select', options: ['Ritiro in negozio', 'Consegna a domicilio'], default: 'Ritiro in negozio' },
        { key: 'indirizzoConsegna', label: 'Indirizzo di consegna', type: 'text' },
        { key: 'biglietto', label: 'Testo del biglietto', type: 'textarea', placeholder: 'Es. Tanti auguri dalla famiglia…' },
        { key: 'totale', label: 'Totale', type: 'money', required: true, showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Da preparare', 'Pronto', 'In consegna', 'Consegnato', 'Annullato'], default: 'Da preparare', showInList: true },
      ],
    },
    {
      key: 'composizioni-floreali',
      label: 'Composizione',
      labelPlural: 'Composizioni',
      icon: 'Flower2',
      titleField: 'nome',
      fields: [
        { key: 'nome', label: 'Composizione', type: 'text', required: true, showInList: true },
        { key: 'tipo', label: 'Tipo', type: 'select', options: ['Mazzo', 'Bouquet sposa', 'Centrotavola', 'Corona', 'Pianta', 'Cesto'], showInList: true },
        { key: 'fioriPrincipali', label: 'Fiori principali', type: 'text', showInList: true },
        { key: 'tempoPreparazione', label: 'Tempo di preparazione', type: 'number', unit: 'min', default: 20 },
        { key: 'prezzo', label: 'Prezzo', type: 'money', required: true, showInList: true },
        { key: 'note', label: 'Note', type: 'textarea' },
      ],
    },
    {
      key: 'magazzino-fiori',
      label: 'Articolo',
      labelPlural: 'Fiori e piante',
      icon: 'Sprout',
      titleField: 'nome',
      dateField: 'arrivo',
      fields: [
        { key: 'nome', label: 'Articolo', type: 'text', required: true, showInList: true },
        { key: 'categoria', label: 'Categoria', type: 'select', options: ['Fiori recisi', 'Piante verdi', 'Piante fiorite', 'Verde decorativo', 'Accessori'], showInList: true },
        { key: 'quantita', label: 'Giacenza', type: 'number', unit: 'steli/pz', showInList: true },
        { key: 'scortaMinima', label: 'Scorta minima', type: 'number', unit: 'steli/pz' },
        { key: 'costoUnitario', label: 'Costo unitario', type: 'money' },
        { key: 'fornitore', label: 'Fornitore', type: 'text' },
        { key: 'arrivo', label: 'Data arrivo', type: 'date', showInList: true },
      ],
    },
    {
      key: 'ricorrenze-clienti',
      label: 'Ricorrenza',
      labelPlural: 'Ricorrenze',
      icon: 'Gift',
      titleField: 'titolo',
      dateField: 'data',
      fields: [
        { key: 'titolo', label: 'Ricorrenza', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'tipo', label: 'Tipo', type: 'select', options: ['Compleanno', 'Anniversario', 'Onomastico', 'Altro'], showInList: true },
        { key: 'data', label: 'Prossima data', type: 'date', required: true, showInList: true },
        { key: 'preferenze', label: 'Fiori preferiti', type: 'text', showInList: true },
        { key: 'budget', label: 'Budget indicativo', type: 'money' },
      ],
    },
  ],

  coreEntities: {
    appuntamenti: {
      extraFields: [
        { key: 'tipoIncontro', label: 'Tipo di incontro', type: 'select', options: ['Consulenza matrimonio', 'Sopralluogo allestimento', 'Ritiro ordine', 'Altro'], showInList: true },
      ],
    },
  },

  agendaSources: [
    { entity: 'ordini-fiori', dateField: 'dataConsegna' },
    { entity: 'appuntamenti', dateField: 'data' },
    { entity: 'ricorrenze-clienti', dateField: 'data' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'ordini-fiori', label: 'Ordini e consegne' },
    { id: 'composizioni-floreali', label: 'Catalogo composizioni' },
    { id: 'magazzino-fiori', label: 'Fiori e piante' },
    { id: 'ricorrenze-clienti' },
    { id: 'clienti' },
    { id: 'appuntamenti', label: 'Consulenze' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'consegne-oggi', title: 'Consegne di oggi', type: 'kpi', entity: 'ordini-fiori', metric: 'count', filters: [{ field: 'dataConsegna', op: 'today' }], icon: 'Truck' },
    { id: 'venduto-mese', title: 'Ordini del mese', type: 'kpi', entity: 'ordini-fiori', metric: 'sum', field: 'totale', format: 'money', filters: [{ field: 'dataConsegna', op: 'thisMonth' }, { field: 'stato', op: 'neq', value: 'Annullato' }], icon: 'Euro' },
    { id: 'da-preparare', title: 'Ordini da preparare', type: 'kpi', entity: 'ordini-fiori', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'Da preparare' }], icon: 'ClipboardList' },
    { id: 'consulenze-oggi', title: 'Consulenze oggi', type: 'kpi', entity: 'appuntamenti', metric: 'count', filters: [{ field: 'data', op: 'today' }], icon: 'CalendarCheck' },
    { id: 'prossime-consegne', title: 'Prossime consegne', type: 'list', entity: 'ordini-fiori', filters: [{ field: 'dataConsegna', op: 'future' }], sortBy: 'dataConsegna', limit: 6, span: 2 },
    { id: 'ordini-occasione', title: 'Ordini per occasione', type: 'pie', entity: 'ordini-fiori', groupBy: 'occasione', span: 2 },
    { id: 'magazzino-categoria', title: 'Articoli per categoria', type: 'bar', entity: 'magazzino-fiori', groupBy: 'categoria', span: 2 },
    { id: 'ricorrenze-arrivo', title: 'Ricorrenze in arrivo', type: 'list', entity: 'ricorrenze-clienti', filters: [{ field: 'data', op: 'future' }], sortBy: 'data', limit: 6, span: 2 },
  ],

  documents: [
    { id: 'ricevuta', name: 'Ricevuta vendita fiori', kind: 'ricevuta', prefix: 'RIC', vatRate: 10, defaultLines: [{ descrizione: 'Mazzo di fiori misti', quantita: 1, prezzo: 35 }] },
    { id: 'fattura', name: 'Fattura', kind: 'fattura', prefix: 'FT', vatRate: 10 },
    { id: 'preventivo-allestimento', name: 'Preventivo allestimento evento', kind: 'preventivo', prefix: 'PRV', vatRate: 22, defaultLines: [{ descrizione: 'Bouquet sposa', quantita: 1, prezzo: 180 }, { descrizione: 'Centrotavola', quantita: 10, prezzo: 45 }, { descrizione: 'Allestimento chiesa', quantita: 1, prezzo: 450 }] },
  ],

  automations: [
    { id: 'scorta-fiori', name: 'Scorta fiori bassa', description: 'Avvisa quando un articolo scende sotto la scorta minima.', enabled: true, trigger: { type: 'threshold.below', entity: 'magazzino-fiori', field: 'quantita', thresholdField: 'scortaMinima' }, action: { type: 'notify', message: 'Da riordinare: {{title}}', level: 'warning' } },
    { id: 'ricorrenza-vicina', name: 'Ricorrenza in arrivo', description: 'Promemoria 7 giorni prima di una ricorrenza di un cliente, per proporre un omaggio floreale.', enabled: true, trigger: { type: 'date.within', entity: 'ricorrenze-clienti', field: 'data', days: 7 }, action: { type: 'notify', message: 'Ricorrenza in arrivo: {{title}}', level: 'info' } },
    { id: 'ordine-pronto', name: 'Ordine pronto', description: 'Notifica quando un ordine è pronto per il ritiro o la consegna.', enabled: false, trigger: { type: 'field.equals', entity: 'ordini-fiori', field: 'stato', value: 'Pronto' }, action: { type: 'notify', message: 'Ordine pronto: {{title}}', level: 'success' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Laura Bianchi', tipo: 'Privato', email: 'laura.bianchi@example.com', telefono: '333 1234567', citta: 'Firenze' },
      { id: 'c2', nome: 'Marco Fontana', tipo: 'Privato', email: 'marco.fontana@example.com', telefono: '347 2345678', citta: 'Sesto Fiorentino' },
      { id: 'c3', nome: 'Giovanna Esposito', tipo: 'Privato', telefono: '328 3456789', citta: 'Firenze' },
      { id: 'c4', nome: 'Ristorante La Loggia', tipo: 'Azienda', email: 'info@laloggia.example', telefono: '055 4567890', citta: 'Firenze', piva: '06543210987' },
      { id: 'c5', nome: 'Andrea e Silvia Conti', tipo: 'Privato', email: 'sposi.conti@example.com', telefono: '339 5678901', citta: 'Prato' },
    ],
    'composizioni-floreali': [
      { id: 'f1', nome: 'Mazzo di rose rosse (12)', tipo: 'Mazzo', fioriPrincipali: 'Rose rosse, eucalipto', tempoPreparazione: 15, prezzo: 48 },
      { id: 'f2', nome: 'Mazzo misto di stagione', tipo: 'Mazzo', fioriPrincipali: 'Ranuncoli, tulipani, gypsophila', tempoPreparazione: 20, prezzo: 35 },
      { id: 'f3', nome: 'Bouquet sposa romantico', tipo: 'Bouquet sposa', fioriPrincipali: 'Peonie, rose inglesi', tempoPreparazione: 90, prezzo: 180 },
      { id: 'f4', nome: 'Centrotavola basso', tipo: 'Centrotavola', fioriPrincipali: 'Ortensie, verde misto', tempoPreparazione: 30, prezzo: 45 },
      { id: 'f5', nome: 'Corona di cordoglio', tipo: 'Corona', fioriPrincipali: 'Gigli bianchi, crisantemi', tempoPreparazione: 60, prezzo: 150 },
      { id: 'f6', nome: 'Orchidea Phalaenopsis in vaso', tipo: 'Pianta', fioriPrincipali: 'Orchidea bianca', tempoPreparazione: 10, prezzo: 32 },
    ],
    'ordini-fiori': [
      { id: 'o1', titolo: 'Rose rosse — Fontana', cliente: 'c2', composizione: 'f1', occasione: 'Anniversario', dataConsegna: at(0, '11:00'), modalita: 'Consegna a domicilio', indirizzoConsegna: 'Via Gramsci 14, Sesto Fiorentino', biglietto: 'Dieci anni insieme. Ti amo, Marco', totale: 55, stato: 'In consegna' },
      { id: 'o2', titolo: 'Mazzo compleanno — Bianchi', cliente: 'c1', composizione: 'f2', occasione: 'Compleanno', dataConsegna: at(0, '16:30'), modalita: 'Ritiro in negozio', totale: 35, stato: 'Da preparare' },
      { id: 'o3', titolo: 'Centrotavola sala — La Loggia', cliente: 'c4', composizione: 'f4', occasione: 'Altro', dataConsegna: at(0, '18:00'), modalita: 'Consegna a domicilio', indirizzoConsegna: 'Piazza della Signoria 3, Firenze', totale: 270, stato: 'Da preparare' },
      { id: 'o4', titolo: 'Corona cordoglio — Esposito', cliente: 'c3', composizione: 'f5', occasione: 'Funerale', dataConsegna: at(-1, '09:00'), modalita: 'Consegna a domicilio', totale: 150, stato: 'Consegnato' },
      { id: 'o5', titolo: 'Orchidea nascita — Bianchi', cliente: 'c1', composizione: 'f6', occasione: 'Nascita', dataConsegna: at(-2, '10:30'), modalita: 'Ritiro in negozio', totale: 32, stato: 'Consegnato' },
      { id: 'o6', titolo: 'Mazzo laurea — Fontana', cliente: 'c2', composizione: 'f2', occasione: 'Laurea', dataConsegna: at(1, '10:00'), modalita: 'Ritiro in negozio', totale: 40, stato: 'Da preparare' },
      { id: 'o7', titolo: 'Fiori matrimonio Conti', cliente: 'c5', composizione: 'f3', occasione: 'Matrimonio', dataConsegna: at(12, '09:00'), modalita: 'Consegna a domicilio', indirizzoConsegna: 'Villa Medicea, Poggio a Caiano', totale: 1080, stato: 'Da preparare' },
    ],
    'magazzino-fiori': [
      { id: 'm1', nome: 'Rose rosse 60 cm', categoria: 'Fiori recisi', quantita: 40, scortaMinima: 50, costoUnitario: 1.2, fornitore: 'Mercato dei fiori di Pescia', arrivo: day(-1) },
      { id: 'm2', nome: 'Tulipani misti', categoria: 'Fiori recisi', quantita: 80, scortaMinima: 30, costoUnitario: 0.8, fornitore: 'Mercato dei fiori di Pescia', arrivo: day(-1) },
      { id: 'm3', nome: 'Gigli bianchi', categoria: 'Fiori recisi', quantita: 12, scortaMinima: 20, costoUnitario: 2.5, fornitore: 'Vivai Toscani', arrivo: day(-3) },
      { id: 'm4', nome: 'Orchidea Phalaenopsis', categoria: 'Piante fiorite', quantita: 9, scortaMinima: 4, costoUnitario: 14, fornitore: 'Vivai Toscani', arrivo: day(-6) },
      { id: 'm5', nome: 'Ficus benjamin', categoria: 'Piante verdi', quantita: 5, scortaMinima: 2, costoUnitario: 18, fornitore: 'Vivai Toscani', arrivo: day(-10) },
      { id: 'm6', nome: 'Eucalipto cinerea', categoria: 'Verde decorativo', quantita: 60, scortaMinima: 25, costoUnitario: 0.6, fornitore: 'Mercato dei fiori di Pescia', arrivo: day(-1) },
      { id: 'm7', nome: 'Nastro raso bianco', categoria: 'Accessori', quantita: 15, scortaMinima: 5, costoUnitario: 3, fornitore: 'Forniture Floreali srl', arrivo: day(-20) },
    ],
    'ricorrenze-clienti': [
      { id: 'r1', titolo: 'Compleanno moglie — Fontana', cliente: 'c2', tipo: 'Compleanno', data: day(5), preferenze: 'Rose bianche e lisianthus', budget: 50 },
      { id: 'r2', titolo: 'Anniversario matrimonio — Esposito', cliente: 'c3', tipo: 'Anniversario', data: day(18), preferenze: 'Mazzo colorato di stagione', budget: 40 },
      { id: 'r3', titolo: 'Onomastico — Laura Bianchi', cliente: 'c1', tipo: 'Onomastico', data: day(3), preferenze: 'Tulipani gialli', budget: 30 },
      { id: 'r4', titolo: 'Anniversario apertura — La Loggia', cliente: 'c4', tipo: 'Altro', data: day(40), preferenze: 'Composizione grande per ingresso', budget: 200 },
      { id: 'r5', titolo: 'Primo anniversario — Conti', cliente: 'c5', tipo: 'Anniversario', data: day(377), preferenze: 'Peonie', budget: 80 },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Consulenza fiori matrimonio — Conti', cliente: 'c5', data: at(0, '10:00'), durata: 60, operatore: 'Francesca', stato: 'Completato', tipoIncontro: 'Consulenza matrimonio' },
      { id: 'a2', titolo: 'Ritiro mazzo — Bianchi', cliente: 'c1', data: at(0, '16:30'), durata: 15, operatore: 'Luca', stato: 'Confermato', tipoIncontro: 'Ritiro ordine' },
      { id: 'a3', titolo: 'Sopralluogo sala — La Loggia', cliente: 'c4', data: at(0, '15:00'), durata: 45, operatore: 'Francesca', stato: 'Confermato', tipoIncontro: 'Sopralluogo allestimento' },
      { id: 'a4', titolo: 'Ritiro mazzo laurea — Fontana', cliente: 'c2', data: at(1, '10:00'), durata: 15, operatore: 'Luca', stato: 'Confermato', tipoIncontro: 'Ritiro ordine' },
      { id: 'a5', titolo: 'Prova bouquet — Conti', cliente: 'c5', data: at(5, '11:00'), durata: 45, operatore: 'Francesca', stato: 'In attesa', tipoIncontro: 'Consulenza matrimonio' },
      { id: 'a6', titolo: 'Sopralluogo villa — Conti', cliente: 'c5', data: at(8, '09:30'), durata: 90, operatore: 'Francesca', stato: 'Confermato', tipoIncontro: 'Sopralluogo allestimento' },
    ],
    documenti: [
      { id: 'd1', numero: 'RIC-2026-001', tipo: 'ricevuta', template: 'ricevuta', cliente: 'c3', data: day(-1), stato: 'Pagato', iva: 10, righe: [{ descrizione: 'Corona di cordoglio', quantita: 1, prezzo: 150 }] },
      { id: 'd2', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-allestimento', cliente: 'c5', data: day(-20), stato: 'Accettato', iva: 22, righe: [{ descrizione: 'Bouquet sposa', quantita: 1, prezzo: 180 }, { descrizione: 'Centrotavola', quantita: 10, prezzo: 45 }, { descrizione: 'Allestimento chiesa', quantita: 1, prezzo: 450 }] },
      { id: 'd3', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura', cliente: 'c4', data: day(-7), stato: 'Inviato', iva: 10, righe: [{ descrizione: 'Centrotavola settimanali', quantita: 6, prezzo: 45 }] },
    ],
  }),
});
