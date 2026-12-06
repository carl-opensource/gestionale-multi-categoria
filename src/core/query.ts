/**
 * Mini query engine dichiarativo usato da dashboard, automazioni e motore adattivo.
 */
import type { BusinessRecord, EntityDef, FilterDef, WidgetDef } from '@/core/types';
import { isEmpty, parseDate, startOfDay } from '@/lib/utils';

const DAY = 86_400_000;

export function matchFilter(r: BusinessRecord, f: FilterDef): boolean {
  const v = r[f.field];
  const now = new Date();
  const today = startOfDay(now);
  switch (f.op) {
    case 'eq':
      return v === f.value;
    case 'neq':
      return v !== f.value;
    case 'gt':
      return Number(v) > Number(f.value);
    case 'gte':
      return Number(v) >= Number(f.value);
    case 'lt':
      return Number(v) < Number(f.value);
    case 'lte':
      return Number(v) <= Number(f.value);
    case 'empty':
      return isEmpty(v);
    case 'notEmpty':
      return !isEmpty(v);
  }
  const d = parseDate(v);
  if (!d) return false;
  switch (f.op) {
    case 'today':
      return startOfDay(d).getTime() === today.getTime();
    case 'thisWeek': {
      const monday = new Date(today);
      monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
      return d >= monday && d.getTime() < monday.getTime() + 7 * DAY;
    }
    case 'thisMonth':
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
    case 'past':
      return d < now;
    case 'future':
      return d >= (v && String(v).includes('T') ? now : today);
    case 'within': {
      const days = Number(f.value ?? 7);
      return d >= today && d.getTime() <= today.getTime() + days * DAY + DAY - 1;
    }
  }
  return false;
}

export function applyFilters(rows: BusinessRecord[], filters: FilterDef[] = []): BusinessRecord[] {
  return filters.length ? rows.filter((r) => filters.every((f) => matchFilter(r, f))) : rows;
}

export function sortRows(rows: BusinessRecord[], sortBy?: string): BusinessRecord[] {
  if (!sortBy) return rows;
  const desc = sortBy.startsWith('-');
  const key = desc ? sortBy.slice(1) : sortBy;
  return [...rows].sort((a, b) => {
    const x = a[key];
    const y = b[key];
    if (x === y) return 0;
    if (x === undefined || x === null || x === '') return 1;
    if (y === undefined || y === null || y === '') return -1;
    const cmp = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
    return desc ? -cmp : cmp;
  });
}

export function aggregate(rows: BusinessRecord[], metric: WidgetDef['metric'] = 'count', field?: string): number {
  if (metric === 'count' || !field) return rows.length;
  const nums = rows.map((r) => Number(r[field])).filter((n) => Number.isFinite(n));
  const sum = nums.reduce((a, b) => a + b, 0);
  return metric === 'avg' ? (nums.length ? sum / nums.length : 0) : sum;
}

export function groupCount(rows: BusinessRecord[], field: string): { name: string; value: number }[] {
  const map = new Map<string, number>();
  for (const r of rows) {
    const k = isEmpty(r[field]) ? '—' : String(r[field]);
    map.set(k, (map.get(k) ?? 0) + 1);
  }
  return Array.from(map, ([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
}

/** Titolo leggibile di un record secondo la definizione dell'entità. */
export function recordTitle(ent: EntityDef | undefined, r: BusinessRecord | undefined): string {
  if (!r) return '';
  if (!ent) return String(r.id);
  const v = r[ent.titleField];
  return isEmpty(v) ? `${ent.label} ${r.id}` : String(v);
}

/** Totali di un documento (righe + IVA). */
export function docTotals(r: BusinessRecord) {
  const lines = Array.isArray(r.righe) ? r.righe : [];
  const imponibile = lines.reduce((s, l) => s + (Number(l.quantita) || 0) * (Number(l.prezzo) || 0), 0);
  const ivaRate = Number(r.iva ?? 22) || 0;
  const iva = (imponibile * ivaRate) / 100;
  return { imponibile, iva, totale: imponibile + iva, ivaRate };
}
