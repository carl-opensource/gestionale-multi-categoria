/**
 * Motore Adaptive Sector Config.
 * Valuta le ADAPTIVE_RULES sugli eventi tracciati e produce suggerimenti (Adaptation)
 * con patch applicabili. Non contiene logica specifica di regole: solo interpretazione.
 */
import type { ResolvedConfig } from '@/core/config/resolve';
import type { PatchOp } from '@/core/config/overrides';
import type { Adaptation, TenantState } from '@/core/tenant/model';
import { ADAPTIVE_RULES, type AdaptiveRule, type RuleCondition } from './rules';
import { METRICS, type MetricContext } from './metrics';

type Vars = Record<string, string | number>;

const DAY = 86_400_000;

/** Sostituisce {{var}} e {{var|pct}} in tutte le stringhe di una struttura JSON. */
function interpolate<T>(value: T, vars: Vars): T {
  if (typeof value === 'string') {
    // stringa composta da una sola variabile numerica → restituisce il numero
    return value.replace(/\{\{(\w+)(\|pct)?\}\}/g, (_, k: string, pct?: string) => {
      const v = vars[k];
      if (v === undefined) return '';
      return pct ? `${Math.round(Number(v) * 100)}%` : String(v);
    }) as T;
  }
  if (Array.isArray(value)) return value.map((v) => interpolate(v, vars)) as T;
  if (value && typeof value === 'object')
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, interpolate(v, vars)])) as T;
  return value;
}

function compare(a: number, op: RuleCondition['op'], b: number) {
  switch (op) {
    case 'gt': return a > b;
    case 'gte': return a >= b;
    case 'lt': return a < b;
    case 'lte': return a <= b;
    case 'eq': return a === b;
  }
}

/** Genera le combinazioni di variabili per una regola forEach. */
function bindings(rule: AdaptiveRule, cfg: ResolvedConfig): Vars[] {
  const base: Vars = { sector: cfg.sector.name };
  const movable = cfg.menu.filter((m) => !m.locked);
  switch (rule.forEach) {
    case 'module':
      return movable.map((m) => ({ ...base, module: m.id, moduleLabel: m.label }));
    case 'entityModule':
      return movable
        .filter((m) => cfg.entities[m.id])
        .map((m) => ({ ...base, module: m.id, moduleLabel: m.label }));
    case 'entityField':
      return movable
        .filter((m) => cfg.entities[m.id])
        .flatMap((m) =>
          cfg.entities[m.id].fields
            .filter((f) => !f.showInList && f.type !== 'textarea')
            .map((f) => ({
              ...base,
              entity: m.id,
              moduleLabel: m.label,
              entityLabel: cfg.entities[m.id].labelPlural.toLowerCase(),
              field: f.key,
              fieldLabel: f.label,
            })),
        );
    default:
      return [base];
  }
}

/** Valuta tutte le regole e restituisce i NUOVI suggerimenti (non già proposti). */
export function evaluateRules(tenant: TenantState, cfg: ResolvedConfig, rules: AdaptiveRule[] = ADAPTIVE_RULES, now = Date.now()): Adaptation[] {
  const known = new Set(tenant.adaptations.map((a) => a.id));
  const out: Adaptation[] = [];
  for (const rule of rules) {
    const ctx: MetricContext = { tenant, cfg, since: now - rule.windowDays * DAY };
    const eventsInWindow = tenant.events.filter((e) => e.t >= ctx.since).length;
    if (eventsInWindow < rule.minEvents) continue;
    let produced = 0;
    for (const b of bindings(rule, cfg)) {
      if (rule.maxSuggestions && produced >= rule.maxSuggestions) break;
      const id = `${rule.id}:${b.module ?? b.entity ?? ''}${b.field ? '.' + b.field : ''}`;
      if (known.has(id)) continue;
      const vars: Vars = { ...b };
      const pass = rule.conditions.every((c) => {
        const params = interpolate(c.params ?? {}, vars);
        const measured = METRICS[c.metric](ctx, params);
        if (c.as) vars[c.as] = measured;
        return compare(measured, c.op, c.value);
      });
      if (!pass) continue;
      out.push({
        id,
        ruleId: rule.id,
        title: interpolate(rule.title, vars),
        message: interpolate(rule.message, vars),
        patch: interpolate<PatchOp[]>(rule.patch, vars),
        status: 'pending',
        createdAt: now,
      });
      produced++;
    }
  }
  return out;
}

