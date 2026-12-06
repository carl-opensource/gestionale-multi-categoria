import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * ✈️ Agenzie di viaggio — pacchetti, pratiche di viaggio dei clienti, partenze di gruppo e fornitori.
 */
export default defineSector({
  id: 'agenzie-viaggi',
  name: 'Agenzie di viaggio',
  emoji: '✈️',
  family: 'creativi-eventi',
  description: 'Agenzie di viaggio e tour operator: catalogo pacchetti, pratiche dei clienti con acconti e saldi, partenze di gruppo e contatti dei fornitori.',
  accent: '#1d4ed8',

  entities: [
    {
      key: 'pacchetti-viaggio',
      label: 'Pacchetto',
      labelPlural: 'Pacchetti viaggio',
      icon: 'Globe',
      titleField: 'nome',
      statusField: 'stato',
      fields: [
        { key: 'nome', label: 'Pacchetto', type: 'text', required: true, showInList: true },
        { key: 'destinazione', label: 'Destinazione', type: 'text', required: true, showInList: true },
        { key: 'tipologia', label: 'Tipologia', type: 'select', options: ['Mare', 'Città d\'arte', 'Montagna', 'Tour culturale', 'Crociera', 'Viaggio di nozze'], showInList: true },
        { key: 'durata', label: 'Durata', type: 'number', unit: 'notti', showInList: true },
        { key: 'prezzoPersona', label: 'Prezzo a persona', type: 'money', required: true, showInList: true },
        { key: 'incluso', label: 'Cosa è incluso', type: 'textarea', placeholder: 'Es. volo, hotel 4*, transfer, assicurazione' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['In vendita', 'Ultimi posti', 'Sospeso'], default: 'In vendita', showInList: true },
      ],
    },
    {
      key: 'pratiche-viaggio',
      label: 'Pratica di viaggio',
      labelPlural: 'Pratiche di viaggio',
      icon: 'Luggage',
      titleField: 'titolo',
      statusField: 'stato',
      dateField: 'partenza',
      fields: [
        { key: 'titolo', label: 'Pratica', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'pacchetto', label: 'Pacchetto', type: 'relation', relation: 'pacchetti-viaggio', showInList: true },
        { key: 'partenza', label: 'Partenza', type: 'date', required: true, showInList: true },
        { key: 'rientro', label: 'Rientro', type: 'date' },
        { key: 'viaggiatori', label: 'Viaggiatori', type: 'number', unit: 'pers.', showInList: true },
        { key: 'totale', label: 'Totale pratica', type: 'money', required: true, showInList: true },
        { key: 'acconto', label: 'Acconto versato', type: 'money' },
        { key: 'saldoEntro', label: 'Saldo entro il', type: 'date' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Preventivo', 'Confermata', 'Saldata', 'In viaggio', 'Rientrata', 'Annullata'], default: 'Preventivo', showInList: true },
      ],
    },
    {
      key: 'partenze-gruppo',
      label: 'Partenza di gruppo',
      labelPlural: 'Partenze di gruppo',
      icon: 'Bus',
      titleField: 'nome',
      statusField: 'stato',
      dateField: 'data',
      fields: [
        { key: 'nome', label: 'Partenza', type: 'text', required: true, showInList: true },
        { key: 'pacchetto', label: 'Pacchetto', type: 'relation', relation: 'pacchetti-viaggio', showInList: true },
        { key: 'data', label: 'Data e ora di partenza', type: 'datetime', required: true, showInList: true },
        { key: 'postiTotali', label: 'Posti totali', type: 'number', unit: 'posti', showInList: true },
        { key: 'iscritti', label: 'Iscritti', type: 'number', unit: 'pers.', showInList: true },
        { key: 'minimoPartecipanti', label: 'Minimo partecipanti', type: 'number', unit: 'pers.' },
        { key: 'accompagnatore', label: 'Accompagnatore', type: 'text' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['Iscrizioni aperte', 'Confermata', 'Completa', 'Annullata'], default: 'Iscrizioni aperte', showInList: true },
      ],
    },
    {
      key: 'fornitori-turistici',
      label: 'Fornitore turistico',
      labelPlural: 'Fornitori turistici',
      icon: 'Building2',
      titleField: 'nome',
      fields: [
        { key: 'nome', label: 'Fornitore', type: 'text', required: true, showInList: true },
        { key: 'tipo', label: 'Tipo', type: 'select', options: ['Tour operator', 'Compagnia aerea', 'Hotel', 'Noleggio pullman', 'Compagnia di crociera', 'Assicurazione'], showInList: true },
        { key: 'referente', label: 'Referente', type: 'text', showInList: true },
        { key: 'email', label: 'Email', type: 'email', showInList: true },
        { key: 'telefono', label: 'Telefono', type: 'phone' },
        { key: 'commissione', label: 'Commissione', type: 'number', unit: '%', showInList: true },
      ],
    },
  ],

  coreEntities: {
    clienti: {
      extraFields: [
        { key: 'documentoViaggio', label: 'Documento di viaggio', type: 'select', options: ['Carta d\'identità', 'Passaporto'], showInList: true },
        { key: 'scadenzaDocumento', label: 'Scadenza documento', type: 'date' },
      ],
    },
    appuntamenti: {
      label: 'Consulenza',
      labelPlural: 'Consulenze in agenzia',
      extraFields: [
        { key: 'modalita', label: 'Modalità', type: 'select', options: ['In agenzia', 'Telefono', 'Videochiamata'], default: 'In agenzia', showInList: true },
      ],
    },
  },

  agendaSources: [
    { entity: 'appuntamenti', dateField: 'data' },
    { entity: 'pratiche-viaggio', dateField: 'partenza' },
    { entity: 'partenze-gruppo', dateField: 'data' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'pratiche-viaggio', label: 'Pratiche' },
    { id: 'pacchetti-viaggio', label: 'Catalogo pacchetti' },
    { id: 'partenze-gruppo' },
    { id: 'fornitori-turistici', label: 'Fornitori' },
    { id: 'appuntamenti', label: 'Consulenze' },
    { id: 'clienti' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'consulenze-oggi', title: 'Consulenze oggi', type: 'kpi', entity: 'appuntamenti', metric: 'count', filters: [{ field: 'data', op: 'today' }], icon: 'CalendarCheck' },
    { id: 'partenze-30gg', title: 'Partenze nei prossimi 30 giorni', type: 'kpi', entity: 'pratiche-viaggio', metric: 'count', filters: [{ field: 'partenza', op: 'within', value: 30 }], icon: 'Plane' },
    { id: 'venduto-confermato', title: 'Venduto confermato', type: 'kpi', entity: 'pratiche-viaggio', metric: 'sum', field: 'totale', format: 'money', filters: [{ field: 'stato', op: 'eq', value: 'Confermata' }], icon: 'Euro' },
    { id: 'pacchetti-vendita', title: 'Pacchetti in vendita', type: 'kpi', entity: 'pacchetti-viaggio', metric: 'count', filters: [{ field: 'stato', op: 'neq', value: 'Sospeso' }], icon: 'Globe' },
    { id: 'prossime-partenze', title: 'Prossime partenze clienti', type: 'list', entity: 'pratiche-viaggio', filters: [{ field: 'partenza', op: 'future' }], sortBy: 'partenza', limit: 6, span: 2 },
    { id: 'pratiche-stato', title: 'Pratiche per stato', type: 'pie', entity: 'pratiche-viaggio', groupBy: 'stato', span: 2 },
    { id: 'pacchetti-tipologia', title: 'Pacchetti per tipologia', type: 'bar', entity: 'pacchetti-viaggio', groupBy: 'tipologia', span: 2 },
    { id: 'gruppi-in-partenza', title: 'Partenze di gruppo', type: 'list', entity: 'partenze-gruppo', filters: [{ field: 'data', op: 'future' }], sortBy: 'data', limit: 6, span: 2 },
  ],

  documents: [
    { id: 'preventivo-viaggio', name: 'Preventivo di viaggio', kind: 'preventivo', prefix: 'PRV', vatRate: 0, defaultNotes: 'Pacchetto turistico in regime speciale art. 74-ter DPR 633/72: IVA non esposta.', defaultLines: [{ descrizione: 'Pacchetto viaggio (a persona)', quantita: 2, prezzo: 1250 }, { descrizione: 'Assicurazione annullamento (a persona)', quantita: 2, prezzo: 45 }] },
    { id: 'contratto-viaggio', name: 'Contratto di viaggio', kind: 'contratto', prefix: 'CTV', vatRate: 0, defaultNotes: 'Acconto del 25% alla firma, saldo 30 giorni prima della partenza. IVA non esposta (art. 74-ter).' },
    { id: 'fattura-diritti', name: 'Fattura diritti di agenzia', kind: 'fattura', prefix: 'FT', vatRate: 22, defaultLines: [{ descrizione: 'Diritti di agenzia e gestione pratica', quantita: 1, prezzo: 30 }] },
  ],

  automations: [
    { id: 'saldo-in-scadenza', name: 'Saldo in scadenza', description: 'Avvisa 7 giorni prima della data di saldo per le pratiche confermate.', enabled: true, trigger: { type: 'date.within', entity: 'pratiche-viaggio', field: 'saldoEntro', days: 7, filters: [{ field: 'stato', op: 'eq', value: 'Confermata' }] }, action: { type: 'notify', message: 'Saldo da incassare: {{title}}', level: 'warning' } },
    { id: 'partenza-imminente', name: 'Partenza imminente', description: 'Promemoria 3 giorni prima della partenza per inviare documenti e biglietti.', enabled: true, trigger: { type: 'date.within', entity: 'pratiche-viaggio', field: 'partenza', days: 3 }, action: { type: 'notify', message: 'Inviare documenti di viaggio: {{title}}', level: 'info' } },
    { id: 'preventivo-fermo', name: 'Preventivo senza risposta', description: 'Segnala i preventivi con partenza entro 45 giorni ancora da confermare.', enabled: false, trigger: { type: 'date.within', entity: 'pratiche-viaggio', field: 'partenza', days: 45, filters: [{ field: 'stato', op: 'eq', value: 'Preventivo' }] }, action: { type: 'notify', message: 'Ricontattare il cliente: {{title}}', level: 'info' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Simona Barbieri', tipo: 'Privato', email: 'simona.barbieri@example.com', telefono: '333 5566771', citta: 'Verona', documentoViaggio: 'Passaporto', scadenzaDocumento: day(900) },
      { id: 'c2', nome: 'Andrea e Giulia Mancini', tipo: 'Privato', email: 'andrea.mancini@example.com', telefono: '347 2233119', citta: 'Vicenza', documentoViaggio: 'Passaporto', scadenzaDocumento: day(1500) },
      { id: 'c3', nome: 'Parrocchia San Zeno — gruppo pellegrinaggi', tipo: 'Azienda', email: 'gruppi@parrocchiasanzeno.example', telefono: '045 8899001', citta: 'Verona', piva: '80012345678' },
      { id: 'c4', nome: 'Carlo De Luca', tipo: 'Privato', email: 'carlo.deluca@example.com', telefono: '328 7766554', citta: 'Padova', documentoViaggio: 'Carta d\'identità', scadenzaDocumento: day(60) },
      { id: 'c5', nome: 'Officine Berica S.p.A.', tipo: 'Azienda', email: 'hr@officineberica.example', telefono: '0444 556677', citta: 'Vicenza', piva: '06789012345' },
    ],
    'pacchetti-viaggio': [
      { id: 'pk1', nome: 'Settimana a Creta', destinazione: 'Creta, Grecia', tipologia: 'Mare', durata: 7, prezzoPersona: 890, incluso: 'Volo da Verona, hotel 4* mezza pensione, transfer', stato: 'In vendita' },
      { id: 'pk2', nome: 'Weekend a Vienna', destinazione: 'Vienna, Austria', tipologia: 'Città d\'arte', durata: 3, prezzoPersona: 420, incluso: 'Treno, hotel 3* centrale, Vienna Pass', stato: 'In vendita' },
      { id: 'pk3', nome: 'Dolomiti in inverno', destinazione: 'Val di Fassa', tipologia: 'Montagna', durata: 5, prezzoPersona: 640, incluso: 'Hotel 4* mezza pensione, skipass 4 giorni', stato: 'Ultimi posti' },
      { id: 'pk4', nome: 'Tour del Giappone', destinazione: 'Tokyo, Kyoto, Osaka', tipologia: 'Tour culturale', durata: 12, prezzoPersona: 3450, incluso: 'Voli, hotel, JR Pass, guida in italiano', stato: 'In vendita' },
      { id: 'pk5', nome: 'Crociera nel Mediterraneo', destinazione: 'Genova, Marsiglia, Barcellona, Palma', tipologia: 'Crociera', durata: 7, prezzoPersona: 980, incluso: 'Cabina con balcone, pensione completa, tasse portuali', stato: 'In vendita' },
      { id: 'pk6', nome: 'Nozze alle Maldive', destinazione: 'Maldive', tipologia: 'Viaggio di nozze', durata: 10, prezzoPersona: 4200, incluso: 'Voli, water villa all inclusive, idrovolante', stato: 'In vendita' },
      { id: 'pk7', nome: 'Pellegrinaggio a Lourdes', destinazione: 'Lourdes, Francia', tipologia: 'Tour culturale', durata: 4, prezzoPersona: 560, incluso: 'Pullman GT, hotel pensione completa, accompagnatore', stato: 'Sospeso' },
    ],
    'pratiche-viaggio': [
      { id: 'pr1', titolo: 'Creta — Barbieri', cliente: 'c1', pacchetto: 'pk1', partenza: day(2), rientro: day(9), viaggiatori: 2, totale: 1780, acconto: 445, saldoEntro: day(-28), stato: 'Saldata' },
      { id: 'pr2', titolo: 'Viaggio di nozze Mancini', cliente: 'c2', pacchetto: 'pk6', partenza: day(25), rientro: day(35), viaggiatori: 2, totale: 8400, acconto: 2100, saldoEntro: day(5), stato: 'Confermata' },
      { id: 'pr3', titolo: 'Weekend Vienna — De Luca', cliente: 'c4', pacchetto: 'pk2', partenza: day(12), rientro: day(15), viaggiatori: 1, totale: 420, acconto: 105, saldoEntro: day(3), stato: 'Confermata' },
      { id: 'pr4', titolo: 'Incentive Dolomiti — Officine Berica', cliente: 'c5', pacchetto: 'pk3', partenza: day(40), rientro: day(45), viaggiatori: 18, totale: 11520, stato: 'Preventivo' },
      { id: 'pr5', titolo: 'Giappone — Barbieri', cliente: 'c1', pacchetto: 'pk4', partenza: day(-20), rientro: day(-8), viaggiatori: 1, totale: 3450, acconto: 860, stato: 'Rientrata' },
      { id: 'pr6', titolo: 'Crociera — De Luca', cliente: 'c4', pacchetto: 'pk5', partenza: day(70), rientro: day(77), viaggiatori: 2, totale: 1960, acconto: 490, saldoEntro: day(40), stato: 'Confermata' },
    ],
    'partenze-gruppo': [
      { id: 'g1', nome: 'Dolomiti — gruppo dicembre', pacchetto: 'pk3', data: at(9, '07:00'), postiTotali: 40, iscritti: 34, minimoPartecipanti: 25, accompagnatore: 'Michela Rossi', stato: 'Confermata' },
      { id: 'g2', nome: 'Creta — partenza di gruppo', pacchetto: 'pk1', data: at(18, '06:15'), postiTotali: 30, iscritti: 30, minimoPartecipanti: 20, accompagnatore: 'Paolo Zanetti', stato: 'Completa' },
      { id: 'g3', nome: 'Pellegrinaggio Lourdes — Parrocchia San Zeno', pacchetto: 'pk7', data: at(50, '05:30'), postiTotali: 50, iscritti: 21, minimoPartecipanti: 30, accompagnatore: 'Michela Rossi', stato: 'Iscrizioni aperte' },
      { id: 'g4', nome: 'Vienna — mercatini di Natale', pacchetto: 'pk2', data: at(14, '08:00'), postiTotali: 45, iscritti: 12, minimoPartecipanti: 25, stato: 'Iscrizioni aperte' },
      { id: 'g5', nome: 'Crociera — gruppo autunno', pacchetto: 'pk5', data: at(-30, '14:00'), postiTotali: 40, iscritti: 8, minimoPartecipanti: 20, stato: 'Annullata' },
    ],
    'fornitori-turistici': [
      { id: 'f1', nome: 'Sole e Mare Tour Operator', tipo: 'Tour operator', referente: 'Ufficio booking', email: 'booking@soleemare.example', telefono: '02 3344556', commissione: 10 },
      { id: 'f2', nome: 'Aerolinee Adriatiche', tipo: 'Compagnia aerea', referente: 'Agency desk', email: 'agenzie@aerolineeadriatiche.example', telefono: '06 9988776', commissione: 5 },
      { id: 'f3', nome: 'Hotel Catinaccio', tipo: 'Hotel', referente: 'Ufficio gruppi', email: 'gruppi@hotelcatinaccio.example', telefono: '0462 112233', commissione: 12 },
      { id: 'f4', nome: 'Autolinee Scaligere', tipo: 'Noleggio pullman', referente: 'Ufficio noleggi', email: 'noleggi@autolineescaligere.example', telefono: '045 6677889', commissione: 0 },
      { id: 'f5', nome: 'Viaggi Sicuri Assicurazioni', tipo: 'Assicurazione', referente: 'Ufficio polizze', email: 'polizze@viaggisicuri.example', telefono: '800 112233', commissione: 15 },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Consulenza viaggio di nozze — Mancini', cliente: 'c2', data: at(0, '10:00'), durata: 60, operatore: 'Elena', stato: 'Completato', modalita: 'In agenzia' },
      { id: 'a2', titolo: 'Consegna documenti Creta — Barbieri', cliente: 'c1', data: at(0, '12:00'), durata: 30, operatore: 'Elena', stato: 'Confermato', modalita: 'In agenzia' },
      { id: 'a3', titolo: 'Incentive aziendale — Officine Berica', cliente: 'c5', data: at(0, '15:30'), durata: 60, operatore: 'Fabio', stato: 'Confermato', modalita: 'Videochiamata' },
      { id: 'a4', titolo: 'Riunione gruppo pellegrinaggio', cliente: 'c3', data: at(0, '17:30'), durata: 60, operatore: 'Fabio', stato: 'In attesa', modalita: 'In agenzia' },
      { id: 'a5', titolo: 'Rinnovo documenti — De Luca', cliente: 'c4', data: at(2, '11:00'), durata: 20, operatore: 'Elena', stato: 'Confermato', modalita: 'Telefono' },
      { id: 'a6', titolo: 'Scelta escursioni crociera — De Luca', cliente: 'c4', data: at(5, '16:00'), durata: 45, operatore: 'Elena', stato: 'Confermato', modalita: 'In agenzia' },
    ],
    documenti: [
      { id: 'd1', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-viaggio', cliente: 'c5', data: day(-4), stato: 'Inviato', iva: 0, righe: [{ descrizione: 'Pacchetto Dolomiti in inverno (a persona)', quantita: 18, prezzo: 640 }] },
      { id: 'd2', numero: 'CTV-2026-001', tipo: 'contratto', template: 'contratto-viaggio', cliente: 'c2', data: day(-30), stato: 'Accettato', iva: 0, righe: [{ descrizione: 'Nozze alle Maldive (a persona)', quantita: 2, prezzo: 4200 }] },
      { id: 'd3', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura-diritti', cliente: 'c1', data: day(-1), stato: 'Pagato', iva: 22, righe: [{ descrizione: 'Diritti di agenzia e gestione pratica', quantita: 1, prezzo: 30 }] },
    ],
  }),
});
