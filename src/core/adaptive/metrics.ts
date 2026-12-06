/**
 * Metriche calcolabili dal motore adattivo.
 * Ogni metrica è una funzione pura (tenant, config, finestra, parametri) → numero.
 * Aggiungere una metrica = aggiungere una voce a METRICS; le regole la usano per nome.
 */
import type { FilterDef } from '@/core/types';
import type { ResolvedConfig } from '@/core/config/resolve';
import type { TenantState, UsageEventType } from '@/core/tenant/model';
import { applyFilters } from '@/core/query';

export interface MetricContext {
  tenant: TenantState;
  cfg: ResolvedConfig;
  /** timestamp di inizio finestra */
  since: number;
}

type Params = Record<string, unknown>;
type MetricFn = (ctx: MetricContext, p: Params) => number;

const eventsIn = (ctx: MetricContext) => ctx.tenant.events.filter((e) => e.t >= ctx.since);

export const METRICS = {
  /** numero di eventi di un tipo (opz. su un target) nella finestra */
  'events.count': (ctx, p) =>
    eventsIn(ctx).filter((e) => e.type === (p.type as UsageEventType) && (p.target === undefined || e.target === p.target)).length,

  /** quota di aperture del modulo sul totale delle aperture (0-1) */
  'module.share': (ctx, p) => {
    const opens = eventsIn(ctx).filter((e) => e.type === 'module.open' && e.target !== 'dashboard');
    if (!opens.length) return 0;
    return opens.filter((e) => e.target === p.module).length / opens.length;
  },

  /** posizione nel menu (0 = dashboard, 1 = prima voce dopo la dashboard) */
  'module.rank': (ctx, p) => ctx.cfg.menu.findIndex((m) => m.id === p.module),

  /** numero di record di un'entità che soddisfano i filtri */
  'records.count': (ctx, p) => applyFilters(ctx.tenant.records[p.entity as string] ?? [], (p.filters as FilterDef[]) ?? []).length,

  /** quota di creazioni dell'entità in cui il campo è stato compilato (da eventi) */
  'field.fillRate': (ctx, p) => {
    const ev = eventsIn(ctx);
    const created = ev.filter((e) => e.type === 'record.create' && e.target === p.entity).length;
    if (!created) return 0;
    const filled = ev.filter((e) => e.type === 'field.filled' && e.target === `${p.entity}.${p.field}`).length;
    return Math.min(1, filled / created);
  },

  /** 1 se la dashboard contiene già un widget sull'entità */
  'dashboard.hasEntity': (ctx, p) => (ctx.cfg.dashboard.some((w) => w.entity === p.entity) ? 1 : 0),

  /** 1 se l'automazione è attiva */
  'automation.enabled': (ctx, p) => (ctx.cfg.automations.some((a) => a.id === p.id && a.enabled) ? 1 : 0),
} satisfies Record<string, MetricFn>;

export type MetricId = keyof typeof METRICS;
