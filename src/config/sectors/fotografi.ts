import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 📸 Fotografi / Videomaker — shooting, consegne, gallery, preventivi.
 */
export default defineSector({
  id: 'fotografi',
  name: 'Fotografi / Videomaker',
  emoji: '📸',
  family: 'creativi-eventi',
  description: 'Fotografi e videomaker: shooting, post-produzione, consegne, gallery e preventivi.',
  accent: '#7c3aed',

  entities: [
    {
      key: 'shooting',
      label: 'Shooting',
      labelPlural: 'Shooting',
      icon: 'Camera',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'titolo', label: 'Servizio', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', showInList: true },
        { key: 'tipo', label: 'Tipo', type: 'select', options: ['Matrimonio', 'Evento', 'Ritratto', 'Corporate', 'Prodotto', 'Video promozionale'], showInList: true },
        { key: 'data', label: 'Data e ora', type: 'datetime', required: true, showInList: true },
        { key: 'luogo', label: 'Location', type: 'text', showInList: true },
        { key: 'compenso', label: 'Compenso', type: 'money', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Pianificato', 'Eseguito', 'In post-produzione', 'Consegnato', 'Annullato'], default: 'Pianificato', showInList: true },
        { key: 'note', label: 'Note', type: 'textarea' },
      ],
    },
    {
      key: 'consegne',
      label: 'Consegna',
      labelPlural: 'Consegne',
      icon: 'Send',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'scadenza',
      fields: [
        { key: 'titolo', label: 'Consegna', type: 'text', required: true, showInList: true },
        { key: 'shooting', label: 'Shooting', type: 'relation', relation: 'shooting', showInList: true },
        { key: 'scadenza', label: 'Data consegna', type: 'date', required: true, showInList: true },
        { key: 'formato', label: 'Formato', type: 'select', options: ['Gallery online', 'Album stampato', 'USB', 'Video file', 'Link di download'], showInList: true },
        { key: 'avanzamento', label: 'Avanzamento editing', type: 'number', unit: '%', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['In lavorazione', 'Pronta', 'Consegnata'], default: 'In lavorazione', showInList: true },
      ],
    },
    {
      key: 'gallery',
      label: 'Gallery',
      labelPlural: 'Gallery',
      icon: 'Image',
      titleField: 'nome',
      statusField: 'stato',
      dateField: 'scadenzaLink',
      fields: [
        { key: 'nome', label: 'Gallery', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', showInList: true },
        { key: 'scatti', label: 'N. scatti', type: 'number', showInList: true },
        { key: 'selezionati', label: 'Scatti scelti dal cliente', type: 'number' },
        { key: 'scadenzaLink', label: 'Scadenza link', type: 'date', showInList: true },
        { key: 'password', label: 'Accesso protetto', type: 'boolean', default: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['In preparazione', 'Online', 'Scaduta'], default: 'In preparazione', showInList: true },
      ],
    },
    {
      key: 'attrezzatura',
      label: 'Attrezzatura',
      labelPlural: 'Attrezzatura',
      icon: 'Video',
      titleField: 'nome',
      statusField: 'stato',
      dateField: 'prossimaManutenzione',
      fields: [
        { key: 'nome', label: 'Dotazione', type: 'text', required: true, showInList: true },
        { key: 'categoria', label: 'Categoria', type: 'select', options: ['Corpo macchina', 'Ottica', 'Luci', 'Audio', 'Drone', 'Accessori'], showInList: true },
        { key: 'valore', label: 'Valore', type: 'money', showInList: true },
        { key: 'prossimaManutenzione', label: 'Prossima manutenzione', type: 'date', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Disponibile', 'In uso', 'In riparazione'], default: 'Disponibile', showInList: true },
      ],
    },
  ],

  agendaSources: [
    { entity: 'shooting', dateField: 'data' },
    { entity: 'consegne', dateField: 'scadenza' },
    { entity: 'appuntamenti', dateField: 'data' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'shooting' },
    { id: 'consegne' },
    { id: 'gallery' },
    { id: 'attrezzatura' },
    { id: 'clienti' },
    { id: 'documenti', label: 'Preventivi & Fatture' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'shooting-settimana', title: 'Shooting questa settimana', type: 'kpi', entity: 'shooting', metric: 'count', filters: [{ field: 'data', op: 'thisWeek' }], icon: 'Camera' },
    { id: 'consegne-aperte', title: 'Consegne da completare', type: 'kpi', entity: 'consegne', metric: 'count', filters: [{ field: 'stato', op: 'neq', value: 'Consegnata' }], icon: 'Send' },
    { id: 'gallery-online', title: 'Gallery online', type: 'kpi', entity: 'gallery', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'Online' }], icon: 'Image' },
    { id: 'fatturato-shooting', title: 'Compensi servizi consegnati', type: 'kpi', entity: 'shooting', metric: 'sum', field: 'compenso', format: 'money', filters: [{ field: 'stato', op: 'eq', value: 'Consegnato' }], icon: 'Euro' },
    { id: 'prossimi-shooting', title: 'Prossimi shooting', type: 'list', entity: 'shooting', filters: [{ field: 'data', op: 'future' }], sortBy: 'data', limit: 6, span: 2 },
    { id: 'shooting-tipo', title: 'Servizi per tipo', type: 'pie', entity: 'shooting', groupBy: 'tipo', span: 2 },
    { id: 'shooting-stato', title: 'Shooting per stato', type: 'bar', entity: 'shooting', groupBy: 'stato', span: 2 },
    { id: 'editing', title: 'Avanzamento editing', type: 'progress', entity: 'consegne', field: 'avanzamento', limit: 6, span: 2 },
  ],

  documents: [
    { id: 'preventivo-servizio', name: 'Preventivo servizio fotografico', kind: 'preventivo', prefix: 'PRV', vatRate: 22, defaultLines: [{ descrizione: 'Servizio fotografico (4 ore) + post-produzione', quantita: 1, prezzo: 600 }] },
    { id: 'contratto-cessione', name: 'Contratto e liberatoria immagini', kind: 'contratto', prefix: 'CTR', vatRate: 22 },
    { id: 'fattura', name: 'Fattura', kind: 'fattura', prefix: 'FT', vatRate: 22 },
    { id: 'ricevuta', name: 'Ricevuta acconto', kind: 'ricevuta', prefix: 'RIC', vatRate: 22 },
  ],

  automations: [
    { id: 'consegne-vicine', name: 'Consegne in scadenza', description: 'Avvisa 5 giorni prima della data di consegna promessa.', enabled: true, trigger: { type: 'date.within', entity: 'consegne', field: 'scadenza', days: 5, filters: [{ field: 'stato', op: 'neq', value: 'Consegnata' }] }, action: { type: 'notify', message: 'Consegna in scadenza il {{field:scadenza}}: {{title}}', level: 'warning' } },
    { id: 'gallery-scadenza', name: 'Link gallery in scadenza', description: 'Avvisa 7 giorni prima della scadenza del link della gallery.', enabled: true, trigger: { type: 'date.within', entity: 'gallery', field: 'scadenzaLink', days: 7, filters: [{ field: 'stato', op: 'eq', value: 'Online' }] }, action: { type: 'notify', message: 'Gallery in scadenza: {{title}}', level: 'info' } },
    { id: 'preventivi-senza-risposta', name: 'Preventivi senza risposta', description: 'Segnala preventivi inviati da oltre 10 giorni senza risposta.', enabled: true, trigger: { type: 'record.stale', entity: 'documenti', dateField: 'data', days: 10, filters: [{ field: 'tipo', op: 'eq', value: 'preventivo' }, { field: 'stato', op: 'eq', value: 'Inviato' }] }, action: { type: 'notify', message: 'Preventivo senza risposta: {{title}}', level: 'info' } },
    { id: 'manutenzione-attrezzatura', name: 'Manutenzione attrezzatura', description: 'Avvisa 14 giorni prima della manutenzione programmata.', enabled: false, trigger: { type: 'date.within', entity: 'attrezzatura', field: 'prossimaManutenzione', days: 14 }, action: { type: 'notify', message: 'Manutenzione prevista per {{title}} il {{field:prossimaManutenzione}}', level: 'warning' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Giulia e Marco', tipo: 'Privato', email: 'giulia.marco@example.com', telefono: '333 5566778', citta: 'Firenze', note: 'Matrimonio in primavera' },
      { id: 'c2', nome: 'Ristorante Il Cortile', tipo: 'Azienda', email: 'info@ilcortile.example', telefono: '055 5551234', citta: 'Firenze', piva: '07890123456' },
      { id: 'c3', nome: 'Beatrice Galli', tipo: 'Privato', email: 'beatrice.galli@example.com', telefono: '347 8899001', citta: 'Prato' },
      { id: 'c4', nome: 'Tessile Toscana Srl', tipo: 'Azienda', email: 'marketing@tessiletoscana.example', telefono: '0574 555678', citta: 'Prato', piva: '08901234567' },
      { id: 'c5', nome: 'Famiglia Pellegrini', tipo: 'Privato', email: 'pellegrini.fam@example.com', telefono: '329 1122334', citta: 'Pistoia' },
    ],
    shooting: [
      { id: 's1', titolo: 'Matrimonio Giulia e Marco', cliente: 'c1', tipo: 'Matrimonio', data: at(14, '10:00'), luogo: 'Villa La Torre, Fiesole', compenso: 2400, stato: 'Pianificato' },
      { id: 's2', titolo: 'Catalogo primavera Tessile Toscana', cliente: 'c4', tipo: 'Prodotto', data: at(2, '09:00'), luogo: 'Studio, Prato', compenso: 1800, stato: 'Pianificato' },
      { id: 's3', titolo: 'Video promozionale Il Cortile', cliente: 'c2', tipo: 'Video promozionale', data: at(-6, '15:00'), luogo: 'Ristorante Il Cortile', compenso: 1500, stato: 'In post-produzione' },
      { id: 's4', titolo: 'Ritratti di famiglia', cliente: 'c5', tipo: 'Ritratto', data: at(-12, '16:30'), luogo: 'Parco delle Cascine', compenso: 350, stato: 'Consegnato' },
      { id: 's5', titolo: 'Compleanno 18 anni Beatrice', cliente: 'c3', tipo: 'Evento', data: at(-3, '20:00'), luogo: 'Sala Ricevimenti Borgo', compenso: 700, stato: 'Eseguito' },
      { id: 's6', titolo: 'Ritratti corporate team', cliente: 'c4', tipo: 'Corporate', data: at(-30, '11:00'), luogo: 'Sede Tessile Toscana', compenso: 900, stato: 'Consegnato' },
    ],
    consegne: [
      { id: 'n1', titolo: 'Video Il Cortile (versione 60s + 15s)', shooting: 's3', scadenza: day(5), formato: 'Video file', avanzamento: 60, stato: 'In lavorazione' },
      { id: 'n2', titolo: 'Foto compleanno Beatrice', shooting: 's5', scadenza: day(9), formato: 'Gallery online', avanzamento: 25, stato: 'In lavorazione' },
      { id: 'n3', titolo: 'Ritratti di famiglia - album', shooting: 's4', scadenza: day(-4), formato: 'Album stampato', avanzamento: 100, stato: 'Consegnata' },
      { id: 'n4', titolo: 'Ritratti corporate - file finali', shooting: 's6', scadenza: day(-20), formato: 'Link di download', avanzamento: 100, stato: 'Consegnata' },
      { id: 'n5', titolo: 'Catalogo primavera - scatti prodotto', shooting: 's2', scadenza: day(18), formato: 'USB', avanzamento: 0, stato: 'In lavorazione' },
    ],
    gallery: [
      { id: 'g1', nome: 'Ritratti Pellegrini', cliente: 'c5', scatti: 85, selezionati: 30, scadenzaLink: day(20), password: true, stato: 'Online' },
      { id: 'g2', nome: 'Team Tessile Toscana', cliente: 'c4', scatti: 40, selezionati: 40, scadenzaLink: day(5), password: true, stato: 'Online' },
      { id: 'g3', nome: 'Compleanno Beatrice', cliente: 'c3', scatti: 320, selezionati: 0, scadenzaLink: day(30), password: true, stato: 'In preparazione' },
      { id: 'g4', nome: 'Matrimonio Rossetti 2025', cliente: 'c1', scatti: 540, selezionati: 80, scadenzaLink: day(-15), password: false, stato: 'Scaduta' },
    ],
    attrezzatura: [
      { id: 't1', nome: 'Mirrorless full frame 45MP', categoria: 'Corpo macchina', valore: 3200, prossimaManutenzione: day(60), stato: 'Disponibile' },
      { id: 't2', nome: 'Obiettivo 24-70mm f/2.8', categoria: 'Ottica', valore: 2100, prossimaManutenzione: day(120), stato: 'In uso' },
      { id: 't3', nome: 'Kit flash da studio (3 teste)', categoria: 'Luci', valore: 1400, prossimaManutenzione: day(10), stato: 'Disponibile' },
      { id: 't4', nome: 'Drone con camera 4K', categoria: 'Drone', valore: 1100, prossimaManutenzione: day(-5), stato: 'In riparazione' },
      { id: 't5', nome: 'Radiomicrofoni lavalier', categoria: 'Audio', valore: 650, stato: 'Disponibile' },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Sopralluogo location matrimonio', cliente: 'c1', data: at(4, '15:00'), durata: 90, stato: 'Confermato' },
      { id: 'a2', titolo: 'Scelta scatti per album', cliente: 'c5', data: at(1, '18:00'), durata: 60, stato: 'Confermato' },
      { id: 'a3', titolo: 'Call brief nuovo progetto video', cliente: 'c2', data: at(-9, '11:30'), durata: 30, stato: 'Completato' },
    ],
    documenti: [
      { id: 'd1', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-servizio', cliente: 'c1', data: day(-40), stato: 'Accettato', iva: 22, righe: [{ descrizione: 'Reportage matrimonio (10 ore)', quantita: 1, prezzo: 1900 }, { descrizione: 'Album fotografico 30x30', quantita: 1, prezzo: 500 }] },
      { id: 'd2', numero: 'PRV-2026-002', tipo: 'preventivo', template: 'preventivo-servizio', cliente: 'c4', data: day(-14), stato: 'Inviato', iva: 22, righe: [{ descrizione: 'Shooting catalogo (60 prodotti)', quantita: 60, prezzo: 30 }] },
      { id: 'd3', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura', cliente: 'c4', data: day(-28), stato: 'Pagato', iva: 22, righe: [{ descrizione: 'Ritratti corporate team', quantita: 1, prezzo: 900 }] },
    ],
  }),
});
