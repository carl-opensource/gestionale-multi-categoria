import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 🐾 Veterinari — animali, vaccinazioni, cartelle cliniche e appuntamenti.
 */
export default defineSector({
  id: 'veterinari',
  name: 'Veterinari',
  emoji: '🐾',
  family: 'benessere-salute',
  description: 'Ambulatori e cliniche veterinarie: anagrafica animali e proprietari, vaccinazioni con richiami, cartelle cliniche.',
  accent: '#16a34a',

  entities: [
    {
      key: 'animali',
      label: 'Animale',
      labelPlural: 'Animali',
      icon: 'PawPrint',
      titleField: 'nome',
      statusField: 'specie',
      fields: [
        { key: 'nome', label: 'Nome', type: 'text', required: true, showInList: true },
        { key: 'proprietario', label: 'Proprietario', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'specie', label: 'Specie', type: 'select', options: ['Cane', 'Gatto', 'Coniglio', 'Uccello', 'Altro'], showInList: true },
        { key: 'razza', label: 'Razza', type: 'text', showInList: true },
        { key: 'dataNascita', label: 'Data di nascita', type: 'date' },
        { key: 'microchip', label: 'Microchip', type: 'text', showInList: true },
        { key: 'peso', label: 'Peso', type: 'number', unit: 'kg' },
        { key: 'sterilizzato', label: 'Sterilizzato', type: 'boolean', default: false },
      ],
    },
    {
      key: 'vaccinazioni',
      label: 'Vaccinazione',
      labelPlural: 'Vaccinazioni',
      icon: 'Syringe',
      titleField: 'vaccino',
      statusField: 'stato',
      dateField: 'prossimoRichiamo',
      fields: [
        { key: 'vaccino', label: 'Vaccino', type: 'text', required: true, showInList: true },
        { key: 'animale', label: 'Animale', type: 'relation', relation: 'animali', required: true, showInList: true },
        { key: 'dataSomministrazione', label: 'Somministrato il', type: 'date', showInList: true },
        { key: 'prossimoRichiamo', label: 'Prossimo richiamo', type: 'date', required: true, showInList: true },
        { key: 'lotto', label: 'Lotto', type: 'text' },
        { key: 'stato', label: 'Stato', type: 'select', options: ['In regola', 'Da richiamare', 'Scaduta'], default: 'In regola', showInList: true },
      ],
    },
    {
      key: 'cartelle-cliniche',
      label: 'Cartella clinica',
      labelPlural: 'Cartelle cliniche',
      icon: 'HeartPulse',
      titleField: 'motivo',
      statusField: 'esito',
      dateField: 'data',
      fields: [
        { key: 'motivo', label: 'Motivo della visita', type: 'text', required: true, showInList: true },
        { key: 'animale', label: 'Animale', type: 'relation', relation: 'animali', required: true, showInList: true },
        { key: 'data', label: 'Data', type: 'date', required: true, showInList: true },
        { key: 'diagnosi', label: 'Diagnosi', type: 'textarea' },
        { key: 'terapia', label: 'Terapia prescritta', type: 'textarea' },
        { key: 'costo', label: 'Costo', type: 'money', showInList: true },
        { key: 'esito', label: 'Esito', type: 'select', options: ['Risolto', 'In terapia', 'Controllo richiesto', 'Ricovero'], default: 'In terapia', showInList: true },
      ],
    },
  ],

  coreEntities: {
    clienti: {
      label: 'Proprietario',
      labelPlural: 'Proprietari',
    },
  },

  agendaSources: [
    { entity: 'appuntamenti', dateField: 'data' },
    { entity: 'vaccinazioni', dateField: 'prossimoRichiamo' },
    { entity: 'cartelle-cliniche', dateField: 'data' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'appuntamenti' },
    { id: 'animali' },
    { id: 'vaccinazioni' },
    { id: 'cartelle-cliniche' },
    { id: 'clienti' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'app-oggi', title: 'Appuntamenti oggi', type: 'kpi', entity: 'appuntamenti', metric: 'count', filters: [{ field: 'data', op: 'today' }], icon: 'CalendarCheck' },
    { id: 'animali-tot', title: 'Animali in cura', type: 'kpi', entity: 'animali', metric: 'count', icon: 'PawPrint' },
    { id: 'richiami-30', title: 'Richiami entro 30 giorni', type: 'kpi', entity: 'vaccinazioni', metric: 'count', filters: [{ field: 'prossimoRichiamo', op: 'within', value: 30 }], icon: 'Syringe' },
    { id: 'incasso-visite', title: 'Incasso visite del mese', type: 'kpi', entity: 'cartelle-cliniche', metric: 'sum', field: 'costo', format: 'money', filters: [{ field: 'data', op: 'thisMonth' }], icon: 'Euro' },
    { id: 'prossimi-app', title: 'Prossimi appuntamenti', type: 'list', entity: 'appuntamenti', filters: [{ field: 'data', op: 'future' }], sortBy: 'data', limit: 6, span: 2 },
    { id: 'prossimi-richiami', title: 'Prossimi richiami vaccinali', type: 'list', entity: 'vaccinazioni', filters: [{ field: 'prossimoRichiamo', op: 'future' }], sortBy: 'prossimoRichiamo', limit: 6, span: 2 },
    { id: 'animali-specie', title: 'Animali per specie', type: 'pie', entity: 'animali', groupBy: 'specie', span: 2 },
    { id: 'cartelle-esito', title: 'Visite per esito', type: 'bar', entity: 'cartelle-cliniche', groupBy: 'esito', span: 2 },
  ],

  documents: [
    { id: 'fattura-visita', name: 'Fattura prestazioni veterinarie', kind: 'fattura', prefix: 'FT', vatRate: 22, defaultLines: [{ descrizione: 'Visita clinica', quantita: 1, prezzo: 50 }] },
    { id: 'preventivo-intervento', name: 'Preventivo intervento', kind: 'preventivo', prefix: 'PRV', vatRate: 22, defaultLines: [{ descrizione: 'Intervento chirurgico', quantita: 1, prezzo: 350 }] },
    { id: 'ricevuta', name: 'Ricevuta', kind: 'ricevuta', prefix: 'RIC', vatRate: 22 },
    { id: 'scheda-clinica', name: 'Scheda clinica', kind: 'scheda', prefix: 'SCH', vatRate: 22 },
  ],

  automations: [
    { id: 'richiamo-vaccino', name: 'Richiamo vaccino', description: 'Avvisa 14 giorni prima del richiamo vaccinale.', enabled: true, trigger: { type: 'date.within', entity: 'vaccinazioni', field: 'prossimoRichiamo', days: 14 }, action: { type: 'notify', message: 'Richiamo in arrivo: {{title}} il {{field:prossimoRichiamo}}', level: 'warning' } },
    { id: 'controllo-richiesto', name: 'Controllo richiesto', description: 'Notifica quando una cartella clinica richiede un controllo.', enabled: true, trigger: { type: 'field.equals', entity: 'cartelle-cliniche', field: 'esito', value: 'Controllo richiesto' }, action: { type: 'notify', message: 'Fissare controllo: {{title}}', level: 'info' } },
    { id: 'nuovo-animale', name: 'Nuovo animale', description: 'Notifica per ogni nuovo animale registrato.', enabled: false, trigger: { type: 'record.created', entity: 'animali' }, action: { type: 'notify', message: 'Nuovo paziente: {{title}}', level: 'success' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Luisa Ferrari', tipo: 'Privato', email: 'luisa.ferrari@example.com', telefono: '333 5001001', citta: 'Parma' },
      { id: 'c2', nome: 'Stefano Gatti', tipo: 'Privato', email: 'stefano.gatti@example.com', telefono: '347 5002002', citta: 'Parma' },
      { id: 'c3', nome: 'Maria Teresa Orlandi', tipo: 'Privato', telefono: '320 5003003', citta: 'Fidenza' },
      { id: 'c4', nome: 'Canile Municipale Parma', tipo: 'Azienda', email: 'canile@comune.example', telefono: '0521 330044', citta: 'Parma', piva: '00112233445' },
      { id: 'c5', nome: 'Riccardo Neri', tipo: 'Privato', email: 'riccardo.neri@example.com', telefono: '339 5005005', citta: 'Collecchio' },
    ],
    animali: [
      { id: 'an1', nome: 'Birba', proprietario: 'c1', specie: 'Cane', razza: 'Labrador', dataNascita: '2019-05-10', microchip: '380260000000001', peso: 29, sterilizzato: true },
      { id: 'an2', nome: 'Micio', proprietario: 'c2', specie: 'Gatto', razza: 'Europeo', dataNascita: '2021-02-18', microchip: '380260000000002', peso: 4.5, sterilizzato: true },
      { id: 'an3', nome: 'Rocky', proprietario: 'c3', specie: 'Cane', razza: 'Bassotto', dataNascita: '2016-09-01', microchip: '380260000000003', peso: 9, sterilizzato: false },
      { id: 'an4', nome: 'Nuvola', proprietario: 'c5', specie: 'Coniglio', razza: 'Ariete nano', dataNascita: '2023-03-22', peso: 1.8, sterilizzato: false },
      { id: 'an5', nome: 'Pepe', proprietario: 'c4', specie: 'Cane', razza: 'Meticcio', dataNascita: '2022-11-05', microchip: '380260000000005', peso: 18, sterilizzato: true },
      { id: 'an6', nome: 'Luna', proprietario: 'c1', specie: 'Gatto', razza: 'Siamese', dataNascita: '2020-07-14', microchip: '380260000000006', peso: 3.9, sterilizzato: true },
    ],
    vaccinazioni: [
      { id: 'v1', vaccino: 'Polivalente cane (DHPP)', animale: 'an1', dataSomministrazione: day(-350), prossimoRichiamo: day(15), lotto: 'L-2301', stato: 'Da richiamare' },
      { id: 'v2', vaccino: 'Trivalente felina', animale: 'an2', dataSomministrazione: day(-200), prossimoRichiamo: day(165), lotto: 'L-2418', stato: 'In regola' },
      { id: 'v3', vaccino: 'Antirabbica', animale: 'an3', dataSomministrazione: day(-380), prossimoRichiamo: day(-15), lotto: 'L-2205', stato: 'Scaduta' },
      { id: 'v4', vaccino: 'Leptospirosi', animale: 'an5', dataSomministrazione: day(-340), prossimoRichiamo: day(10), lotto: 'L-2377', stato: 'Da richiamare' },
      { id: 'v5', vaccino: 'Mixomatosi/VHD', animale: 'an4', dataSomministrazione: day(-150), prossimoRichiamo: day(215), lotto: 'L-2450', stato: 'In regola' },
      { id: 'v6', vaccino: 'Trivalente felina', animale: 'an6', dataSomministrazione: day(-335), prossimoRichiamo: day(28), lotto: 'L-2299', stato: 'Da richiamare' },
    ],
    'cartelle-cliniche': [
      { id: 'cc1', motivo: 'Controllo annuale e vaccino', animale: 'an1', data: day(-350), diagnosi: 'Animale in buona salute.', terapia: 'Nessuna', costo: 70, esito: 'Risolto' },
      { id: 'cc2', motivo: 'Otite esterna', animale: 'an3', data: day(-4), diagnosi: 'Otite batterica orecchio destro.', terapia: 'Gocce auricolari 10 giorni', costo: 85, esito: 'In terapia' },
      { id: 'cc3', motivo: 'Vomito ricorrente', animale: 'an2', data: day(-2), diagnosi: 'Gastrite lieve.', terapia: 'Dieta gastrointestinale 7 giorni', costo: 95, esito: 'Controllo richiesto' },
      { id: 'cc4', motivo: 'Sterilizzazione', animale: 'an6', data: day(-60), diagnosi: 'Intervento eseguito senza complicazioni.', costo: 210, esito: 'Risolto' },
      { id: 'cc5', motivo: 'Frattura zampa posteriore', animale: 'an5', data: day(-1), diagnosi: 'Frattura composta tibia.', terapia: 'Stabilizzazione e riposo assoluto', costo: 480, esito: 'Ricovero' },
      { id: 'cc6', motivo: 'Controllo dentale coniglio', animale: 'an4', data: day(-9), diagnosi: 'Usura incisivi regolare.', costo: 45, esito: 'Risolto' },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Controllo otite — Rocky', cliente: 'c3', data: at(0, '16:00'), durata: 20, operatore: 'Dott.ssa Bruni', stato: 'Confermato' },
      { id: 'a2', titolo: 'Controllo gastrite — Micio', cliente: 'c2', data: at(1, '10:30'), durata: 20, operatore: 'Dott. Santini', stato: 'Confermato' },
      { id: 'a3', titolo: 'Richiamo vaccino — Birba', cliente: 'c1', data: at(3, '17:00'), durata: 15, operatore: 'Dott.ssa Bruni', stato: 'In attesa' },
      { id: 'a4', titolo: 'Visita ortopedica — Pepe', cliente: 'c4', data: at(5, '09:00'), durata: 45, operatore: 'Dott. Santini', stato: 'Confermato' },
    ],
    documenti: [
      { id: 'd1', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura-visita', cliente: 'c3', data: day(-4), stato: 'Pagato', iva: 22, righe: [{ descrizione: 'Visita otologica', quantita: 1, prezzo: 50 }, { descrizione: 'Gocce auricolari', quantita: 1, prezzo: 35 }] },
      { id: 'd2', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-intervento', cliente: 'c4', data: day(-1), stato: 'Inviato', iva: 22, righe: [{ descrizione: 'Osteosintesi tibia', quantita: 1, prezzo: 850 }, { descrizione: 'Degenza 3 giorni', quantita: 3, prezzo: 40 }] },
      { id: 'd3', numero: 'RIC-2026-001', tipo: 'ricevuta', template: 'ricevuta', cliente: 'c1', data: day(-60), stato: 'Pagato', iva: 22, righe: [{ descrizione: 'Sterilizzazione gatta', quantita: 1, prezzo: 210 }] },
    ],
  }),
});
