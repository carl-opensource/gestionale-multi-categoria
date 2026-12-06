/**
 * Open SectorConfig — configurazione portabile.
 *
 * Formato file `.gmc.json` (schemaVersion 1). Contiene SOLO configurazione:
 * moduli e ordine, etichette, campi personalizzati, colonne elenco, layout dashboard,
 * automazioni. MAI dati di clienti o record di business.
 * Schema JSON pubblico: /schema/sector-config.schema.json
 */
import { z } from 'zod';
import type { ResolvedConfig } from './resolve';
import type { ConfigOverrides } from './overrides';
import type { AutomationDef, FieldDef, WidgetDef } from '@/core/types';

export const PORTABLE_KIND = 'gmc-sector-config';
export const PORTABLE_SCHEMA_VERSION = 1;

const filterSchema = z.object({
  field: z.string(),
  op: z.enum(['eq', 'neq', 'gt', 'gte', 'lt', 'lte', 'today', 'thisWeek', 'thisMonth', 'past', 'future', 'within', 'empty', 'notEmpty']),
  value: z.union([z.string(), z.number(), z.boolean()]).optional(),
});

const fieldSchema = z.object({
  key: z.string().regex(/^[a-zA-Z][\w]*$/, 'chiave campo non valida'),
  label: z.string().min(1),
  type: z.enum(['text', 'textarea', 'number', 'money', 'date', 'datetime', 'time', 'select', 'boolean', 'relation', 'email', 'phone']),
  required: z.boolean().optional(),
  options: z.array(z.string()).optional(),
  relation: z.string().optional(),
  showInList: z.boolean().optional(),
  placeholder: z.string().optional(),
  default: z.union([z.string(), z.number(), z.boolean()]).optional(),
  unit: z.string().optional(),
});

const widgetSchema = z.object({
  id: z.string(),
  title: z.string(),
  type: z.enum(['kpi', 'list', 'bar', 'pie', 'progress']),
  entity: z.string(),
  metric: z.enum(['count', 'sum', 'avg']).optional(),
  field: z.string().optional(),
  filters: z.array(filterSchema).optional(),
  format: z.enum(['number', 'money', 'percent']).optional(),
  groupBy: z.string().optional(),
  limit: z.number().int().positive().optional(),
  sortBy: z.string().optional(),
  span: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]).optional(),
  icon: z.string().optional(),
});

const triggerSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('record.created'), entity: z.string() }),
  z.object({ type: z.literal('field.equals'), entity: z.string(), field: z.string(), value: z.union([z.string(), z.number(), z.boolean()]) }),
  z.object({ type: z.literal('date.within'), entity: z.string(), field: z.string(), days: z.number(), filters: z.array(filterSchema).optional() }),
  z.object({ type: z.literal('threshold.below'), entity: z.string(), field: z.string(), value: z.number().optional(), thresholdField: z.string().optional() }),
  z.object({ type: z.literal('record.stale'), entity: z.string(), dateField: z.string(), days: z.number(), filters: z.array(filterSchema).optional() }),
]);

const automationSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  enabled: z.boolean(),
  trigger: triggerSchema,
  action: z.object({ type: z.literal('notify'), message: z.string(), level: z.enum(['info', 'warning', 'success']).optional() }),
});

export const portableConfigSchema = z.object({
  $schema: z.string().optional(),
  kind: z.literal(PORTABLE_KIND),
  schemaVersion: z.literal(PORTABLE_SCHEMA_VERSION),
  sectorId: z.string(),
  name: z.string().optional(),
  exportedAt: z.string().optional(),
  modules: z.array(z.object({ id: z.string(), enabled: z.boolean(), label: z.string().optional() })),
  customFields: z.record(z.array(fieldSchema)).default({}),
  listFields: z.record(z.array(z.string())).default({}),
  dashboard: z.array(widgetSchema),
  automations: z.array(automationSchema),
});

export type PortableConfig = z.infer<typeof portableConfigSchema>;

/** Esporta la configurazione effettiva corrente (senza dati). */
export function exportConfig(cfg: ResolvedConfig, ov: ConfigOverrides, companyName?: string): PortableConfig {
  return {
    $schema: 'https://carl-opensource.github.io/gestionale-multi-categoria/schema/sector-config.schema.json',
    kind: PORTABLE_KIND,
    schemaVersion: PORTABLE_SCHEMA_VERSION,
    sectorId: cfg.sector.id,
    name: companyName ? `Configurazione ${cfg.sector.name} — ${companyName}` : `Configurazione ${cfg.sector.name}`,
    exportedAt: new Date().toISOString(),
    modules: cfg.modules.map((m) => ({ id: m.id, enabled: m.enabled, ...(ov.labels?.[m.id] ? { label: ov.labels[m.id] } : {}) })),
    customFields: ov.customFields ?? {},
    listFields: ov.listFields ?? {},
    dashboard: cfg.dashboard,
    automations: cfg.automations,
  };
}

export interface ImportResult {
  ok: boolean;
  errors: string[];
  warnings: string[];
  config?: PortableConfig;
  overrides?: ConfigOverrides;
  diff?: string[];
}

/**
 * Valida un file importato e lo converte in ConfigOverrides per il settore corrente.
 * Riferimenti a entità/moduli inesistenti vengono scartati con un avviso.
 */
export function importConfig(raw: unknown, cfg: ResolvedConfig): ImportResult {
  const parsed = portableConfigSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      warnings: [],
      errors: parsed.error.issues.slice(0, 8).map((i) => `${i.path.join('.') || '(radice)'}: ${i.message}`),
    };
  }
  const pc = parsed.data;
  const warnings: string[] = [];
  if (pc.sectorId !== cfg.sector.id)
    warnings.push(`Il file è per il settore «${pc.sectorId}», la tua azienda è «${cfg.sector.id}»: verrà applicata solo la parte compatibile.`);

  const moduleIds = new Set(cfg.modules.map((m) => m.id));
  const entityKeys = new Set(Object.keys(cfg.entities));
  const modules = pc.modules.filter((m) => {
    const ok = moduleIds.has(m.id);
    if (!ok) warnings.push(`Modulo sconosciuto ignorato: ${m.id}`);
    return ok;
  });
  const keepEntity = (e: string, what: string) => {
    const ok = entityKeys.has(e);
    if (!ok) warnings.push(`${what} su entità sconosciuta ignorato: ${e}`);
    return ok;
  };
  const customFields = Object.fromEntries(Object.entries(pc.customFields).filter(([e]) => keepEntity(e, 'Campo personalizzato'))) as Record<string, FieldDef[]>;
  const listFields = Object.fromEntries(Object.entries(pc.listFields).filter(([e]) => keepEntity(e, 'Colonna elenco')));
  const dashboard = pc.dashboard.filter((w) => keepEntity(w.entity, `Widget «${w.title}»`)) as WidgetDef[];
  const automations = pc.automations.filter((a) => keepEntity(a.trigger.entity, `Automazione «${a.name}»`)) as AutomationDef[];

  const sectorAutoIds = new Set(cfg.sector.automations.map((a) => a.id));
  const overrides: ConfigOverrides = {
    menuOrder: modules.map((m) => m.id),
    disabledModules: modules.filter((m) => !m.enabled).map((m) => m.id),
    enabledModules: modules.filter((m) => m.enabled).map((m) => m.id),
    labels: Object.fromEntries(modules.filter((m) => m.label).map((m) => [m.id, m.label as string])),
    customFields,
    listFields,
    dashboard,
    automations: Object.fromEntries(automations.map((a) => [a.id, a.enabled])),
    extraAutomations: automations.filter((a) => !sectorAutoIds.has(a.id)),
  };

  // Diff leggibile per l'anteprima
  const diff: string[] = [];
  const before = new Map(cfg.modules.map((m) => [m.id, m.enabled]));
  for (const m of modules) if (before.get(m.id) !== m.enabled) diff.push(`${m.enabled ? 'Attiva' : 'Disattiva'} modulo ${m.id}`);
  const nCustom = Object.values(customFields).flat().length;
  if (nCustom) diff.push(`${nCustom} campi personalizzati`);
  if (JSON.stringify(dashboard.map((w) => w.id)) !== JSON.stringify(cfg.dashboard.map((w) => w.id))) diff.push(`Dashboard: ${dashboard.length} widget`);
  const autoOn = automations.filter((a) => a.enabled).length;
  diff.push(`Automazioni attive: ${autoOn}/${automations.length}`);
  if (overrides.menuOrder?.join() !== cfg.modules.map((m) => m.id).join()) diff.push('Nuovo ordine del menu');

  return { ok: true, errors: [], warnings, config: pc, overrides, diff };
}
