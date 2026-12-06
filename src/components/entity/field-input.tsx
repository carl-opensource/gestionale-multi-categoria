'use client';
import type { FieldDef, RecordValue } from '@/core/types';
import type { ResolvedConfig } from '@/core/config/resolve';
import { useApp } from '@/core/tenant/store';
import { recordTitle } from '@/core/query';
import { Input, NativeSelect, Textarea } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';

/** Input generato dal tipo del campo (form config-driven). */
export function FieldInput({
  field,
  value,
  onChange,
  cfg,
  disabled,
  id,
}: {
  field: FieldDef;
  value: RecordValue;
  onChange: (v: RecordValue) => void;
  cfg: ResolvedConfig;
  disabled?: boolean;
  id: string;
}) {
  const related = useApp((s) => (field.relation ? s.tenant?.records[field.relation] : undefined));
  const common = { id, disabled, required: field.required, placeholder: field.placeholder };
  const str = value === undefined || value === null ? '' : String(value);

  switch (field.type) {
    case 'textarea':
      return <Textarea {...common} value={str} onChange={(e) => onChange(e.target.value)} />;
    case 'number':
    case 'money':
      return (
        <Input
          {...common}
          type="number"
          step={field.type === 'money' ? '0.01' : 'any'}
          inputMode="decimal"
          value={str}
          onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))}
        />
      );
    case 'date':
      return <Input {...common} type="date" value={str.slice(0, 10)} onChange={(e) => onChange(e.target.value)} />;
    case 'datetime':
      return <Input {...common} type="datetime-local" value={str.slice(0, 16)} onChange={(e) => onChange(e.target.value)} />;
    case 'time':
      return <Input {...common} type="time" value={str} onChange={(e) => onChange(e.target.value)} />;
    case 'email':
      return <Input {...common} type="email" value={str} onChange={(e) => onChange(e.target.value)} />;
    case 'phone':
      return <Input {...common} type="tel" value={str} onChange={(e) => onChange(e.target.value)} />;
    case 'boolean':
      return (
        <div className="flex h-9 items-center">
          <Switch id={id} disabled={disabled} checked={!!value} onCheckedChange={(c) => onChange(c)} />
        </div>
      );
    case 'select':
      return (
        <NativeSelect {...common} value={str} onChange={(e) => onChange(e.target.value)}>
          <option value="">— Seleziona —</option>
          {(field.options ?? []).map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </NativeSelect>
      );
    case 'relation': {
      const ent = field.relation ? cfg.entities[field.relation] : undefined;
      return (
        <NativeSelect {...common} value={str} onChange={(e) => onChange(e.target.value || null)}>
          <option value="">— Nessuno —</option>
          {(related ?? []).map((r) => (
            <option key={r.id} value={r.id}>
              {recordTitle(ent, r)}
            </option>
          ))}
        </NativeSelect>
      );
    }
    default:
      return <Input {...common} type="text" value={str} onChange={(e) => onChange(e.target.value)} />;
  }
}
