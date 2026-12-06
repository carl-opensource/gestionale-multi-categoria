import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 🚚 Trasporti / Logistica — spedizioni, mezzi, autisti, tracciamento.
 */
export default defineSector({
  id: 'trasporti-logistica',
  name: 'Trasporti / Logistica',
  emoji: '🚚',
  family: 'logistica-agricoltura',
  description: 'Autotrasportatori e corrieri: spedizioni con tracciamento, parco mezzi, autisti e scadenze.',
  accent: '#0f766e',

  entities: [
    {
      key: 'spedizioni',
      label: 'Spedizione',
      labelPlural: 'Spedizioni',
      icon: 'Package',
      titleField: 'codice',
      statusField: 'stato',
      dateField: 'ritiro',
      fields: [
        { key: 'codice', label: 'Codice / DDT', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', showInList: true },
        { key: 'origine', label: 'Origine', type: 'text', showInList: true },
        { key: 'destinazione', label: 'Destinazione', type: 'text', showInList: true },
        { key: 'ritiro', label: 'Data ritiro', type: 'date', showInList: true },
        { key: 'consegnaPrevista', label: 'Consegna prevista', type: 'date' },
        { key: 'peso', label: 'Peso', type: 'number', unit: 'kg' },
        { key: 'importo', label: 'Tariffa', type: 'money', showInList: true },
        { key: 'stato', label: 'Tracciamento', type: 'select', options: ['Registrata', 'Ritirata', 'In transito', 'In consegna', 'Consegnata', 'Problema'], default: 'Registrata', showInList: true },
      ],
    },
    {
      key: 'mezzi',
      label: 'Mezzo',
      labelPlural: 'Mezzi',
      icon: 'Truck',
      titleField: 'targa',
      statusField: 'stato',
      dateField: 'scadenzaRevisione',
      fields: [
        { key: 'targa', label: 'Targa', type: 'text', required: true, showInList: true },
        { key: 'modello', label: 'Modello', type: 'text', showInList: true },
        { key: 'tipo', label: 'Tipo', type: 'select', options: ['Furgone', 'Motrice', 'Bilico', 'Van refrigerato'], showInList: true },
        { key: 'portata', label: 'Portata', type: 'number', unit: 'kg', showInList: true },
        { key: 'scadenzaRevisione', label: 'Scadenza revisione', type: 'date', showInList: true },
        { key: 'scadenzaAssicurazione', label: 'Scadenza assicurazione', type: 'date' },
        { key: 'km', label: 'Chilometri', type: 'number', unit: 'km' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Disponibile', 'In viaggio', 'In officina'], default: 'Disponibile', showInList: true },
      ],
    },
    {
      key: 'autisti',
      label: 'Autista',
      labelPlural: 'Autisti',
      icon: 'UserRound',
      titleField: 'nome',
      statusField: 'stato',
      dateField: 'scadenzaCqc',
      fields: [
        { key: 'nome', label: 'Nome e cognome', type: 'text', required: true, showInList: true },
        { key: 'telefono', label: 'Telefono', type: 'phone', showInList: true },
        { key: 'patente', label: 'Patente', type: 'select', options: ['B', 'C', 'CE'], showInList: true },
        { key: 'scadenzaCqc', label: 'Scadenza CQC', type: 'date', showInList: true },
        { key: 'mezzo', label: 'Mezzo assegnato', type: 'relation', relation: 'mezzi', showInList: true },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Disponibile', 'In viaggio', 'Riposo', 'Ferie'], default: 'Disponibile', showInList: true },
      ],
    },
    {
      key: 'viaggi',
      label: 'Viaggio',
      labelPlural: 'Viaggi',
      icon: 'Route',
      titleField: 'tratta',
      statusField: 'stato',
      dateField: 'partenza',
      fields: [
        { key: 'tratta', label: 'Tratta', type: 'text', required: true, showInList: true },
        { key: 'autista', label: 'Autista', type: 'relation', relation: 'autisti', showInList: true },
        { key: 'mezzo', label: 'Mezzo', type: 'relation', relation: 'mezzi', showInList: true },
        { key: 'partenza', label: 'Partenza', type: 'datetime', required: true, showInList: true },
        { key: 'distanza', label: 'Distanza', type: 'number', unit: 'km', showInList: true },
        { key: 'carburante', label: 'Costo carburante', type: 'money' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Pianificato', 'In corso', 'Concluso'], default: 'Pianificato', showInList: true },
      ],
    },
  ],

  agendaSources: [
    { entity: 'viaggi', dateField: 'partenza' },
    { entity: 'spedizioni', dateField: 'ritiro' },
    { entity: 'mezzi', dateField: 'scadenzaRevisione' },
    { entity: 'appuntamenti', dateField: 'data' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'spedizioni' },
    { id: 'viaggi' },
    { id: 'mezzi' },
    { id: 'autisti' },
    { id: 'clienti' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'in-transito', title: 'Spedizioni in transito', type: 'kpi', entity: 'spedizioni', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'In transito' }], icon: 'Navigation' },
    { id: 'ritiri-oggi', title: 'Ritiri di oggi', type: 'kpi', entity: 'spedizioni', metric: 'count', filters: [{ field: 'ritiro', op: 'today' }], icon: 'Package' },
    { id: 'mezzi-disponibili', title: 'Mezzi disponibili', type: 'kpi', entity: 'mezzi', metric: 'count', filters: [{ field: 'stato', op: 'eq', value: 'Disponibile' }], icon: 'Truck' },
    { id: 'fatturato-spedizioni', title: 'Tariffe spedizioni del mese', type: 'kpi', entity: 'spedizioni', metric: 'sum', field: 'importo', format: 'money', filters: [{ field: 'ritiro', op: 'thisMonth' }], icon: 'Euro' },
    { id: 'spedizioni-attive', title: 'Prossimi ritiri', type: 'list', entity: 'spedizioni', filters: [{ field: 'stato', op: 'neq', value: 'Consegnata' }], sortBy: 'ritiro', limit: 6, span: 2 },
    { id: 'spedizioni-stato', title: 'Spedizioni per stato', type: 'pie', entity: 'spedizioni', groupBy: 'stato', span: 2 },
    { id: 'mezzi-tipo', title: 'Parco mezzi per tipo', type: 'bar', entity: 'mezzi', groupBy: 'tipo', span: 2 },
    { id: 'viaggi-prossimi', title: 'Prossimi viaggi', type: 'list', entity: 'viaggi', filters: [{ field: 'partenza', op: 'future' }], sortBy: 'partenza', limit: 6, span: 2 },
  ],

  documents: [
    { id: 'ddt', name: 'Documento di trasporto (DDT)', kind: 'ddt', prefix: 'DDT', vatRate: 22 },
    { id: 'preventivo-trasporto', name: 'Preventivo trasporto', kind: 'preventivo', prefix: 'PRV', vatRate: 22, defaultLines: [{ descrizione: 'Trasporto groupage nazionale', quantita: 1, prezzo: 350 }] },
    { id: 'fattura', name: 'Fattura', kind: 'fattura', prefix: 'FT', vatRate: 22 },
    { id: 'ordine-fornitore', name: 'Ordine fornitore / officina', kind: 'ordine', prefix: 'ORD', vatRate: 22 },
  ],

  automations: [
    { id: 'revisione-mezzi', name: 'Revisione mezzi in scadenza', description: 'Avvisa 30 giorni prima della scadenza della revisione.', enabled: true, trigger: { type: 'date.within', entity: 'mezzi', field: 'scadenzaRevisione', days: 30 }, action: { type: 'notify', message: 'Revisione in scadenza per {{title}} il {{field:scadenzaRevisione}}', level: 'warning' } },
    { id: 'assicurazione-mezzi', name: 'Assicurazione in scadenza', description: 'Avvisa 15 giorni prima della scadenza assicurativa.', enabled: true, trigger: { type: 'date.within', entity: 'mezzi', field: 'scadenzaAssicurazione', days: 15 }, action: { type: 'notify', message: 'Assicurazione in scadenza per {{title}}', level: 'warning' } },
    { id: 'cqc-autisti', name: 'CQC autisti in scadenza', description: 'Avvisa 45 giorni prima della scadenza della CQC.', enabled: true, trigger: { type: 'date.within', entity: 'autisti', field: 'scadenzaCqc', days: 45 }, action: { type: 'notify', message: 'CQC in scadenza per {{title}} il {{field:scadenzaCqc}}', level: 'warning' } },
    { id: 'spedizione-problema', name: 'Spedizione con problema', description: 'Notifica quando una spedizione passa allo stato "Problema".', enabled: true, trigger: { type: 'field.equals', entity: 'spedizioni', field: 'stato', value: 'Problema' }, action: { type: 'notify', message: 'Problema sulla spedizione {{title}}', level: 'warning' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Mobilificio Brianza Spa', tipo: 'Azienda', email: 'spedizioni@mobilificiobrianza.example', telefono: '031 555010', citta: 'Cantù', piva: '13456789012' },
      { id: 'c2', nome: 'Ortofrutta Delizia Srl', tipo: 'Azienda', email: 'logistica@ortofruttadelizia.example', telefono: '045 555020', citta: 'Verona', piva: '14567890123' },
      { id: 'c3', nome: 'Meccanica Ruffini', tipo: 'Azienda', email: 'ufficio@meccanicaruffini.example', telefono: '035 555030', citta: 'Bergamo', piva: '15678901234' },
      { id: 'c4', nome: 'Elettro Casa Store', tipo: 'Azienda', email: 'ordini@elettrocasa.example', telefono: '02 5550040', citta: 'Milano', piva: '16789012345' },
      { id: 'c5', nome: 'Paola Neri', tipo: 'Privato', email: 'paola.neri@example.com', telefono: '339 8877665', citta: 'Brescia', note: 'Trasloco appartamento' },
    ],
    mezzi: [
      { id: 'm1', targa: 'FZ123AB', modello: 'Iveco Daily 35S14', tipo: 'Furgone', portata: 1500, scadenzaRevisione: day(20), scadenzaAssicurazione: day(150), km: 142000, stato: 'In viaggio' },
      { id: 'm2', targa: 'GA456CD', modello: 'Mercedes Actros 1845', tipo: 'Bilico', portata: 24000, scadenzaRevisione: day(120), scadenzaAssicurazione: day(10), km: 310000, stato: 'In viaggio' },
      { id: 'm3', targa: 'FK789EF', modello: 'Renault Master', tipo: 'Furgone', portata: 1200, scadenzaRevisione: day(-5), scadenzaAssicurazione: day(200), km: 98000, stato: 'In officina' },
      { id: 'm4', targa: 'GB321GH', modello: 'Volvo FL Frigo', tipo: 'Van refrigerato', portata: 6000, scadenzaRevisione: day(75), scadenzaAssicurazione: day(75), km: 187000, stato: 'Disponibile' },
      { id: 'm5', targa: 'FW654IJ', modello: 'Scania P280', tipo: 'Motrice', portata: 9000, scadenzaRevisione: day(300), scadenzaAssicurazione: day(300), km: 225000, stato: 'Disponibile' },
    ],
    autisti: [
      { id: 'u1', nome: 'Gianni Colombo', telefono: '335 1100220', patente: 'CE', scadenzaCqc: day(40), mezzo: 'm2', stato: 'In viaggio' },
      { id: 'u2', nome: 'Stefano Riva', telefono: '338 3300440', patente: 'C', scadenzaCqc: day(200), mezzo: 'm5', stato: 'Disponibile' },
      { id: 'u3', nome: 'Omar Benali', telefono: '347 5500660', patente: 'B', scadenzaCqc: day(400), mezzo: 'm1', stato: 'In viaggio' },
      { id: 'u4', nome: 'Davide Cattaneo', telefono: '349 7700880', patente: 'C', scadenzaCqc: day(15), mezzo: 'm4', stato: 'Riposo' },
    ],
    spedizioni: [
      { id: 's1', codice: 'DDT-4501', cliente: 'c1', origine: 'Cantù (CO)', destinazione: 'Roma', ritiro: day(-1), consegnaPrevista: day(1), peso: 3200, importo: 780, stato: 'In transito' },
      { id: 's2', codice: 'DDT-4502', cliente: 'c2', origine: 'Verona', destinazione: 'Monaco di Baviera', ritiro: day(0), consegnaPrevista: day(2), peso: 5400, importo: 1250, stato: 'Ritirata' },
      { id: 's3', codice: 'DDT-4503', cliente: 'c3', origine: 'Bergamo', destinazione: 'Torino', ritiro: day(1), consegnaPrevista: day(1), peso: 850, importo: 210, stato: 'Registrata' },
      { id: 's4', codice: 'DDT-4498', cliente: 'c4', origine: 'Milano', destinazione: 'Bologna', ritiro: day(-3), consegnaPrevista: day(-2), peso: 1100, importo: 260, stato: 'Consegnata' },
      { id: 's5', codice: 'DDT-4499', cliente: 'c5', origine: 'Brescia', destinazione: 'Padova', ritiro: day(-2), consegnaPrevista: day(-1), peso: 1800, importo: 420, stato: 'Problema' },
      { id: 's6', codice: 'DDT-4504', cliente: 'c1', origine: 'Cantù (CO)', destinazione: 'Napoli', ritiro: day(2), consegnaPrevista: day(4), peso: 4100, importo: 990, stato: 'Registrata' },
      { id: 's7', codice: 'DDT-4500', cliente: 'c2', origine: 'Verona', destinazione: 'Milano', ritiro: day(-1), consegnaPrevista: day(0), peso: 2300, importo: 340, stato: 'In consegna' },
    ],
    viaggi: [
      { id: 'v1', tratta: 'Cantù - Roma', autista: 'u1', mezzo: 'm2', partenza: at(-1, '06:00'), distanza: 610, carburante: 240, stato: 'In corso' },
      { id: 'v2', tratta: 'Verona - Monaco', autista: 'u3', mezzo: 'm1', partenza: at(0, '14:00'), distanza: 520, carburante: 190, stato: 'In corso' },
      { id: 'v3', tratta: 'Bergamo - Torino', autista: 'u2', mezzo: 'm5', partenza: at(1, '07:30'), distanza: 280, carburante: 95, stato: 'Pianificato' },
      { id: 'v4', tratta: 'Cantù - Napoli', autista: 'u1', mezzo: 'm2', partenza: at(2, '05:30'), distanza: 780, carburante: 310, stato: 'Pianificato' },
      { id: 'v5', tratta: 'Milano - Bologna', autista: 'u2', mezzo: 'm5', partenza: at(-3, '08:00'), distanza: 215, carburante: 70, stato: 'Concluso' },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Sopralluogo magazzino cliente', cliente: 'c2', data: at(2, '10:00'), durata: 60, stato: 'Confermato' },
      { id: 'a2', titolo: 'Ritiro Renault Master in officina', data: at(3, '16:00'), durata: 30, stato: 'In attesa' },
      { id: 'a3', titolo: 'Trattativa contratto annuale', cliente: 'c1', data: at(-6, '11:00'), durata: 60, stato: 'Completato' },
    ],
    documenti: [
      { id: 'd1', numero: 'DDT-2026-001', tipo: 'ddt', template: 'ddt', cliente: 'c1', data: day(-1), stato: 'Inviato', iva: 22, righe: [{ descrizione: 'Trasporto mobili Cantù - Roma (32 q.li)', quantita: 1, prezzo: 780 }] },
      { id: 'd2', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura', cliente: 'c4', data: day(-2), stato: 'Pagato', iva: 22, righe: [{ descrizione: 'Trasporto Milano - Bologna', quantita: 1, prezzo: 260 }] },
      { id: 'd3', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-trasporto', cliente: 'c3', data: day(-7), stato: 'Accettato', iva: 22, righe: [{ descrizione: 'Trasporti settimanali Bergamo - Torino (4 settimane)', quantita: 4, prezzo: 210 }] },
    ],
  }),
});
