import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 🚐 Noleggio auto e attrezzature — parco mezzi, contratti, manutenzioni e danni.
 */
export default defineSector({
  id: 'noleggio',
  name: 'Noleggio auto e attrezzature',
  emoji: '🚐',
  family: 'logistica-agricoltura',
  description: 'Noleggi di auto, furgoni e attrezzature: mezzi disponibili, contratti con ritiro e riconsegna, manutenzioni e danni.',
  accent: '#1e40af',

  entities: [
    {
      key: 'mezzi-noleggio',
      label: 'Mezzo',
      labelPlural: 'Parco mezzi',
      icon: 'Car',
      titleField: 'nome',
      statusField: 'stato',
      dateField: 'prossimaRevisione',
      fields: [
        { key: 'nome', label: 'Mezzo / attrezzatura', type: 'text', required: true, showInList: true },
        { key: 'categoria', label: 'Categoria', type: 'select', options: ['Auto', 'Furgone', 'Minibus', 'Attrezzatura edile', 'Attrezzatura giardino'], showInList: true },
        { key: 'targa', label: 'Targa / matricola', type: 'text', showInList: true },
        { key: 'tariffaGiornaliera', label: 'Tariffa giornaliera', type: 'money', required: true, showInList: true },
        { key: 'km', label: 'Chilometri / ore lavoro', type: 'number', unit: 'km/h' },
        { key: 'prossimaRevisione', label: 'Prossima revisione', type: 'date' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Disponibile', 'Noleggiato', 'In manutenzione'], default: 'Disponibile', showInList: true },
      ],
    },
    {
      key: 'contratti-noleggio',
      label: 'Contratto di noleggio',
      labelPlural: 'Contratti di noleggio',
      icon: 'FileSignature',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'dataRitiro',
      fields: [
        { key: 'titolo', label: 'Contratto', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'mezzo', label: 'Mezzo', type: 'relation', relation: 'mezzi-noleggio', required: true, showInList: true },
        { key: 'dataRitiro', label: 'Ritiro', type: 'datetime', required: true, showInList: true },
        { key: 'dataRiconsegna', label: 'Riconsegna', type: 'datetime', required: true, showInList: true },
        { key: 'giorni', label: 'Giorni', type: 'number', unit: 'gg' },
        { key: 'importo', label: 'Importo', type: 'money', required: true, showInList: true },
        { key: 'cauzione', label: 'Cauzione', type: 'money' },
        { key: 'kmInclusi', label: 'Km inclusi', type: 'number', unit: 'km' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Prenotato', 'In corso', 'Chiuso', 'Annullato'], default: 'Prenotato', showInList: true },
      ],
    },
    {
      key: 'manutenzioni-mezzi',
      label: 'Manutenzione',
      labelPlural: 'Manutenzioni',
      icon: 'Wrench',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'titolo', label: 'Intervento', type: 'text', required: true, showInList: true },
        { key: 'mezzo', label: 'Mezzo', type: 'relation', relation: 'mezzi-noleggio', required: true, showInList: true },
        { key: 'tipo', label: 'Tipo', type: 'select', options: ['Tagliando', 'Gomme', 'Revisione', 'Riparazione', 'Pulizia'], showInList: true },
        { key: 'data', label: 'Data', type: 'date', required: true, showInList: true },
        { key: 'officina', label: 'Officina', type: 'text' },
        { key: 'costo', label: 'Costo', type: 'money', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Programmata', 'Eseguita'], default: 'Programmata', showInList: true },
      ],
    },
    {
      key: 'danni-noleggio',
      label: 'Danno',
      labelPlural: 'Danni segnalati',
      icon: 'TriangleAlert',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'titolo', label: 'Danno', type: 'text', required: true, showInList: true },
        { key: 'contratto', label: 'Contratto', type: 'relation', relation: 'contratti-noleggio', showInList: true },
        { key: 'mezzo', label: 'Mezzo', type: 'relation', relation: 'mezzi-noleggio', required: true, showInList: true },
        { key: 'data', label: 'Data rilievo', type: 'date', required: true, showInList: true },
        { key: 'gravita', label: 'Gravità', type: 'select', options: ['Lieve', 'Media', 'Grave'], showInList: true },
        { key: 'costoStimato', label: 'Costo stimato', type: 'money', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Aperto', 'Addebitato', 'Chiuso'], default: 'Aperto', showInList: true },
        { key: 'note', label: 'Descrizione', type: 'textarea' },
      ],
    },
  ],

  coreEntities: {
    appuntamenti: {
      label: 'Consegna / ritiro',
      labelPlural: 'Consegne e ritiri',
      extraFields: [
        { key: 'mezzo', label: 'Mezzo', type: 'relation', relation: 'mezzi-noleggio', showInList: true },
      ],
    },
  },

  agendaSources: [
    { entity: 'contratti-noleggio', dateField: 'dataRitiro' },
    { entity: 'appuntamenti', dateField: 'data' },
    { entity: 'manutenzioni-mezzi', dateField: 'data' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'contratti-noleggio', label: 'Contratti' },
    { id: 'mezzi-noleggio', label: 'Parco mezzi' },
    { id: 'manutenzioni-mezzi' },
    { id: 'danni-noleggio' },
    { id: 'appuntamenti', label: 'Consegne e ritiri' },
    { id: 'clienti' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'mezzi-liberi', title: 'Mezzi disponibili', type: 'kpi', entity: 'mezzi-noleggio', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'Disponibile' }], icon: 'Car' },
    { id: 'noleggi-corso', title: 'Noleggi in corso', type: 'kpi', entity: 'contratti-noleggio', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'In corso' }], icon: 'KeyRound' },
    { id: 'ritiri-oggi', title: 'Ritiri di oggi', type: 'kpi', entity: 'contratti-noleggio', metric: 'count', filters: [{ field: 'dataRitiro', op: 'today' }], icon: 'CalendarCheck' },
    { id: 'valore-corso', title: 'Valore noleggi in corso', type: 'kpi', entity: 'contratti-noleggio', metric: 'sum', field: 'importo', format: 'money', filters: [{ field: 'stato', op: 'eq', value: 'In corso' }], icon: 'Euro' },
    { id: 'prossimi-ritiri', title: 'Prossimi ritiri', type: 'list', entity: 'contratti-noleggio', filters: [{ field: 'dataRitiro', op: 'future' }], sortBy: 'dataRitiro', limit: 6, span: 2 },
    { id: 'mezzi-categoria', title: 'Parco mezzi per categoria', type: 'pie', entity: 'mezzi-noleggio', groupBy: 'categoria', span: 2 },
    { id: 'contratti-stato', title: 'Contratti per stato', type: 'bar', entity: 'contratti-noleggio', groupBy: 'stato', span: 2 },
    { id: 'manutenzioni-prog', title: 'Manutenzioni programmate', type: 'list', entity: 'manutenzioni-mezzi', filters: [{ field: 'stato', op: 'eq', value: 'Programmata' }], sortBy: 'data', limit: 6, span: 2 },
  ],

  documents: [
    { id: 'contratto-noleggio', name: 'Contratto di noleggio', kind: 'contratto', prefix: 'CN', vatRate: 22, defaultNotes: 'Il mezzo va riconsegnato con il pieno e nelle stesse condizioni del ritiro.', defaultLines: [{ descrizione: 'Noleggio giornaliero', quantita: 1, prezzo: 60 }] },
    { id: 'preventivo', name: 'Preventivo noleggio', kind: 'preventivo', prefix: 'PRV', vatRate: 22, defaultLines: [{ descrizione: 'Noleggio furgone (giorni)', quantita: 3, prezzo: 85 }, { descrizione: 'Assicurazione kasko', quantita: 3, prezzo: 15 }] },
    { id: 'fattura', name: 'Fattura', kind: 'fattura', prefix: 'FT', vatRate: 22 },
  ],

  automations: [
    { id: 'riconsegna-domani', name: 'Riconsegna in arrivo', description: 'Avvisa il giorno prima della riconsegna di un mezzo noleggiato.', enabled: true, trigger: { type: 'date.within', entity: 'contratti-noleggio', field: 'dataRiconsegna', days: 1, filters: [{ field: 'stato', op: 'eq', value: 'In corso' }] }, action: { type: 'notify', message: 'Riconsegna prevista: {{title}}', level: 'info' } },
    { id: 'revisione-mezzi', name: 'Revisione in scadenza', description: 'Avvisa 30 giorni prima della revisione di un mezzo.', enabled: true, trigger: { type: 'date.within', entity: 'mezzi-noleggio', field: 'prossimaRevisione', days: 30 }, action: { type: 'notify', message: 'Revisione in scadenza: {{title}}', level: 'warning' } },
    { id: 'nuovo-danno', name: 'Nuovo danno segnalato', description: 'Notifica ogni nuovo danno registrato su un mezzo.', enabled: false, trigger: { type: 'record.created', entity: 'danni-noleggio' }, action: { type: 'notify', message: 'Nuovo danno: {{title}}', level: 'warning' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Alessandro Conti', tipo: 'Privato', email: 'alessandro.conti@example.com', telefono: '333 1234987', citta: 'Verona' },
      { id: 'c2', nome: 'Edilverde Costruzioni srl', tipo: 'Azienda', email: 'cantieri@edilverde.example', telefono: '045 8123456', citta: 'Villafranca di Verona', piva: '04567890123' },
      { id: 'c3', nome: 'Martina Zanetti', tipo: 'Privato', email: 'martina.zanetti@example.com', telefono: '347 5566112', citta: 'Bussolengo' },
      { id: 'c4', nome: 'Giardini Bertoldi', tipo: 'Azienda', email: 'info@giardinibertoldi.example', telefono: '045 7654321', citta: 'Verona', piva: '02345678901' },
      { id: 'c5', nome: 'Paolo Marchetti', tipo: 'Privato', telefono: '328 9988776', citta: 'San Giovanni Lupatoto' },
    ],
    'mezzi-noleggio': [
      { id: 'v1', nome: 'Fiat Panda 1.0 Hybrid', categoria: 'Auto', targa: 'GH 123 KL', tariffaGiornaliera: 39, km: 28500, prossimaRevisione: day(25), stato: 'Noleggiato' },
      { id: 'v2', nome: 'Volkswagen Golf', categoria: 'Auto', targa: 'GK 456 MN', tariffaGiornaliera: 55, km: 41200, prossimaRevisione: day(140), stato: 'Disponibile' },
      { id: 'v3', nome: 'Furgone Ducato 12 m³', categoria: 'Furgone', targa: 'FX 789 PQ', tariffaGiornaliera: 85, km: 96300, prossimaRevisione: day(60), stato: 'Noleggiato' },
      { id: 'v4', nome: 'Minibus 9 posti', categoria: 'Minibus', targa: 'GB 321 RS', tariffaGiornaliera: 120, km: 72100, prossimaRevisione: day(200), stato: 'Disponibile' },
      { id: 'v5', nome: 'Miniescavatore 1,5 t', categoria: 'Attrezzatura edile', targa: 'MAT-0457', tariffaGiornaliera: 140, km: 1850, stato: 'Noleggiato' },
      { id: 'v6', nome: 'Martello demolitore elettrico', categoria: 'Attrezzatura edile', targa: 'MAT-0212', tariffaGiornaliera: 35, stato: 'Disponibile' },
      { id: 'v7', nome: 'Tosaerba semovente', categoria: 'Attrezzatura giardino', targa: 'MAT-0618', tariffaGiornaliera: 45, km: 320, stato: 'In manutenzione' },
    ],
    'contratti-noleggio': [
      { id: 'n1', titolo: 'Panda — Conti', cliente: 'c1', mezzo: 'v1', dataRitiro: at(-2, '09:00'), dataRiconsegna: at(1, '18:00'), giorni: 4, importo: 156, cauzione: 300, kmInclusi: 800, stato: 'In corso' },
      { id: 'n2', titolo: 'Miniescavatore — Edilverde', cliente: 'c2', mezzo: 'v5', dataRitiro: at(-5, '07:30'), dataRiconsegna: at(5, '17:00'), giorni: 10, importo: 1260, cauzione: 1000, stato: 'In corso' },
      { id: 'n3', titolo: 'Furgone trasloco — Zanetti', cliente: 'c3', mezzo: 'v3', dataRitiro: at(0, '08:30'), dataRiconsegna: at(1, '19:00'), giorni: 2, importo: 170, cauzione: 500, kmInclusi: 300, stato: 'In corso' },
      { id: 'n4', titolo: 'Golf weekend — Marchetti', cliente: 'c5', mezzo: 'v2', dataRitiro: at(0, '17:00'), dataRiconsegna: at(2, '20:00'), giorni: 3, importo: 165, cauzione: 300, kmInclusi: 600, stato: 'Prenotato' },
      { id: 'n5', titolo: 'Minibus gita — Edilverde', cliente: 'c2', mezzo: 'v4', dataRitiro: at(4, '07:00'), dataRiconsegna: at(4, '21:00'), giorni: 1, importo: 120, cauzione: 500, stato: 'Prenotato' },
      { id: 'n6', titolo: 'Demolitore — Giardini Bertoldi', cliente: 'c4', mezzo: 'v6', dataRitiro: at(-12, '08:00'), dataRiconsegna: at(-10, '18:00'), giorni: 3, importo: 105, cauzione: 150, stato: 'Chiuso' },
      { id: 'n7', titolo: 'Tosaerba — Giardini Bertoldi', cliente: 'c4', mezzo: 'v7', dataRitiro: at(-20, '08:00'), dataRiconsegna: at(-15, '18:00'), giorni: 6, importo: 270, cauzione: 200, stato: 'Chiuso' },
    ],
    'manutenzioni-mezzi': [
      { id: 'mt1', titolo: 'Tagliando 100.000 km', mezzo: 'v3', tipo: 'Tagliando', data: day(4), officina: 'Officina Rossato', costo: 380, stato: 'Programmata' },
      { id: 'mt2', titolo: 'Sostituzione lama e cinghia', mezzo: 'v7', tipo: 'Riparazione', data: day(1), officina: 'Interna', costo: 95, stato: 'Programmata' },
      { id: 'mt3', titolo: 'Revisione ministeriale', mezzo: 'v1', tipo: 'Revisione', data: day(25), officina: 'Centro revisioni Verona Sud', costo: 79, stato: 'Programmata' },
      { id: 'mt4', titolo: 'Cambio gomme invernali', mezzo: 'v2', tipo: 'Gomme', data: day(-14), officina: 'Gommista Fasoli', costo: 60, stato: 'Eseguita' },
      { id: 'mt5', titolo: 'Pulizia interni e sanificazione', mezzo: 'v4', tipo: 'Pulizia', data: day(-3), officina: 'Interna', costo: 40, stato: 'Eseguita' },
    ],
    'danni-noleggio': [
      { id: 'dn1', titolo: 'Graffio paraurti posteriore', contratto: 'n7', mezzo: 'v7', data: day(-15), gravita: 'Lieve', costoStimato: 80, stato: 'Addebitato' },
      { id: 'dn2', titolo: 'Specchietto rotto', contratto: 'n6', mezzo: 'v6', data: day(-10), gravita: 'Media', costoStimato: 150, stato: 'Aperto', note: 'Da verificare con il cliente.' },
      { id: 'dn3', titolo: 'Ammaccatura portellone laterale', mezzo: 'v3', data: day(-30), gravita: 'Media', costoStimato: 320, stato: 'Chiuso' },
      { id: 'dn4', titolo: 'Cerchione rigato', mezzo: 'v2', data: day(-45), gravita: 'Lieve', costoStimato: 60, stato: 'Chiuso' },
      { id: 'dn5', titolo: 'Tubo idraulico braccio usurato', contratto: 'n2', mezzo: 'v5', data: day(-1), gravita: 'Grave', costoStimato: 450, stato: 'Aperto' },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Consegna furgone — Zanetti', cliente: 'c3', mezzo: 'v3', data: at(0, '08:30'), durata: 20, operatore: 'Stefano', stato: 'Completato' },
      { id: 'a2', titolo: 'Sopralluogo cantiere — Edilverde', cliente: 'c2', mezzo: 'v5', data: at(0, '11:00'), durata: 45, operatore: 'Stefano', stato: 'Confermato' },
      { id: 'a3', titolo: 'Consegna Golf — Marchetti', cliente: 'c5', mezzo: 'v2', data: at(0, '17:00'), durata: 20, operatore: 'Elisa', stato: 'Confermato' },
      { id: 'a4', titolo: 'Ritiro Panda — Conti', cliente: 'c1', mezzo: 'v1', data: at(1, '18:00'), durata: 20, operatore: 'Elisa', stato: 'Confermato' },
      { id: 'a5', titolo: 'Ritiro furgone — Zanetti', cliente: 'c3', mezzo: 'v3', data: at(1, '19:00'), durata: 20, operatore: 'Stefano', stato: 'Confermato' },
      { id: 'a6', titolo: 'Consegna minibus — Edilverde', cliente: 'c2', mezzo: 'v4', data: at(4, '07:00'), durata: 30, operatore: 'Stefano', stato: 'In attesa' },
    ],
    documenti: [
      { id: 'd1', numero: 'CN-2026-001', tipo: 'contratto', template: 'contratto-noleggio', cliente: 'c3', data: day(0), stato: 'Accettato', iva: 22, righe: [{ descrizione: 'Noleggio furgone Ducato 12 m³', quantita: 2, prezzo: 85 }] },
      { id: 'd2', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo', cliente: 'c2', data: day(-3), stato: 'Inviato', iva: 22, righe: [{ descrizione: 'Noleggio minibus 9 posti', quantita: 1, prezzo: 120 }] },
      { id: 'd3', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura', cliente: 'c4', data: day(-10), stato: 'Pagato', iva: 22, righe: [{ descrizione: 'Noleggio martello demolitore', quantita: 3, prezzo: 35 }, { descrizione: 'Addebito danno specchietto', quantita: 1, prezzo: 150 }] },
    ],
  }),
});
