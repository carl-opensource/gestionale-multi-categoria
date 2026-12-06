import { defineSector } from '@/core/types';
import { at, day } from '../seed-helpers';

/**
 * 💇 Parrucchieri / Estetisti — appuntamenti, servizi, schede cliente e cassa.
 */
export default defineSector({
  id: 'parrucchieri',
  name: 'Parrucchieri / Estetisti',
  emoji: '💇',
  family: 'benessere-salute',
  description: 'Saloni, barbieri e centri estetici: agenda operatori, listino servizi, schede cliente e prima nota di cassa.',
  accent: '#db2777',

  entities: [
    {
      key: 'servizi',
      label: 'Servizio',
      labelPlural: 'Servizi',
      icon: 'Scissors',
      titleField: 'nome',
      fields: [
        { key: 'nome', label: 'Servizio', type: 'text', required: true, showInList: true },
        { key: 'categoria', label: 'Categoria', type: 'select', options: ['Taglio', 'Colore', 'Trattamenti', 'Estetica', 'Barba'], showInList: true },
        { key: 'durata', label: 'Durata', type: 'number', unit: 'min', default: 30, showInList: true },
        { key: 'prezzo', label: 'Prezzo', type: 'money', required: true, showInList: true },
        { key: 'descrizione', label: 'Descrizione', type: 'textarea' },
      ],
    },
    {
      key: 'schede-cliente',
      label: 'Scheda cliente',
      labelPlural: 'Schede cliente',
      icon: 'ClipboardList',
      titleField: 'titolo',
      dateField: 'ultimaVisita',
      fields: [
        { key: 'titolo', label: 'Scheda', type: 'text', required: true, showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti', required: true, showInList: true },
        { key: 'colore', label: 'Formula colore', type: 'textarea', placeholder: 'Es. 6.3 + 7.0 con ossigeno 20 vol…' },
        { key: 'trattamenti', label: 'Trattamenti abituali', type: 'textarea', showInList: true },
        { key: 'allergie', label: 'Allergie / intolleranze', type: 'text', showInList: true },
        { key: 'ultimaVisita', label: 'Ultima visita', type: 'date', showInList: true },
      ],
    },
    {
      key: 'cassa',
      label: 'Movimento di cassa',
      labelPlural: 'Cassa',
      icon: 'Wallet',
      titleField: 'descrizione',
      statusField: 'tipo',
      dateField: 'data',
      fields: [
        { key: 'descrizione', label: 'Descrizione', type: 'text', required: true, showInList: true },
        { key: 'data', label: 'Data e ora', type: 'datetime', required: true, showInList: true },
        { key: 'importo', label: 'Importo', type: 'money', required: true, showInList: true },
        { key: 'metodo', label: 'Metodo', type: 'select', options: ['Contanti', 'Carta', 'Satispay'], default: 'Carta', showInList: true },
        { key: 'cliente', label: 'Cliente', type: 'relation', relation: 'clienti' },
        { key: 'tipo', label: 'Tipo', type: 'select', options: ['Incasso', 'Spesa', 'Acconto'], default: 'Incasso', showInList: true },
      ],
    },
    {
      key: 'prodotti-salone',
      label: 'Prodotto',
      labelPlural: 'Prodotti',
      icon: 'SprayCan',
      titleField: 'nome',
      fields: [
        { key: 'nome', label: 'Prodotto', type: 'text', required: true, showInList: true },
        { key: 'marca', label: 'Marca', type: 'text', showInList: true },
        { key: 'categoria', label: 'Categoria', type: 'select', options: ['Shampoo', 'Colore', 'Styling', 'Cura', 'Estetica'], showInList: true },
        { key: 'quantita', label: 'Giacenza', type: 'number', unit: 'pz', showInList: true },
        { key: 'scortaMinima', label: 'Scorta minima', type: 'number', unit: 'pz' },
        { key: 'prezzo', label: 'Prezzo vendita', type: 'money' },
      ],
    },
  ],

  coreEntities: {
    appuntamenti: {
      extraFields: [
        { key: 'servizio', label: 'Servizio', type: 'relation', relation: 'servizi', showInList: true },
      ],
    },
  },

  agendaSources: [
    { entity: 'appuntamenti', dateField: 'data' },
    { entity: 'cassa', dateField: 'data' },
  ],

  menu: [
    { id: 'dashboard' },
    { id: 'appuntamenti', label: 'Agenda operatori' },
    { id: 'servizi', label: 'Listino servizi' },
    { id: 'schede-cliente' },
    { id: 'cassa' },
    { id: 'prodotti-salone' },
    { id: 'clienti' },
    { id: 'documenti' },
    { id: 'agenda' },
    { id: 'report' },
  ],

  dashboard: [
    { id: 'app-oggi', title: 'Appuntamenti oggi', type: 'kpi', entity: 'appuntamenti', metric: 'count', filters: [{ field: 'data', op: 'today' }], icon: 'CalendarCheck' },
    { id: 'incasso-mese', title: 'Incassi del mese', type: 'kpi', entity: 'cassa', metric: 'sum', field: 'importo', format: 'money', filters: [{ field: 'data', op: 'thisMonth' }, { field: 'tipo', op: 'eq', value: 'Incasso' }], icon: 'Euro' },
    { id: 'clienti-tot', title: 'Clienti in anagrafica', type: 'kpi', entity: 'clienti', metric: 'count', icon: 'Users' },
    { id: 'servizi-tot', title: 'Servizi a listino', type: 'kpi', entity: 'servizi', metric: 'count', icon: 'Scissors' },
    { id: 'prossimi-app', title: 'Prossimi appuntamenti', type: 'list', entity: 'appuntamenti', filters: [{ field: 'data', op: 'future' }], sortBy: 'data', limit: 6, span: 2 },
    { id: 'servizi-categoria', title: 'Servizi per categoria', type: 'pie', entity: 'servizi', groupBy: 'categoria', span: 2 },
    { id: 'cassa-metodo', title: 'Movimenti per metodo di pagamento', type: 'bar', entity: 'cassa', groupBy: 'metodo', span: 2 },
    { id: 'ultimi-incassi', title: 'Ultimi movimenti di cassa', type: 'list', entity: 'cassa', sortBy: '-data', limit: 6, span: 2 },
  ],

  documents: [
    { id: 'ricevuta', name: 'Ricevuta servizi', kind: 'ricevuta', prefix: 'RIC', vatRate: 22, defaultLines: [{ descrizione: 'Taglio e piega', quantita: 1, prezzo: 35 }] },
    { id: 'fattura', name: 'Fattura', kind: 'fattura', prefix: 'FT', vatRate: 22 },
    { id: 'preventivo-sposa', name: 'Preventivo acconciatura sposa', kind: 'preventivo', prefix: 'PRV', vatRate: 22, defaultLines: [{ descrizione: 'Prova acconciatura', quantita: 1, prezzo: 60 }, { descrizione: 'Acconciatura sposa', quantita: 1, prezzo: 150 }] },
  ],

  automations: [
    { id: 'scorta-prodotti', name: 'Scorta prodotti bassa', description: 'Avvisa quando un prodotto scende sotto la scorta minima.', enabled: true, trigger: { type: 'threshold.below', entity: 'prodotti-salone', field: 'quantita', thresholdField: 'scortaMinima' }, action: { type: 'notify', message: 'Riordinare: {{title}}', level: 'warning' } },
    { id: 'richiamo-clienti', name: 'Richiamo clienti inattivi', description: 'Promemoria per schede la cui ultima visita risale a oltre 60 giorni fa.', enabled: true, trigger: { type: 'record.stale', entity: 'schede-cliente', dateField: 'ultimaVisita', days: 60 }, action: { type: 'notify', message: 'Cliente da richiamare: {{title}}', level: 'info' } },
    { id: 'nuovo-appuntamento', name: 'Nuovo appuntamento', description: 'Notifica per ogni nuovo appuntamento inserito.', enabled: false, trigger: { type: 'record.created', entity: 'appuntamenti' }, action: { type: 'notify', message: 'Nuovo appuntamento: {{title}}', level: 'info' } },
  ],

  seed: () => ({
    clienti: [
      { id: 'c1', nome: 'Sara Moretti', tipo: 'Privato', email: 'sara.moretti@example.com', telefono: '333 4455667', citta: 'Torino' },
      { id: 'c2', nome: 'Elena Galli', tipo: 'Privato', email: 'elena.galli@example.com', telefono: '347 1122334', citta: 'Torino' },
      { id: 'c3', nome: 'Davide Ricci', tipo: 'Privato', telefono: '328 7788990', citta: 'Moncalieri' },
      { id: 'c4', nome: 'Hotel Aurora', tipo: 'Azienda', email: 'reception@hotelaurora.example', telefono: '011 5556677', citta: 'Torino', piva: '09876543210' },
      { id: 'c5', nome: 'Chiara Neri', tipo: 'Privato', email: 'chiara.neri@example.com', telefono: '339 2233445', citta: 'Torino' },
    ],
    servizi: [
      { id: 's1', nome: 'Taglio donna', categoria: 'Taglio', durata: 45, prezzo: 35 },
      { id: 's2', nome: 'Taglio uomo', categoria: 'Taglio', durata: 30, prezzo: 18 },
      { id: 's3', nome: 'Piega', categoria: 'Taglio', durata: 30, prezzo: 20 },
      { id: 's4', nome: 'Colore radici', categoria: 'Colore', durata: 75, prezzo: 55 },
      { id: 's5', nome: 'Meches / Balayage', categoria: 'Colore', durata: 150, prezzo: 120, descrizione: 'Include tonalizzazione e piega.' },
      { id: 's6', nome: 'Trattamento ristrutturante', categoria: 'Trattamenti', durata: 40, prezzo: 30 },
      { id: 's7', nome: 'Manicure', categoria: 'Estetica', durata: 45, prezzo: 25 },
      { id: 's8', nome: 'Rifinitura barba', categoria: 'Barba', durata: 20, prezzo: 12 },
    ],
    'schede-cliente': [
      { id: 'k1', titolo: 'Scheda Sara Moretti', cliente: 'c1', colore: '7.3 + 8.0, ossigeno 20 vol, 35 min', trattamenti: 'Ristrutturante ogni 6 settimane', allergie: 'Nessuna', ultimaVisita: day(-12) },
      { id: 'k2', titolo: 'Scheda Elena Galli', cliente: 'c2', colore: 'Balayage miele, tonalizzante 9.13', trattamenti: 'Piega e maschera idratante', allergie: 'Ammoniaca', ultimaVisita: day(-30) },
      { id: 'k3', titolo: 'Scheda Davide Ricci', cliente: 'c3', trattamenti: 'Taglio sfumato + barba', allergie: 'Nessuna', ultimaVisita: day(-75) },
      { id: 'k4', titolo: 'Scheda Chiara Neri', cliente: 'c5', colore: '5.0 copertura bianchi 30%', trattamenti: 'Colore radici mensile', allergie: 'Nichel', ultimaVisita: day(-5) },
      { id: 'k5', titolo: 'Scheda Hotel Aurora (ospiti)', cliente: 'c4', trattamenti: 'Servizi su convenzione', ultimaVisita: day(-90) },
    ],
    cassa: [
      { id: 'm1', descrizione: 'Taglio + piega — Moretti', data: at(0, '09:50'), importo: 55, metodo: 'Carta', cliente: 'c1', tipo: 'Incasso' },
      { id: 'm2', descrizione: 'Manicure — Neri', data: at(0, '10:45'), importo: 25, metodo: 'Satispay', cliente: 'c5', tipo: 'Incasso' },
      { id: 'm3', descrizione: 'Taglio uomo — Ricci', data: at(-1, '17:30'), importo: 18, metodo: 'Contanti', cliente: 'c3', tipo: 'Incasso' },
      { id: 'm4', descrizione: 'Balayage — Galli', data: at(-2, '16:00'), importo: 120, metodo: 'Carta', cliente: 'c2', tipo: 'Incasso' },
      { id: 'm5', descrizione: 'Acquisto prodotti colore', data: at(-3, '11:00'), importo: 210, metodo: 'Carta', tipo: 'Spesa' },
      { id: 'm6', descrizione: 'Acconto acconciatura sposa', data: at(-4, '15:00'), importo: 80, metodo: 'Contanti', tipo: 'Acconto' },
    ],
    'prodotti-salone': [
      { id: 'r1', nome: 'Shampoo ristrutturante 1L', marca: 'Alfaparf', categoria: 'Shampoo', quantita: 3, scortaMinima: 4, prezzo: 18 },
      { id: 'r2', nome: 'Colore 7.3', marca: 'Wella', categoria: 'Colore', quantita: 12, scortaMinima: 6, prezzo: 9 },
      { id: 'r3', nome: 'Lacca strong', marca: 'Kérastase', categoria: 'Styling', quantita: 8, scortaMinima: 3, prezzo: 22 },
      { id: 'r4', nome: 'Maschera nutriente', marca: 'Davines', categoria: 'Cura', quantita: 2, scortaMinima: 3, prezzo: 26 },
      { id: 'r5', nome: 'Smalto gel', marca: 'OPI', categoria: 'Estetica', quantita: 15, scortaMinima: 5, prezzo: 14 },
    ],
    appuntamenti: [
      { id: 'a1', titolo: 'Taglio donna — Moretti', cliente: 'c1', servizio: 's1', data: at(0, '09:00'), durata: 45, operatore: 'Giulia', stato: 'Completato' },
      { id: 'a2', titolo: 'Manicure — Neri', cliente: 'c5', servizio: 's7', data: at(0, '10:00'), durata: 45, operatore: 'Martina', stato: 'Completato' },
      { id: 'a3', titolo: 'Colore radici — Galli', cliente: 'c2', servizio: 's4', data: at(0, '11:00'), durata: 75, operatore: 'Giulia', stato: 'Confermato' },
      { id: 'a4', titolo: 'Taglio uomo + barba — Ricci', cliente: 'c3', servizio: 's2', data: at(0, '12:30'), durata: 30, operatore: 'Marco', stato: 'Confermato' },
      { id: 'a5', titolo: 'Balayage — Neri', cliente: 'c5', servizio: 's5', data: at(0, '14:30'), durata: 150, operatore: 'Giulia', stato: 'Confermato' },
      { id: 'a6', titolo: 'Piega — Moretti', cliente: 'c1', servizio: 's3', data: at(0, '16:00'), durata: 30, operatore: 'Martina', stato: 'In attesa' },
      { id: 'a7', titolo: 'Rifinitura barba — Ricci', cliente: 'c3', servizio: 's8', data: at(0, '17:30'), durata: 20, operatore: 'Marco', stato: 'Confermato' },
      { id: 'a8', titolo: 'Trattamento ristrutturante — Galli', cliente: 'c2', servizio: 's6', data: at(2, '10:00'), durata: 40, operatore: 'Martina', stato: 'Confermato' },
    ],
    documenti: [
      { id: 'd1', numero: 'RIC-2026-001', tipo: 'ricevuta', template: 'ricevuta', cliente: 'c1', data: day(0), stato: 'Pagato', iva: 22, righe: [{ descrizione: 'Taglio donna', quantita: 1, prezzo: 35 }, { descrizione: 'Piega', quantita: 1, prezzo: 20 }] },
      { id: 'd2', numero: 'PRV-2026-001', tipo: 'preventivo', template: 'preventivo-sposa', cliente: 'c2', data: day(-8), stato: 'Accettato', iva: 22, righe: [{ descrizione: 'Prova acconciatura', quantita: 1, prezzo: 60 }, { descrizione: 'Acconciatura sposa', quantita: 1, prezzo: 150 }] },
      { id: 'd3', numero: 'FT-2026-001', tipo: 'fattura', template: 'fattura', cliente: 'c4', data: day(-15), stato: 'Inviato', iva: 22, righe: [{ descrizione: 'Servizi ospiti convenzione', quantita: 6, prezzo: 30 }] },
    ],
  }),
});
