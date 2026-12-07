/**
 * Registrazione di tutti i moduli. Ogni modulo è caricato on-demand (next/dynamic):
 * il bundle iniziale contiene solo lo shell, i moduli arrivano quando servono.
 */
import dynamic from 'next/dynamic';
import { registerModule, ENTITY_MODULE_ID, type ModuleProps } from '@/core/modules/registry';
import { Loading } from '@/components/ui/states';

const lazy = (loader: () => Promise<{ default: React.ComponentType<ModuleProps> }>) =>
  dynamic(loader, { ssr: false, loading: () => <Loading /> });

registerModule({ id: 'dashboard', description: 'KPI e widget dinamici per settore', component: lazy(() => import('./dashboard/DashboardModule')) });
registerModule({ id: ENTITY_MODULE_ID, description: 'Gestione generica di un’entità di settore (elenco, schede, filtri)', component: lazy(() => import('./entity/EntityModule')) });
registerModule({ id: 'clienti', description: 'Anagrafica clienti/contatti condivisa', component: lazy(() => import('./entity/EntityModule')) });
registerModule({ id: 'appuntamenti', description: 'Elenco appuntamenti', component: lazy(() => import('./entity/EntityModule')) });
registerModule({ id: 'documenti', description: 'Preventivi, fatture, ricevute e altri documenti con PDF', component: lazy(() => import('./documenti/DocumentiModule')) });
registerModule({ id: 'agenda', description: 'Agenda settimanale di appuntamenti e scadenze', component: lazy(() => import('./agenda/AgendaModule')) });
registerModule({ id: 'report', description: 'Reportistica esportabile in PDF ed Excel', component: lazy(() => import('./report/ReportModule')) });
registerModule({ id: 'utenti', description: 'Utenti e ruoli', component: lazy(() => import('./utenti/UtentiModule')) });
registerModule({ id: 'impostazioni', description: 'Dati azienda, branding, cambio settore', component: lazy(() => import('./impostazioni/ImpostazioniModule')) });
registerModule({ id: 'configurazione', description: 'Open SectorConfig: esporta, importa, personalizza', component: lazy(() => import('./configurazione/ConfigurazioneModule')) });
registerModule({ id: 'adattamenti', description: 'Adaptive Sector Config: suggerimenti e log', component: lazy(() => import('./adattamenti/AdattamentiModule')) });
registerModule({ id: 'prenotazioni', description: 'Pagina pubblica di prenotazione e richieste dei clienti', component: lazy(() => import('./prenotazioni/PrenotazioniModule')) });
registerModule({ id: 'app', description: 'Installa l’app e invitala ai dipendenti', component: lazy(() => import('./app/AppModule')) });
registerModule({ id: 'abbonamento', description: 'Piano, prova gratuita e pagamento', component: lazy(() => import('./abbonamento/AbbonamentoModule')) });
