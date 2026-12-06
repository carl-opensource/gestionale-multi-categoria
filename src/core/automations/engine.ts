/**
 * Automation engine: interpreta le AutomationDef dichiarate nelle SectorConfig.
 * - trigger "evento" (record.created, field.equals) → notifiche persistite al salvataggio
 * - trigger "stato" (date.within, threshold.below, record.stale) → avvisi calcolati al volo
 */
import type { AutomationDef, BusinessRecord, EntityDef } from '@/core/types';
import { applyFilters, matchFilter, recordTitle } from '@/core/query';
import { formatDate, parseDate } from '@/lib/utils';

export interface Alert {
  id: string;
  automationId: string;
  message: string;
  level: 'info' | 'warning' | 'success';
  entity: string;
  recordId: string;
}

function render(tpl: string, ent: EntityDef | undefined, r: BusinessRecord): string {
  return tpl
    .replace(/\{\{title\}\}/g, recordTitle(ent, r))
    .replace(/\{\{field:([\w-]+)\}\}/g, (_, k: string) => {
      const v = r[k];
      const f = ent?.fields.find((x) => x.key === k);
      if (f && (f.type === 'date' || f.type === 'datetime')) return formatDate(v);
      return v === undefined || v === null ? '' : String(v);
    });
}

/** Automazioni da eseguire al salvataggio di un record. */
export function runEventAutomations(
  automations: AutomationDef[],
  entity: string,
  ent: EntityDef | undefined,
  record: BusinessRecord,
  isNew: boolean,
): { automationId: string; message: string; level: Alert['level'] }[] {
  const out: { automationId: string; message: string; level: Alert['level'] }[] = [];
  for (const a of automations) {
    if (!a.enabled || a.trigger.entity !== entity) continue;
    const t = a.trigger;
    const fire =
      (t.type === 'record.created' && isNew) ||
      (t.type === 'field.equals' && matchFilter(record, { field: t.field, op: 'eq', value: t.value }));
    if (fire) out.push({ automationId: a.id, message: render(a.action.message, ent, record), level: a.action.level ?? 'info' });
  }
  return out;
}

/** Avvisi di stato (scadenze, scorte, record fermi) calcolati sui dati correnti. */
export function computeAlerts(
  automations: AutomationDef[],
  records: Record<string, BusinessRecord[]>,
  entities: Record<string, EntityDef>,
): Alert[] {
  const alerts: Alert[] = [];
  const now = Date.now();
  for (const a of automations) {
    if (!a.enabled) continue;
    const t = a.trigger;
    const rows = records[t.entity] ?? [];
    const ent = entities[t.entity];
    let hits: BusinessRecord[] = [];
    if (t.type === 'date.within') {
      hits = applyFilters(rows, [{ field: t.field, op: 'within', value: t.days }, ...(t.filters ?? [])]);
    } else if (t.type === 'threshold.below') {
      hits = rows.filter((r) => {
        const v = Number(r[t.field]);
        const th = t.thresholdField ? Number(r[t.thresholdField]) : Number(t.value);
        return Number.isFinite(v) && Number.isFinite(th) && v < th;
      });
    } else if (t.type === 'record.stale') {
      hits = applyFilters(rows, t.filters).filter((r) => {
        const d = parseDate(r[t.dateField]);
        return d && now - d.getTime() > t.days * 86_400_000;
      });
    }
    for (const r of hits)
      alerts.push({
        id: `${a.id}:${r.id}`,
        automationId: a.id,
        message: render(a.action.message, ent, r),
        level: a.action.level ?? 'warning',
        entity: t.entity,
        recordId: r.id,
      });
  }
  return alerts;
}
