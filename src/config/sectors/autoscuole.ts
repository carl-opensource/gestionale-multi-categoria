import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 🚗 Autoscuole — allievi, pratiche patente, guide, esami e veicoli della scuola.
 */
export default defineSector({
  id: 'autoscuole',
  name: 'Autoscuole',
  emoji: '🚗',
  family: 'professioni',
  description: 'Per le autoscuole: allievi e pratiche patente, calendario delle guide, esami e scadenze dei veicoli della scuola.',
  accent: '#b45309',

  entities: [
    {
      key: 'pratiche-patente',
      label: 'Pratica patente',
      labelPlural: 'Pratiche patente',
      icon: 'FileSignature',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'dataIscrizione',
      fields: [
        { key: 'titolo', label: 'Pratica', type: 'text', required: true, showInList: true },
        { key: 'allievo', label: 'Allievo', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'categoria', label: 'Categoria', type: 'select', options: ['AM', 'A1', 'A2', 'A', 'B', 'BE', 'C', 'CE', 'CQC'], default: 'B', showInList: true },
        { key: 'stato', label: 'Fase', type: 'select', options: ['Teoria', 'Foglio rosa', 'Guide', 'Esame pratico', 'Patentato', 'Ritirato'], default: 'Teoria', showInList: true },
        { key: 'dataIscrizione', label: 'Data iscrizione', type: 'date', required: true, showInList: true },
        { key: 'scadenzaFoglioRosa', label: 'Scadenza foglio rosa', type: 'date' },
        { key: 'importo', label: 'Prezzo pacchetto', type: 'money', showInList: true },
        { key: 'note', label: 'Note', type: 'textarea' },
      ],
    },
    {
      key: 'guide-pratiche',
      label: 'Guida',
      labelPlural: 'Guide',
      icon: 'Car',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'titolo', label: 'Guida', type: 'text', required: true, showInList: true },
        { key: 'allievo', label: 'Allievo', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'data', label: 'Data e ora', type: 'datetime', required: true, showInList: true },
        { key: 'durata', label: 'Durata', type: 'number', unit: 'min', default: 60 },
        { key: 'istruttore', label: 'Istruttore', type: 'text', showInList: true },
        { key: 'veicolo', label: 'Veicolo', type: 'relation', relation: 'veicoli-scuola' },
        { key: 'percorso', label: 'Tipo di guida', type: 'select', options: ['Urbana', 'Extraurbana', 'Autostrada', 'Notturna', 'Manovre'], default: 'Urbana', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Prenotata', 'Svolta', 'Annullata'], default: 'Prenotata', showInList: true },
      ],
    },
    {
      key: 'esami-patente',
      label: 'Esame',
      labelPlural: 'Esami',
      icon: 'Award',
      titleField: 'titolo',
      statusField: 'esito',
      dateField: 'data',
      fields: [
        { key: 'titolo', label: 'Esame', type: 'text', required: true, showInList: true },
        { key: 'allievo', label: 'Allievo', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'tipo', label: 'Tipo', type: 'select', options: ['Teoria', 'Pratica'], showInList: true },
        { key: 'data', label: 'Data e ora', type: 'datetime', required: true, showInList: true },
        { key: 'sede', label: 'Sede', type: 'text', placeholder: 'Es. Motorizzazione Civile di Verona' },
        { key: 'esito', label: 'Esito', type: 'select', options: ['Da sostenere', 'Promosso', 'Respinto'], default: 'Da sostenere', showInList: true },
      ],
    },
    {
      key: 'veicoli-scuola',
      label: 'Veicolo',
      labelPlural: 'Veicoli scuola',
      icon: 'Gauge',
      titleField: 'modello',
      statusField: 'stato',
      dateField: 'scadenzaRevisione',
      fields: [
        { key: 'modello', label: 'Modello', type: 'text', required: true, showInList: true },
        { key: 'targa', label: 'Targa', type: 'text', showInList: true },
        { key: 'categoria', label: 'Categoria', type: 'select', options: ['Auto', 'Moto', 'Ciclomotore', 'Camion'], showInList: true },
        { key: 'cambio', label: 'Cambio', type: 'select', options: ['Manuale', 'Automatico'], default: 'Manuale' },
        { key: 'km', label: 'Chilometri', type: 'number', unit: 'km', showInList: true },
        { key: 'scadenzaRevisione', label: 'Scadenza revisione', type: 'date', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Disponibile', 'In manutenzione', 'Fuori servizio'], default: 'Disponibile', showInList: true },
      ],
    },
  ],

  coreEntities: {
    clienti: {
      label: 'Allievo',
      labelPlural: 'Allievi',
      extraFields: [
        { key: 'dataNascita', label: 'Data di nascita', type: 'date' },
        { key: 'certificatoMedico', label: 'Certificato medico consegnato', type: 'boolean', default: false },
      ],
    },
    appuntamenti: {
      extraFields: [
        { key: 'tipoAppuntamento', label: 'Tipo', type: 'select', options: ['Lezione di teoria', 'Visita medica', 'Pratica in agenzia', 'Colloquio'], default: 'Lezione di teoria', showInList: true },
      ],
    },
  },

  agendaSources: [
    { entity: 'guide-pratiche', dateField: 'data' },
    { entity: 'esami-patente', dateField: 'data' },
    { entity: 'appuntamenti', dateField: 'data' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'guide-pratiche', label: 'Calendario guide' },
    { id: 'pratiche-patente' },
    { id: 'esami-patente' },
    { id: 'veicoli-scuola' },
    { id: 'clienti', label: 'Allievi' },
    { id: 'appuntamenti', label: 'Lezioni e visite' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'guide-oggi', title: 'Guide di oggi', type: 'kpi', entity: 'guide-pratiche', metric: 'count', filters: [{ field: 'data', op: 'today' }], icon: 'Car' },
    { id: 'allievi-in-corso', title: 'Pratiche in corso', type: 'kpi', entity: 'pratiche-patente', metric: 'count', filters: [{ field: 'stato', op: 'neq', value: 'Patentato' }, { field: 'stato', op: 'neq', value: 'Ritirato' }], icon: 'GraduationCap' },
    { id: 'esami-in-programma', title: 'Esami in programma', type: 'kpi', entity: 'esami-patente', metric: 'count', filters: [{ field: 'data', op: 'future' }], icon: 'Award' },
    { id: 'iscrizioni-mese', title: 'Iscrizioni del mese', type: 'kpi', entity: 'pratiche-patente', metric: 'sum', field: 'importo', format: 'money', filters: [{ field: 'dataIscrizione', op: 'thisMonth' }], icon: 'Euro' },
    { id: 'prossime-guide', title: 'Prossime guide', type: 'list', entity: 'guide-pratiche', filters: [{ field: 'data', op: 'future' }], sortBy: 'data', limit: 6, span: 2 },
    { id: 'pratiche-categoria', title: 'Pratiche per categoria', type: 'pie', entity: 'pratiche-patente', groupBy: 'categoria', span: 2 },
    { id: 'pratiche-fase', title: 'Allievi per fase', type: 'bar', entity: 'pratiche-patente', groupBy: 'stato', span: 2 },
    { id: 'revisioni-veicoli', title: 'Scadenze revisione veicoli', type: 'list', entity: 'veicoli-scuola', sortBy: 'scadenzaRevisione', limit: 6, span: 2 },
  ],

  documents: [
    { id: 'contratto-iscrizione', name: 'Contratto di iscrizione', kind: 'contratto', prefix: 'ISC', vatRate: 22, defaultNotes: 'Il pacchetto comprende lezioni di teoria, materiale didattico e disbrigo pratiche.', defaultLines: [{ descrizione: 'Iscrizione e pratica patente B', quantita: 1, prezzo: 350 }, { descrizione: 'Lezioni di teoria', quantita: 1, prezzo: 200 }] },
    { id: 'ricevuta-guide', name: 'Ricevuta guide', kind: 'ricevuta', prefix: 'RIC', vatRate: 22, defaultLines: [{ descrizione: 'Guida pratica 60 minuti', quantita: 1, prezzo: 45 }] },
    { id: 'fattura', name: 'Fattura', kind: 'fattura', prefix: 'FT', vatRate: 22 },
  ],

  automations: [
    { id: 'scadenza-foglio-rosa', name: 'Foglio rosa in scadenza', description: 'Avvisa quando un foglio rosa scade entro 30 giorni.', enabled: true, trigger: { type: 'date.within', entity: 'pratiche-patente', field: 'scadenzaFoglioRosa', days: 30, filters: [{ field: 'stato', op: 'neq', value: 'Patentato' }] }, action: { type: 'notify', message: 'Foglio rosa in scadenza: {{title}}', level: 'warning' } },
    { id: 'revisione-veicolo', name: 'Revisione veicolo', description: 'Promemoria per i veicoli con revisione entro 30 giorni.', enabled: true, trigger: { type: 'date.within', entity: 'veicoli-scuola', field: 'scadenzaRevisione', days: 30 }, action: { type: 'notify', message: 'Prenotare la revisione: {{title}}', level: 'warning' } },
    { id: 'esame-superato', name: 'Esame superato', description: 'Notifica quando un allievo supera un esame.', enabled: false, trigger: { type: 'field.equals', entity: 'esami-patente', field: 'esito', value: 'Promosso' }, action: { type: 'notify', message: 'Esame superato: {{title}}', level: 'success' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Giulia Marchetti', tipo: 'Privato', email: 'giulia.marchetti@example.com', telefono: '345 6612233', citta: 'Verona', dataNascita: '2007-03-14', certificatoMedico: true },
      { id: 'c2', nome: 'Matteo Zanella', tipo: 'Privato', email: 'matteo.zanella@example.com', telefono: '348 9921456', citta: 'Verona', dataNascita: '2006-11-02', certificatoMedico: true },
      { id: 'c3', nome: 'Sofia Pellegrini', tipo: 'Privato', email: 'sofia.pellegrini@example.com', telefono: '333 7845120', citta: 'Villafranca di Verona', dataNascita: '2008-06-21', certificatoMedico: false },
      { id: 'c4', nome: 'Ahmed Benali', tipo: 'Privato', email: 'ahmed.benali@example.com', telefono: '320 4567781', citta: 'San Giovanni Lupatoto', dataNascita: '1994-01-30', certificatoMedico: true },
      { id: 'c5', nome: 'Edilnord Costruzioni Srl', tipo: 'Azienda', email: 'personale@edilnord.example.com', telefono: '045 8203344', citta: 'Verona', piva: '04567891234' },
    ],
    'pratiche-patente': [
      { id: 'p1', titolo: 'Patente B — Marchetti', allievo: 'c1', categoria: 'B', stato: 'Guide', dataIscrizione: day(-75), scadenzaFoglioRosa: day(290), importo: 950 },
      { id: 'p2', titolo: 'Patente B — Zanella', allievo: 'c2', categoria: 'B', stato: 'Esame pratico', dataIscrizione: day(-320), scadenzaFoglioRosa: day(20), importo: 980 },
      { id: 'p3', titolo: 'Patentino AM — Pellegrini', allievo: 'c3', categoria: 'AM', stato: 'Teoria', dataIscrizione: day(0), importo: 390 },
      { id: 'p4', titolo: 'Patente C + CQC — Benali', allievo: 'c4', categoria: 'CQC', stato: 'Foglio rosa', dataIscrizione: day(-40), scadenzaFoglioRosa: day(325), importo: 2600, note: 'Pratica pagata dall\'azienda Edilnord.' },
      { id: 'p5', titolo: 'Patente A2 — Zanella', allievo: 'c2', categoria: 'A2', stato: 'Teoria', dataIscrizione: day(0), importo: 650 },
      { id: 'p6', titolo: 'Patente B — Marchetti (vecchia pratica)', allievo: 'c1', categoria: 'B', stato: 'Ritirato', dataIscrizione: day(-500), importo: 900 },
    ],
    'veicoli-scuola': [
      { id: 'v1', modello: 'Fiat Panda 1.0 Hybrid', targa: 'GH 412 KL', categoria: 'Auto', cambio: 'Manuale', km: 48200, scadenzaRevisione: day(22), stato: 'Disponibile' },
      { id: 'v2', modello: 'Volkswagen Polo', targa: 'GB 908 TR', categoria: 'Auto', cambio: 'Manuale', km: 96500, scadenzaRevisione: day(160), stato: 'Disponibile' },
      { id: 'v3', modello: 'Toyota Yaris automatica', targa: 'GK 337 MN', categoria: 'Auto', cambio: 'Automatico', km: 21400, scadenzaRevisione: day(400), stato: 'In manutenzione' },
      { id: 'v4', modello: 'Yamaha MT-07 A2', targa: 'EZ 45812', categoria: 'Moto', cambio: 'Manuale', km: 15800, scadenzaRevisione: day(75), stato: 'Disponibile' },
      { id: 'v5', modello: 'Iveco Eurocargo', targa: 'FT 221 BC', categoria: 'Camion', cambio: 'Manuale', km: 182000, scadenzaRevisione: day(12), stato: 'Disponibile' },
    ],
    'guide-pratiche': [
      { id: 'g1', titolo: 'Guida urbana — Marchetti', allievo: 'c1', data: at(0, '08:30'), durata: 60, istruttore: 'Franco Rossato', veicolo: 'v1', percorso: 'Urbana', stato: 'Svolta' },
      { id: 'g2', titolo: 'Simulazione esame — Zanella', allievo: 'c2', data: at(0, '10:00'), durata: 60, istruttore: 'Franco Rossato', veicolo: 'v2', percorso: 'Extraurbana', stato: 'Prenotata' },
      { id: 'g3', titolo: 'Guida camion — Benali', allievo: 'c4', data: at(0, '14:00'), durata: 90, istruttore: 'Sergio Tosi', veicolo: 'v5', percorso: 'Extraurbana', stato: 'Prenotata' },
      { id: 'g4', titolo: 'Manovre e parcheggio — Marchetti', allievo: 'c1', data: at(0, '17:30'), durata: 60, istruttore: 'Laura Bonetti', veicolo: 'v1', percorso: 'Manovre', stato: 'Prenotata' },
      { id: 'g5', titolo: 'Guida in autostrada — Zanella', allievo: 'c2', data: at(1, '09:00'), durata: 60, istruttore: 'Laura Bonetti', veicolo: 'v2', percorso: 'Autostrada', stato: 'Prenotata' },
      { id: 'g6', titolo: 'Guida notturna — Marchetti', allievo: 'c1', data: at(2, '19:00'), durata: 60, istruttore: 'Franco Rossato', veicolo: 'v1', percorso: 'Notturna', stato: 'Prenotata' },
      { id: 'g7', titolo: 'Guida urbana — Zanella', allievo: 'c2', data: at(-2, '11:00'), durata: 60, istruttore: 'Franco Rossato', veicolo: 'v2', percorso: 'Urbana', stato: 'Svolta' },
    ],
    'esami-patente': [
      { id: 'e1', titolo: 'Esame pratico B — Zanella', allievo: 'c2', tipo: 'Pratica', data: at(9, '08:00'), sede: 'Motorizzazione Civile di Verona', esito: 'Da sostenere' },
      { id: 'e2', titolo: 'Esame teoria C — Benali', allievo: 'c4', tipo: 'Teoria', data: at(-30, '09:30'), sede: 'Motorizzazione Civile di Verona', esito: 'Promosso' },
      { id: 'e3', titolo: 'Esame teoria B — Marchetti', allievo: 'c1', tipo: 'Teoria', data: at(-60, '10:00'), sede: 'Motorizzazione Civile di Verona', esito: 'Promosso' },
      { id: 'e4', titolo: 'Esame pratico B — Zanella (1° tentativo)', allievo: 'c2', tipo: 'Pratica', data: at(-25, '08:30'), sede: 'Motorizzazione Civile di Verona', esito: 'Respinto' },
      { id: 'e5', titolo: 'Esame teoria CQC — Benali', allievo: 'c4', tipo: 'Teoria', data: at(21, '11:00'), sede: 'Motorizzazione Civile di Verona', esito: 'Da sostenere' },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Lezione teoria: segnaletica', tipoAppuntamento: 'Lezione di teoria', data: at(0, '18:00'), durata: 90, operatore: 'Laura Bonetti', stato: 'Confermato' },
      { id: 'a2', titolo: 'Visita medica — Pellegrini', cliente: 'c3', tipoAppuntamento: 'Visita medica', data: at(0, '12:00'), durata: 20, operatore: 'Dott. Valerio Conti', stato: 'Confermato' },
      { id: 'a3', titolo: 'Firma documenti pratica — Zanella', cliente: 'c2', tipoAppuntamento: 'Pratica in agenzia', data: at(0, '16:00'), durata: 30, operatore: 'Segreteria', stato: 'In attesa' },
      { id: 'a4', titolo: 'Lezione teoria: precedenze', tipoAppuntamento: 'Lezione di teoria', data: at(1, '18:00'), durata: 90, operatore: 'Laura Bonetti', stato: 'Confermato' },
      { id: 'a5', titolo: 'Colloquio corso CQC per dipendenti', cliente: 'c5', tipoAppuntamento: 'Colloquio', data: at(3, '10:30'), durata: 45, operatore: 'Sergio Tosi', stato: 'Confermato' },
      { id: 'a6', titolo: 'Lezione teoria: primo soccorso', tipoAppuntamento: 'Lezione di teoria', data: at(-1, '18:00'), durata: 90, operatore: 'Laura Bonetti', stato: 'Completato' },
    ],
    documenti: [
      { id: 'd1', numero: 'ISC-2026-001', tipo: 'contratto', template: 'contratto-iscrizione', cliente: 'c3', data: day(0), stato: 'Accettato', iva: 22, righe: [{ descrizione: 'Iscrizione e pratica patentino AM', quantita: 1, prezzo: 190 }, { descrizione: 'Corso di teoria AM', quantita: 1, prezzo: 120 }] },
      { id: 'd2', numero: 'RIC-2026-001', tipo: 'ricevuta', template: 'ricevuta-guide', cliente: 'c1', data: day(-2), stato: 'Pagato', iva: 22, righe: [{ descrizione: 'Guida pratica 60 minuti', quantita: 5, prezzo: 45 }] },
      { id: 'd3', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura', cliente: 'c5', data: day(-40), stato: 'Inviato', iva: 22, righe: [{ descrizione: 'Corso patente C + CQC dipendente', quantita: 1, prezzo: 2600 }] },
    ],
  }),
});
