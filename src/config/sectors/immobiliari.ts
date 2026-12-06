import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 🏗️ Immobiliari / Agenzie — immobili, visite, contratti, provvigioni.
 */
export default defineSector({
  id: 'immobiliari',
  name: 'Immobiliari',
  emoji: '🏗️',
  family: 'professioni',
  description: 'Agenzie immobiliari: portafoglio immobili, visite, contratti e provvigioni.',
  accent: '#b45309',

  entities: [
    {
      key: 'immobili',
      label: 'Immobile',
      labelPlural: 'Immobili',
      icon: 'Building2',
      titleField: 'titolo',
      statusField: 'stato',
      fields: [
        { key: 'titolo', label: 'Annuncio', type: 'text', required: true, showInList: true },
        { key: 'tipologia', label: 'Tipologia', type: 'select', options: ['Appartamento', 'Villa', 'Box / Garage', 'Negozio', 'Ufficio', 'Terreno'], showInList: true },
        { key: 'contratto', label: 'Operazione', type: 'select', options: ['Vendita', 'Affitto'], showInList: true },
        { key: 'indirizzo', label: 'Indirizzo', type: 'text', showInList: true },
        { key: 'mq', label: 'Superficie', type: 'number', unit: 'mq', showInList: true },
        { key: 'prezzo', label: 'Prezzo richiesto', type: 'money', required: true, showInList: true },
        { key: 'proprietario', label: 'Proprietario', type: 'relation', relation: 'clienti' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Disponibile', 'Trattativa', 'Venduto', 'Affittato', 'Sospeso'], default: 'Disponibile', showInList: true },
      ],
    },
    {
      key: 'visite',
      label: 'Visita',
      labelPlural: 'Visite',
      icon: 'Eye',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'titolo', label: 'Visita', type: 'text', required: true, showInList: true },
        { key: 'immobile', label: 'Immobile', type: 'relation', relation: 'immobili', showInList: true },
        { key: 'cliente', label: 'Visitatore', type: 'relation', relation: 'clienti', showInList: true },
        { key: 'data', label: 'Data e ora', type: 'datetime', required: true, showInList: true },
        { key: 'agente', label: 'Agente', type: 'text', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Programmata', 'Effettuata', 'Annullata'], default: 'Programmata', showInList: true },
        { key: 'esito', label: 'Esito / Feedback', type: 'textarea' },
      ],
    },
    {
      key: 'compravendite',
      label: 'Contratto',
      labelPlural: 'Contratti',
      icon: 'FileSignature',
      titleField: 'codice',
      statusField: 'stato',
      dateField: 'dataRogito',
      fields: [
        { key: 'codice', label: 'Pratica', type: 'text', required: true, showInList: true },
        { key: 'immobile', label: 'Immobile', type: 'relation', relation: 'immobili', showInList: true },
        { key: 'cliente', label: 'Acquirente / Conduttore', type: 'relation', relation: 'clienti', showInList: true },
        { key: 'tipo', label: 'Tipo', type: 'select', options: ['Proposta d\'acquisto', 'Compromesso', 'Rogito', 'Locazione 4+4', 'Locazione transitoria'], showInList: true },
        { key: 'dataRogito', label: 'Data firma', type: 'date', showInList: true },
        { key: 'valore', label: 'Valore', type: 'money', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['In trattativa', 'Firmato', 'Saltato'], default: 'In trattativa', showInList: true },
      ],
    },
    {
      key: 'provvigioni',
      label: 'Provvigione',
      labelPlural: 'Provvigioni',
      icon: 'Percent',
      titleField: 'descrizione',
      statusField: 'stato',
      dateField: 'scadenza',
      fields: [
        { key: 'descrizione', label: 'Descrizione', type: 'text', required: true, showInList: true },
        { key: 'contratto', label: 'Pratica', type: 'relation', relation: 'compravendite', showInList: true },
        { key: 'percentuale', label: 'Percentuale', type: 'number', unit: '%', showInList: true },
        { key: 'importo', label: 'Importo', type: 'money', required: true, showInList: true },
        { key: 'scadenza', label: 'Scadenza incasso', type: 'date', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Maturata', 'Fatturata', 'Incassata'], default: 'Maturata', showInList: true },
      ],
    },
  ],

  coreEntities: {
    clienti: {
      extraFields: [
        { key: 'ruolo', label: 'Ruolo', type: 'select', options: ['Acquirente', 'Venditore', 'Locatore', 'Conduttore'] },
        { key: 'budget', label: 'Budget', type: 'money' },
      ],
    },
  },

  agendaSources: [
    { entity: 'visite', dateField: 'data' },
    { entity: 'compravendite', dateField: 'dataRogito' },
    { entity: 'appuntamenti', dateField: 'data' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'immobili' },
    { id: 'visite' },
    { id: 'compravendite' },
    { id: 'provvigioni' },
    { id: 'clienti' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'immobili-disponibili', title: 'Immobili disponibili', type: 'kpi', entity: 'immobili', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'Disponibile' }], icon: 'House' },
    { id: 'visite-settimana', title: 'Visite questa settimana', type: 'kpi', entity: 'visite', metric: 'count', filters: [{ field: 'data', op: 'thisWeek' }], icon: 'Eye' },
    { id: 'trattative', title: 'Pratiche in trattativa', type: 'kpi', entity: 'compravendite', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'In trattativa' }], icon: 'FileSignature' },
    { id: 'provvigioni-maturate', title: 'Provvigioni da incassare', type: 'kpi', entity: 'provvigioni', metric: 'sum', field: 'importo', format: 'money', filters: [{ field: 'stato', op: 'neq', value: 'Incassata' }], icon: 'Euro' },
    { id: 'prossime-visite', title: 'Prossime visite', type: 'list', entity: 'visite', filters: [{ field: 'data', op: 'future' }], sortBy: 'data', limit: 6, span: 2 },
    { id: 'immobili-tipologia', title: 'Portafoglio per tipologia', type: 'pie', entity: 'immobili', groupBy: 'tipologia', span: 2 },
    { id: 'immobili-stato', title: 'Immobili per stato', type: 'bar', entity: 'immobili', groupBy: 'stato', span: 2 },
    { id: 'provvigioni-elenco', title: 'Provvigioni recenti', type: 'list', entity: 'provvigioni', sortBy: 'scadenza', limit: 6, span: 2 },
  ],

  documents: [
    { id: 'proposta-acquisto', name: 'Proposta d\'acquisto', kind: 'contratto', prefix: 'PRP', vatRate: 22 },
    { id: 'contratto-locazione', name: 'Contratto di locazione', kind: 'contratto', prefix: 'LOC', vatRate: 22 },
    { id: 'preventivo-mediazione', name: 'Incarico di mediazione', kind: 'preventivo', prefix: 'PRV', vatRate: 22, defaultLines: [{ descrizione: 'Provvigione di mediazione', quantita: 1, prezzo: 3000 }] },
    { id: 'fattura-provvigione', name: 'Fattura provvigione', kind: 'fattura', prefix: 'FT', vatRate: 22 },
  ],

  automations: [
    { id: 'firme-vicine', name: 'Firme in arrivo', description: 'Avvisa 7 giorni prima di una firma (compromesso, rogito, locazione).', enabled: true, trigger: { type: 'date.within', entity: 'compravendite', field: 'dataRogito', days: 7, filters: [{ field: 'stato', op: 'eq', value: 'In trattativa' }] }, action: { type: 'notify', message: 'Firma prevista il {{field:dataRogito}}: {{title}}', level: 'info' } },
    { id: 'visite-domani', name: 'Visite imminenti', description: 'Promemoria per le visite dei prossimi 2 giorni.', enabled: true, trigger: { type: 'date.within', entity: 'visite', field: 'data', days: 2, filters: [{ field: 'stato', op: 'eq', value: 'Programmata' }] }, action: { type: 'notify', message: 'Visita in programma: {{title}}', level: 'info' } },
    { id: 'provvigioni-scadenza', name: 'Provvigioni da incassare', description: 'Avvisa 10 giorni prima della scadenza di una provvigione fatturata.', enabled: true, trigger: { type: 'date.within', entity: 'provvigioni', field: 'scadenza', days: 10, filters: [{ field: 'stato', op: 'eq', value: 'Fatturata' }] }, action: { type: 'notify', message: 'Provvigione in scadenza: {{title}}', level: 'warning' } },
    { id: 'nuovo-immobile', name: 'Nuovo immobile', description: 'Notifica ad ogni nuovo immobile in portafoglio.', enabled: false, trigger: { type: 'record.created', entity: 'immobili' }, action: { type: 'notify', message: 'Nuovo immobile: {{title}}', level: 'success' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Giorgio Ferrante', tipo: 'Privato', email: 'giorgio.ferrante@example.com', telefono: '333 9081726', citta: 'Verona', ruolo: 'Venditore', budget: 0 },
      { id: 'c2', nome: 'Laura e Simone Rinaldi', tipo: 'Privato', email: 'rinaldi.famiglia@example.com', telefono: '347 5566778', citta: 'Verona', ruolo: 'Acquirente', budget: 280000 },
      { id: 'c3', nome: 'Studio Dentistico Melis', tipo: 'Azienda', email: 'info@studiomelis.example', telefono: '045 5551212', citta: 'Verona', piva: '06789012345', ruolo: 'Conduttore', budget: 1500 },
      { id: 'c4', nome: 'Marta Zanin', tipo: 'Privato', email: 'marta.zanin@example.com', telefono: '328 4433221', citta: 'Legnago', ruolo: 'Locatore' },
      { id: 'c5', nome: 'Alessio Perini', tipo: 'Privato', email: 'alessio.perini@example.com', telefono: '339 1928374', citta: 'Peschiera del Garda', ruolo: 'Acquirente', budget: 450000 },
    ],
    immobili: [
      { id: 'i1', titolo: 'Trilocale luminoso in zona Borgo Trento', tipologia: 'Appartamento', contratto: 'Vendita', indirizzo: 'Via Cesare Battisti 12, Verona', mq: 95, prezzo: 275000, proprietario: 'c1', stato: 'Trattativa' },
      { id: 'i2', titolo: 'Villa con giardino sul lago', tipologia: 'Villa', contratto: 'Vendita', indirizzo: 'Via dei Pini 4, Peschiera del Garda', mq: 220, prezzo: 620000, proprietario: 'c1', stato: 'Disponibile' },
      { id: 'i3', titolo: 'Ufficio open space centro', tipologia: 'Ufficio', contratto: 'Affitto', indirizzo: 'Corso Porta Nuova 30, Verona', mq: 110, prezzo: 1800, proprietario: 'c4', stato: 'Affittato' },
      { id: 'i4', titolo: 'Bilocale ristrutturato', tipologia: 'Appartamento', contratto: 'Affitto', indirizzo: 'Via Roma 8, Legnago', mq: 55, prezzo: 650, proprietario: 'c4', stato: 'Disponibile' },
      { id: 'i5', titolo: 'Box doppio con cantina', tipologia: 'Box / Garage', contratto: 'Vendita', indirizzo: 'Via Mameli 21, Verona', mq: 28, prezzo: 38000, stato: 'Disponibile' },
      { id: 'i6', titolo: 'Negozio fronte strada', tipologia: 'Negozio', contratto: 'Vendita', indirizzo: 'Via Mazzini 50, Verona', mq: 70, prezzo: 190000, stato: 'Venduto' },
    ],
    visite: [
      { id: 'v1', titolo: 'Visita trilocale Borgo Trento', immobile: 'i1', cliente: 'c2', data: at(1, '17:30'), agente: 'Elisa Moro', stato: 'Programmata' },
      { id: 'v2', titolo: 'Visita villa sul lago', immobile: 'i2', cliente: 'c5', data: at(2, '11:00'), agente: 'Elisa Moro', stato: 'Programmata' },
      { id: 'v3', titolo: 'Visita bilocale Legnago', immobile: 'i4', cliente: 'c3', data: at(4, '15:00'), agente: 'Paolo Neri', stato: 'Programmata' },
      { id: 'v4', titolo: 'Seconda visita trilocale', immobile: 'i1', cliente: 'c2', data: at(-3, '18:00'), agente: 'Elisa Moro', stato: 'Effettuata', esito: 'Molto interessati, chiedono planimetria.' },
      { id: 'v5', titolo: 'Visita box doppio', immobile: 'i5', cliente: 'c5', data: at(-6, '10:00'), agente: 'Paolo Neri', stato: 'Annullata' },
    ],
    compravendite: [
      { id: 'k1', codice: 'PR-26-011', immobile: 'i1', cliente: 'c2', tipo: 'Proposta d\'acquisto', dataRogito: day(8), valore: 268000, stato: 'In trattativa' },
      { id: 'k2', codice: 'PR-26-007', immobile: 'i3', cliente: 'c3', tipo: 'Locazione 4+4', dataRogito: day(-40), valore: 21600, stato: 'Firmato' },
      { id: 'k3', codice: 'PR-26-003', immobile: 'i6', cliente: 'c5', tipo: 'Rogito', dataRogito: day(-20), valore: 190000, stato: 'Firmato' },
      { id: 'k4', codice: 'PR-26-012', immobile: 'i2', cliente: 'c5', tipo: 'Compromesso', dataRogito: day(20), valore: 600000, stato: 'In trattativa' },
      { id: 'k5', codice: 'PR-26-009', immobile: 'i5', cliente: 'c2', tipo: 'Proposta d\'acquisto', dataRogito: day(-15), valore: 35000, stato: 'Saltato' },
    ],
    provvigioni: [
      { id: 'm1', descrizione: 'Provvigione vendita negozio via Mazzini', contratto: 'k3', percentuale: 3, importo: 5700, scadenza: day(10), stato: 'Fatturata' },
      { id: 'm2', descrizione: 'Provvigione locazione ufficio', contratto: 'k2', percentuale: 8, importo: 1728, scadenza: day(-30), stato: 'Incassata' },
      { id: 'm3', descrizione: 'Provvigione venditore trilocale', contratto: 'k1', percentuale: 2, importo: 5360, scadenza: day(30), stato: 'Maturata' },
      { id: 'm4', descrizione: 'Provvigione acquirente trilocale', contratto: 'k1', percentuale: 2, importo: 5360, scadenza: day(30), stato: 'Maturata' },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Incarico in esclusiva - villa sul lago', cliente: 'c1', data: at(3, '09:30'), durata: 60, stato: 'Confermato' },
      { id: 'a2', titolo: 'Servizio fotografico immobile', data: at(5, '14:00'), durata: 90, stato: 'In attesa' },
      { id: 'a3', titolo: 'Sopralluogo e valutazione', cliente: 'c4', data: at(-8, '16:00'), durata: 60, stato: 'Completato' },
    ],
    documenti: [
      { id: 'd1', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-mediazione', cliente: 'c1', data: day(-12), stato: 'Accettato', iva: 22, righe: [{ descrizione: 'Mediazione vendita villa sul lago (2%)', quantita: 1, prezzo: 12400 }] },
      { id: 'd2', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura-provvigione', cliente: 'c5', data: day(-18), stato: 'Inviato', iva: 22, righe: [{ descrizione: 'Provvigione acquisto negozio via Mazzini', quantita: 1, prezzo: 5700 }] },
      { id: 'd3', numero: 'LOC-2026-001', tipo: 'contratto', template: 'contratto-locazione', cliente: 'c3', data: day(-40), stato: 'Accettato', iva: 22, righe: [{ descrizione: 'Locazione ufficio - canone annuo', quantita: 12, prezzo: 1800 }] },
    ],
  }),
});
