/**
 * Regole del motore Adaptive Sector Config — SOLO DATI, nessuna logica.
 *
 * Una regola dice: "SE (tutte le condizioni) nella finestra di N giorni, con almeno
 * M eventi registrati, ALLORA suggerisci queste PatchOp".
 * `forEach` ripete la regola per ogni modulo / campo, legando le variabili
 * {{module}}, {{moduleLabel}}, {{entity}}, {{entityLabel}}, {{field}}, {{fieldLabel}}.
 * Le condizioni con `as` espongono il valore misurato come variabile ({{nome}},
 * {{nome|pct}} per percentuale) utilizzabile in messaggio e patch.
 *
 * Le regole sono serializzabili: si possono caricare da JSON o estendere per settore.
 */
import type { PatchOp } from '@/core/config/overrides';
import type { MetricId } from './metrics';

export interface RuleCondition {
  metric: MetricId;
  params?: Record<string, unknown>;
  op: 'gt' | 'gte' | 'lt' | 'lte' | 'eq';
  value: number;
  /** nome variabile con cui esporre il valore misurato */
  as?: string;
}

export interface AdaptiveRule {
  id: string;
  title: string;
  message: string;
  windowDays: number;
  /** eventi minimi nella finestra prima di valutare (evita suggerimenti prematuri) */
  minEvents: number;
  forEach?: 'module' | 'entityModule' | 'entityField';
  conditions: RuleCondition[];
  patch: PatchOp[];
  /** massimo suggerimenti per esecuzione (per regole forEach) */
  maxSuggestions?: number;
}

export const ADAPTIVE_RULES: AdaptiveRule[] = [
  {
    id: 'preventivi-follow-up',
    title: 'Promemoria follow-up preventivi',
    message:
      'Hai creato {{preventivi}} preventivi ma nessuno è stato convertito in fattura. Vuoi attivare il promemoria automatico di follow-up dopo 7 giorni?',
    windowDays: 90,
    minEvents: 0,
    conditions: [
      { metric: 'records.count', params: { entity: 'documenti', filters: [{ field: 'tipo', op: 'eq', value: 'preventivo' }] }, op: 'gte', value: 8, as: 'preventivi' },
      { metric: 'records.count', params: { entity: 'documenti', filters: [{ field: 'convertedFrom', op: 'notEmpty' }] }, op: 'eq', value: 0 },
      { metric: 'automation.enabled', params: { id: 'auto-follow-up-preventivi' }, op: 'eq', value: 0 },
    ],
    patch: [
      {
        op: 'addAutomation',
        automation: {
          id: 'auto-follow-up-preventivi',
          name: 'Follow-up preventivi',
          description: 'Ricorda di ricontattare il cliente se un preventivo inviato non ha risposta dopo 7 giorni.',
          enabled: true,
          trigger: {
            type: 'record.stale',
            entity: 'documenti',
            dateField: 'data',
            days: 7,
            filters: [
              { field: 'tipo', op: 'eq', value: 'preventivo' },
              { field: 'stato', op: 'eq', value: 'Inviato' },
            ],
          },
          action: { type: 'notify', message: 'Follow-up: il preventivo {{title}} del {{field:data}} è senza risposta', level: 'warning' },
        },
      },
    ],
  },
  {
    id: 'modulo-prevalente',
    title: 'Modulo più usato in cima',
    message:
      'Il tuo settore è {{sector}}, ma il {{share|pct}} del tuo tempo è nel modulo {{moduleLabel}}. Vuoi spostarlo in cima al menu e attivare i suoi avvisi automatici?',
    windowDays: 30,
    minEvents: 20,
    forEach: 'module',
    conditions: [
      { metric: 'module.share', params: { module: '{{module}}' }, op: 'gte', value: 0.4, as: 'share' },
      { metric: 'module.rank', params: { module: '{{module}}' }, op: 'gt', value: 1 },
    ],
    patch: [
      { op: 'moveToTop', module: '{{module}}' },
      { op: 'enableAutomationsFor', entity: '{{module}}' },
    ],
    maxSuggestions: 1,
  },
  {
    id: 'campo-sempre-compilato',
    title: 'Campo sempre compilato in elenco',
    message:
      'Quando inserisci un record in «{{moduleLabel}}» compili il campo «{{fieldLabel}}» nel {{fill|pct}} dei casi. Vuoi mostrarlo come colonna nell’elenco?',
    windowDays: 30,
    minEvents: 10,
    forEach: 'entityField',
    conditions: [
      { metric: 'events.count', params: { type: 'record.create', target: '{{entity}}' }, op: 'gte', value: 5 },
      { metric: 'field.fillRate', params: { entity: '{{entity}}', field: '{{field}}' }, op: 'gte', value: 0.9, as: 'fill' },
    ],
    patch: [{ op: 'showInList', entity: '{{entity}}', field: '{{field}}' }],
    maxSuggestions: 2,
  },
  {
    id: 'kpi-entita-attiva',
    title: 'Nuovo indicatore in dashboard',
    message:
      'Hai inserito {{created}} record in {{moduleLabel}} nell’ultimo mese, ma la dashboard non li mostra. Vuoi aggiungere un indicatore?',
    windowDays: 30,
    minEvents: 10,
    forEach: 'entityModule',
    conditions: [
      { metric: 'events.count', params: { type: 'record.create', target: '{{module}}' }, op: 'gte', value: 10, as: 'created' },
      { metric: 'dashboard.hasEntity', params: { entity: '{{module}}' }, op: 'eq', value: 0 },
    ],
    patch: [
      { op: 'addWidget', widget: { id: 'auto-kpi-{{module}}', title: '{{moduleLabel}} totali', type: 'kpi', entity: '{{module}}', metric: 'count', icon: 'TrendingUp', span: 1 } },
    ],
    maxSuggestions: 1,
  },
  {
    id: 'modulo-inutilizzato',
    title: 'Semplifica il menu',
    message:
      'Il modulo {{moduleLabel}} non è stato aperto negli ultimi 30 giorni. Vuoi nasconderlo dal menu? Potrai riattivarlo da «La mia configurazione».',
    windowDays: 30,
    minEvents: 60,
    forEach: 'module',
    conditions: [{ metric: 'events.count', params: { type: 'module.open', target: '{{module}}' }, op: 'eq', value: 0 }],
    patch: [{ op: 'disableModule', module: '{{module}}' }],
    maxSuggestions: 1,
  },
];
