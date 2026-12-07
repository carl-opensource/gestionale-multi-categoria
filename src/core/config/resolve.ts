/**
 * resolveConfig: SectorConfig (default) + ConfigOverrides (utente) → ResolvedConfig.
 * È l'UNICO punto in cui la configurazione effettiva viene calcolata: menu, entità,
 * dashboard e automazioni dell'app derivano tutti da qui.
 */
import type { AutomationDef, EntityDef, FieldDef, SectorConfig, WidgetDef, DocTemplate } from '@/core/types';
import type { IconName } from '@/lib/icons';
import { CORE_ENTITIES, CORE_ENTITY_KEYS } from './core-entities';
import type { ConfigOverrides, PatchOp } from './overrides';

export interface ResolvedModule {
  id: string;
  label: string;
  icon: IconName;
  kind: 'core' | 'entity' | 'system';
  enabled: boolean;
  /** il modulo non può essere disattivato */
  locked?: boolean;
  /** presente nel menu di default del settore */
  defaultOn: boolean;
}

export interface ResolvedConfig {
  sector: SectorConfig;
  entities: Record<string, EntityDef>;
  /** tutti i moduli (core + entità) ordinati, attivi e non */
  modules: ResolvedModule[];
  /** moduli attivi in ordine di menu */
  menu: ResolvedModule[];
  /** voci di sistema (sempre presenti) */
  system: ResolvedModule[];
  dashboard: WidgetDef[];
  automations: AutomationDef[];
  documents: DocTemplate[];
  agendaSources: SectorConfig['agendaSources'];
}

/** Moduli core non-entità: id → meta */
const CORE_MODULES: Record<string, { label: string; icon: IconName; locked?: boolean }> = {
  dashboard: { label: 'Dashboard', icon: 'LayoutDashboard', locked: true },
  agenda: { label: 'Agenda', icon: 'CalendarDays' },
  report: { label: 'Report', icon: 'ChartColumn' },
};

const SYSTEM_MODULES: ResolvedModule[] = [
  { id: 'prenotazioni', label: 'Prenotazioni online', icon: 'CalendarPlus', kind: 'system', enabled: true, locked: true, defaultOn: true },
  { id: 'app', label: 'App e dipendenti', icon: 'Smartphone', kind: 'system', enabled: true, locked: true, defaultOn: true },
  { id: 'adattamenti', label: 'Adattamenti', icon: 'Sparkles', kind: 'system', enabled: true, locked: true, defaultOn: true },
  { id: 'configurazione', label: 'La mia configurazione', icon: 'SlidersHorizontal', kind: 'system', enabled: true, locked: true, defaultOn: true },
  { id: 'utenti', label: 'Utenti e ruoli', icon: 'UserCog', kind: 'system', enabled: true, locked: true, defaultOn: true },
  { id: 'impostazioni', label: 'Impostazioni', icon: 'Settings', kind: 'system', enabled: true, locked: true, defaultOn: true },
  { id: 'abbonamento', label: 'Abbonamento', icon: 'CreditCard', kind: 'system', enabled: true, locked: true, defaultOn: true },
];

export const SYSTEM_MODULE_IDS = SYSTEM_MODULES.map((m) => m.id);
export const CORE_MODULE_IDS = [...Object.keys(CORE_MODULES), ...CORE_ENTITY_KEYS];

function mergeFields(base: FieldDef[], extra: FieldDef[] = []): FieldDef[] {
  const keys = new Set(base.map((f) => f.key));
  return [...base, ...extra.filter((f) => !keys.has(f.key))];
}

export function resolveConfig(sector: SectorConfig, ov: ConfigOverrides = {}): ResolvedConfig {
  // 1. Entità: core (rinominate/estese dal settore) + specifiche + campi custom
  const entities: Record<string, EntityDef> = {};
  for (const key of CORE_ENTITY_KEYS) {
    const base = CORE_ENTITIES[key];
    const o = sector.coreEntities?.[key];
    entities[key] = {
      ...base,
      label: o?.label ?? base.label,
      labelPlural: o?.labelPlural ?? base.labelPlural,
      fields: mergeFields(base.fields, o?.extraFields),
    };
  }
  for (const e of sector.entities) entities[e.key] = { ...e, fields: [...e.fields] };
  for (const [key, ent] of Object.entries(entities)) {
    const custom = ov.customFields?.[key];
    const forced = new Set(ov.listFields?.[key] ?? []);
    entities[key] = {
      ...ent,
      fields: mergeFields(ent.fields, custom).map((f) => (forced.has(f.key) ? { ...f, showInList: true } : f)),
    };
  }

  // 2. Moduli: menu di settore + tutti i moduli disponibili (feature flags)
  const sectorMenuIds = sector.menu.map((m) => m.id);
  const allIds = Array.from(
    new Set([...sectorMenuIds, ...sector.entities.map((e) => e.key), ...Object.keys(CORE_MODULES), ...CORE_ENTITY_KEYS]),
  );
  const order = [...(ov.menuOrder ?? []).filter((id) => allIds.includes(id)), ...allIds.filter((id) => !(ov.menuOrder ?? []).includes(id))];
  // la dashboard resta sempre in cima
  const ordered = ['dashboard', ...order.filter((id) => id !== 'dashboard')];

  const modules: ResolvedModule[] = ordered.map((id) => {
    const entry = sector.menu.find((m) => m.id === id);
    const core = CORE_MODULES[id];
    const ent = entities[id];
    const defaultOn = sectorMenuIds.includes(id);
    const locked = !!core?.locked;
    const enabled =
      locked ||
      ((defaultOn || (ov.enabledModules ?? []).includes(id)) && !(ov.disabledModules ?? []).includes(id));
    return {
      id,
      label: ov.labels?.[id] ?? entry?.label ?? core?.label ?? ent?.labelPlural ?? id,
      icon: entry?.icon ?? core?.icon ?? ent?.icon ?? 'Box',
      kind: core ? 'core' : CORE_ENTITY_KEYS.includes(id as never) ? 'core' : 'entity',
      enabled,
      locked,
      defaultOn,
    };
  });

  // 3. Automazioni: di settore (con override on/off) + extra
  const automations = [
    ...sector.automations.map((a) => ({ ...a, enabled: ov.automations?.[a.id] ?? a.enabled })),
    ...(ov.extraAutomations ?? []).map((a) => ({ ...a, enabled: ov.automations?.[a.id] ?? a.enabled })),
  ];

  return {
    sector,
    entities,
    modules,
    menu: modules.filter((m) => m.enabled),
    system: SYSTEM_MODULES,
    dashboard: ov.dashboard ?? sector.dashboard,
    automations,
    documents: sector.documents,
    agendaSources: sector.agendaSources,
  };
}

/** Applica una lista di PatchOp agli override, restituendo NUOVI override (immutabile). */
export function applyPatch(ov: ConfigOverrides, cfg: ResolvedConfig, ops: PatchOp[]): ConfigOverrides {
  let next: ConfigOverrides = structuredClone(ov);
  for (const op of ops) {
    switch (op.op) {
      case 'moveToTop': {
        const order = cfg.modules.map((m) => m.id).filter((id) => id !== op.module && id !== 'dashboard');
        next.menuOrder = ['dashboard', op.module, ...order];
        break;
      }
      case 'enableModule':
        next.disabledModules = (next.disabledModules ?? []).filter((m) => m !== op.module);
        next.enabledModules = Array.from(new Set([...(next.enabledModules ?? []), op.module]));
        break;
      case 'disableModule':
        next.enabledModules = (next.enabledModules ?? []).filter((m) => m !== op.module);
        next.disabledModules = Array.from(new Set([...(next.disabledModules ?? []), op.module]));
        break;
      case 'enableAutomation':
        next.automations = { ...next.automations, [op.id]: true };
        break;
      case 'enableAutomationsFor':
        for (const a of cfg.automations) if (a.trigger.entity === op.entity) next.automations = { ...next.automations, [a.id]: true };
        break;
      case 'addAutomation':
        if (!(next.extraAutomations ?? []).some((a) => a.id === op.automation.id) && !cfg.automations.some((a) => a.id === op.automation.id))
          next.extraAutomations = [...(next.extraAutomations ?? []), op.automation];
        next.automations = { ...next.automations, [op.automation.id]: true };
        break;
      case 'showInList':
        next.listFields = {
          ...next.listFields,
          [op.entity]: Array.from(new Set([...(next.listFields?.[op.entity] ?? []), op.field])),
        };
        break;
      case 'addWidget': {
        const current = next.dashboard ?? cfg.dashboard;
        if (!current.some((w) => w.id === op.widget.id)) next.dashboard = [...current, op.widget];
        break;
      }
    }
    // ricalcola cfg per le op successive che dipendono dall'ordine/automazioni
    cfg = resolveConfig(cfg.sector, next);
  }
  return next;
}
