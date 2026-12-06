'use client';
import type { BusinessRecord, FieldDef } from '@/core/types';
import type { ResolvedConfig } from '@/core/config/resolve';
import { recordTitle } from '@/core/query';
import { Badge, statusVariant } from '@/components/ui/badge';
import { formatDate, formatMoney, formatNumber, isEmpty } from '@/lib/utils';

/** Rendering leggibile del valore di un campo (tabelle, liste, dashboard). */
export function FieldValue({
  field,
  value,
  cfg,
  records,
  asBadge,
}: {
  field: FieldDef | undefined;
  value: unknown;
  cfg: ResolvedConfig;
  records: Record<string, BusinessRecord[]>;
  asBadge?: boolean;
}) {
  if (isEmpty(value)) return <span className="text-muted-foreground">—</span>;
  if (asBadge) return <Badge variant={statusVariant(value)}>{String(value)}</Badge>;
  return <>{formatFieldText(field, value, cfg, records)}</>;
}

export function formatFieldText(field: FieldDef | undefined, value: unknown, cfg: ResolvedConfig, records: Record<string, BusinessRecord[]>): string {
  if (isEmpty(value)) return '';
  switch (field?.type) {
    case 'money':
      return formatMoney(Number(value));
    case 'number':
      return `${formatNumber(Number(value))}${field.unit ? ' ' + field.unit : ''}`;
    case 'date':
    case 'datetime':
      return formatDate(value);
    case 'boolean':
      return value ? 'Sì' : 'No';
    case 'relation': {
      const ent = field.relation ? cfg.entities[field.relation] : undefined;
      const rec = (records[field.relation ?? ''] ?? []).find((r) => r.id === value);
      return rec ? recordTitle(ent, rec) : String(value);
    }
    default:
      return String(value);
  }
}
