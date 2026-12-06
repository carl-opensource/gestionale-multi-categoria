import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 🚗 Autofficine / Car Wash — veicoli, interventi, ricambi e preventivi.
 */
export default defineSector({
  id: 'autofficine',
  name: 'Autofficine / Car Wash',
  emoji: '🚗',
  family: 'tecnici',
  description: 'Officine, gommisti e autolavaggi: parco veicoli con revisioni, interventi, magazzino ricambi e preventivi.',
  accent: '#2563eb',

  entities: [
    {
      key: 'veicoli',
      label: 'Veicolo',
      labelPlural: 'Veicoli',
      icon: 'Car',
      titleField: 'targa',
      dateField: 'revisione',
      fields: [
        { key: 'targa', label: 'Targa', type: 'text', required: true, showInList: true },
        { key: 'proprietario', label: 'Proprietario', type: 'relation', relation: 'clienti', showInList: true },
        { key: 'marca', label: 'Marca', type: 'text', showInList: true },
        { key: 'modello', label: 'Modello', type: 'text', showInList: true },
        { key: 'anno', label: 'Anno', type: 'number' },
        { key: 'alimentazione', label: 'Alimentazione', type: 'select', options: ['Benzina', 'Diesel', 'GPL', 'Metano', 'Ibrida', 'Elettrica'] },
        { key: 'km', label: 'Chilometri', type: 'number', unit: 'km' },
        { key: 'revisione', label: 'Scadenza revisione', type: 'date', showInList: true },
      ],
    },
    {
      key: 'interventi',
      label: 'Intervento',
      labelPlural: 'Interventi',
      icon: 'Wrench',
      titleField: 'descrizione',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'descrizione', label: 'Intervento', type: 'text', required: true, showInList: true },
        { key: 'veicolo', label: 'Veicolo', type: 'relation', relation: 'veicoli', required: true, showInList: true },
        { key: 'tipo', label: 'Tipo', type: 'select', options: ['Tagliando', 'Meccanica', 'Gomme', 'Carrozzeria', 'Elettronica', 'Lavaggio'], showInList: true },
        { key: 'data', label: 'Data', type: 'date', required: true, showInList: true },
        { key: 'meccanico', label: 'Meccanico', type: 'text' },
        { key: 'importo', label: 'Importo', type: 'money', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['In attesa', 'In lavorazione', 'Pronto', 'Consegnato'], default: 'In attesa', showInList: true },
      ],
    },
    {
      key: 'ricambi',
      label: 'Ricambio',
      labelPlural: 'Ricambi',
      icon: 'Cog',
      titleField: 'nome',
      fields: [
        { key: 'nome', label: 'Ricambio', type: 'text', required: true, showInList: true },
        { key: 'codice', label: 'Codice', type: 'text', showInList: true },
        { key: 'categoria', label: 'Categoria', type: 'select', options: ['Filtri', 'Freni', 'Olio e fluidi', 'Pneumatici', 'Batterie', 'Illuminazione'], showInList: true },
        { key: 'quantita', label: 'Quantità', type: 'number', unit: 'pz', required: true, showInList: true },
        { key: 'scortaMinima', label: 'Scorta minima', type: 'number', unit: 'pz', showInList: true },
        { key: 'prezzo', label: 'Prezzo', type: 'money', showInList: true },
        { key: 'fornitore', label: 'Fornitore', type: 'text' },
      ],
    },
  ],

  agendaSources: [
    { entity: 'appuntamenti', dateField: 'data' },
    { entity: 'interventi', dateField: 'data' },
    { entity: 'veicoli', dateField: 'revisione' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'interventi', label: 'Officina' },
    { id: 'veicoli' },
    { id: 'ricambi' },
    { id: 'appuntamenti' },
    { id: 'clienti' },
    { id: 'documenti', label: 'Preventivi & Fatture' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'in-lavorazione', title: 'Interventi in lavorazione', type: 'kpi', entity: 'interventi', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'In lavorazione' }], icon: 'Wrench' },
    { id: 'pronti', title: 'Veicoli pronti da consegnare', type: 'kpi', entity: 'interventi', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'Pronto' }], icon: 'CircleCheck' },
    { id: 'revisioni-30', title: 'Revisioni entro 30 giorni', type: 'kpi', entity: 'veicoli', metric: 'count', filters: [{ field: 'revisione', op: 'within', value: 30 }], icon: 'Car' },
    { id: 'fatturato-mese', title: 'Interventi del mese', type: 'kpi', entity: 'interventi', metric: 'sum', field: 'importo', format: 'money', filters: [{ field: 'data', op: 'thisMonth' }], icon: 'Euro' },
    { id: 'interventi-recenti', title: 'Ultimi interventi', type: 'list', entity: 'interventi', sortBy: '-data', limit: 6, span: 2 },
    { id: 'interventi-tipo', title: 'Interventi per tipo', type: 'pie', entity: 'interventi', groupBy: 'tipo', span: 2 },
    { id: 'interventi-stato', title: 'Interventi per stato', type: 'bar', entity: 'interventi', groupBy: 'stato', span: 2 },
    { id: 'revisioni-prossime', title: 'Prossime revisioni', type: 'list', entity: 'veicoli', filters: [{ field: 'revisione', op: 'future' }], sortBy: 'revisione', limit: 6, span: 2 },
  ],

  documents: [
    { id: 'preventivo-riparazione', name: 'Preventivo riparazione', kind: 'preventivo', prefix: 'PRV', vatRate: 22, defaultLines: [{ descrizione: 'Manodopera (ore)', quantita: 2, prezzo: 45 }] },
    { id: 'fattura', name: 'Fattura', kind: 'fattura', prefix: 'FT', vatRate: 22 },
    { id: 'ricevuta', name: 'Ricevuta lavaggio / servizi', kind: 'ricevuta', prefix: 'RIC', vatRate: 22 },
    { id: 'ordine-ricambi', name: 'Ordine ricambi', kind: 'ordine', prefix: 'ORD', vatRate: 22 },
  ],

  automations: [
    { id: 'revisione-in-scadenza', name: 'Revisione in scadenza', description: 'Avvisa 30 giorni prima della scadenza della revisione.', enabled: true, trigger: { type: 'date.within', entity: 'veicoli', field: 'revisione', days: 30 }, action: { type: 'notify', message: 'Revisione in scadenza: {{title}} il {{field:revisione}}', level: 'warning' } },
    { id: 'scorta-ricambi', name: 'Scorta ricambi bassa', description: 'Notifica quando un ricambio scende sotto la scorta minima.', enabled: true, trigger: { type: 'threshold.below', entity: 'ricambi', field: 'quantita', thresholdField: 'scortaMinima' }, action: { type: 'notify', message: 'Ricambio in esaurimento: {{title}}', level: 'warning' } },
    { id: 'veicolo-pronto', name: 'Veicolo pronto', description: 'Notifica quando un intervento è pronto per la consegna.', enabled: false, trigger: { type: 'field.equals', entity: 'interventi', field: 'stato', value: 'Pronto' }, action: { type: 'notify', message: 'Pronto per la consegna: {{title}}', level: 'success' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Alessandro Vitale', tipo: 'Privato', email: 'alessandro.vitale@example.com', telefono: '333 3001001', citta: 'Bergamo' },
      { id: 'c2', nome: 'Trasporti Orobici Srl', tipo: 'Azienda', email: 'flotta@orobici.example', telefono: '035 4400110', citta: 'Bergamo', piva: '03344556677' },
      { id: 'c3', nome: 'Monica Carrara', tipo: 'Privato', email: 'monica.carrara@example.com', telefono: '347 3003003', citta: 'Seriate' },
      { id: 'c4', nome: 'Giovanni Locatelli', tipo: 'Privato', telefono: '320 3004004', citta: 'Bergamo' },
      { id: 'c5', nome: 'Studio Legale Fumagalli', tipo: 'Azienda', email: 'segreteria@fumagalli.example', telefono: '035 2200330', citta: 'Bergamo', piva: '05566778899' },
    ],
    veicoli: [
      { id: 'v1', targa: 'GA123BC', proprietario: 'c1', marca: 'Fiat', modello: 'Panda', anno: 2018, alimentazione: 'Benzina', km: 84500, revisione: day(12) },
      { id: 'v2', targa: 'FZ456DE', proprietario: 'c2', marca: 'Iveco', modello: 'Daily', anno: 2019, alimentazione: 'Diesel', km: 212000, revisione: day(25) },
      { id: 'v3', targa: 'EX789FG', proprietario: 'c3', marca: 'Volkswagen', modello: 'Golf', anno: 2016, alimentazione: 'Diesel', km: 131000, revisione: day(-8) },
      { id: 'v4', targa: 'GH321JK', proprietario: 'c4', marca: 'Toyota', modello: 'Yaris Hybrid', anno: 2021, alimentazione: 'Ibrida', km: 42000, revisione: day(180) },
      { id: 'v5', targa: 'FP654LM', proprietario: 'c5', marca: 'BMW', modello: 'Serie 3', anno: 2017, alimentazione: 'Diesel', km: 156000, revisione: day(60) },
      { id: 'v6', targa: 'GB987NP', proprietario: 'c2', marca: 'Fiat', modello: 'Ducato', anno: 2020, alimentazione: 'Diesel', km: 178000, revisione: day(20) },
    ],
    interventi: [
      { id: 'i1', descrizione: 'Tagliando 90.000 km', veicolo: 'v1', tipo: 'Tagliando', data: day(0), meccanico: 'Paolo', importo: 280, stato: 'In lavorazione' },
      { id: 'i2', descrizione: 'Sostituzione pastiglie freni anteriori', veicolo: 'v3', tipo: 'Meccanica', data: day(-1), meccanico: 'Luca', importo: 190, stato: 'Pronto' },
      { id: 'i3', descrizione: 'Cambio gomme invernali', veicolo: 'v4', tipo: 'Gomme', data: day(-2), meccanico: 'Paolo', importo: 80, stato: 'Consegnato' },
      { id: 'i4', descrizione: 'Riparazione paraurti posteriore', veicolo: 'v5', tipo: 'Carrozzeria', data: day(1), meccanico: 'Enrico', importo: 650, stato: 'In attesa' },
      { id: 'i5', descrizione: 'Diagnosi spia motore', veicolo: 'v2', tipo: 'Elettronica', data: day(-4), meccanico: 'Luca', importo: 120, stato: 'Consegnato' },
      { id: 'i6', descrizione: 'Lavaggio completo interni/esterni', veicolo: 'v4', tipo: 'Lavaggio', data: day(0), meccanico: 'Addetto lavaggio', importo: 35, stato: 'Pronto' },
      { id: 'i7', descrizione: 'Tagliando + frizione', veicolo: 'v6', tipo: 'Tagliando', data: day(-9), meccanico: 'Paolo', importo: 720, stato: 'Consegnato' },
    ],
    ricambi: [
      { id: 'r1', nome: 'Filtro olio', codice: 'FO-1020', categoria: 'Filtri', quantita: 14, scortaMinima: 8, prezzo: 9, fornitore: 'Autoricambi Lombardi' },
      { id: 'r2', nome: 'Pastiglie freni anteriori', codice: 'PF-2040', categoria: 'Freni', quantita: 3, scortaMinima: 5, prezzo: 42, fornitore: 'Autoricambi Lombardi' },
      { id: 'r3', nome: 'Olio motore 5W30 (5 lt)', codice: 'OL-5W30', categoria: 'Olio e fluidi', quantita: 20, scortaMinima: 10, prezzo: 38, fornitore: 'Lubrificanti Nord' },
      { id: 'r4', nome: 'Pneumatico 195/65 R15', codice: 'PN-19565', categoria: 'Pneumatici', quantita: 6, scortaMinima: 8, prezzo: 72, fornitore: 'Gomme Express' },
      { id: 'r5', nome: 'Batteria 60Ah', codice: 'BT-60', categoria: 'Batterie', quantita: 4, scortaMinima: 2, prezzo: 95, fornitore: 'Autoricambi Lombardi' },
      { id: 'r6', nome: 'Lampada H7', codice: 'LP-H7', categoria: 'Illuminazione', quantita: 25, scortaMinima: 10, prezzo: 6, fornitore: 'Autoricambi Lombardi' },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Ritiro Golf — pastiglie freni', cliente: 'c3', data: at(0, '17:30'), durata: 15, operatore: 'Luca', stato: 'Confermato' },
      { id: 'a2', titolo: 'Revisione Daily', cliente: 'c2', data: at(2, '08:30'), durata: 60, operatore: 'Paolo', stato: 'Confermato' },
      { id: 'a3', titolo: 'Preventivo carrozzeria BMW', cliente: 'c5', data: at(1, '11:00'), durata: 30, operatore: 'Enrico', stato: 'In attesa' },
    ],
    documenti: [
      { id: 'd1', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-riparazione', cliente: 'c5', data: day(-1), stato: 'Inviato', iva: 22, righe: [{ descrizione: 'Paraurti posteriore (ricambio)', quantita: 1, prezzo: 320 }, { descrizione: 'Manodopera e verniciatura', quantita: 5, prezzo: 66 }] },
      { id: 'd2', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura', cliente: 'c2', data: day(-9), stato: 'Pagato', iva: 22, righe: [{ descrizione: 'Tagliando + frizione Ducato', quantita: 1, prezzo: 720 }] },
      { id: 'd3', numero: 'ORD-2026-001', tipo: 'ordine', template: 'ordine-ricambi', data: day(-2), stato: 'Inviato', iva: 22, righe: [{ descrizione: 'Pastiglie freni anteriori', quantita: 10, prezzo: 28 }, { descrizione: 'Pneumatico 195/65 R15', quantita: 8, prezzo: 55 }] },
    ],
  }),
});
