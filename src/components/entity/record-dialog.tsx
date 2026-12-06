'use client';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import type { BusinessRecord, EntityDef, RecordValue } from '@/core/types';
import type { ResolvedConfig } from '@/core/config/resolve';
import { useApp } from '@/core/tenant/store';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/input';
import { FieldInput } from './field-input';
import { isEmpty } from '@/lib/utils';

/** Dialog di creazione/modifica record, generato dallo schema dell'entità. */
export function RecordDialog({
  open,
  onOpenChange,
  entity,
  cfg,
  record,
  readOnly,
  initial,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  entity: EntityDef;
  cfg: ResolvedConfig;
  record?: BusinessRecord | null;
  readOnly?: boolean;
  initial?: Record<string, RecordValue>;
}) {
  const { createRecord, updateRecord } = useApp();
  const [values, setValues] = useState<Record<string, RecordValue>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    if (record) setValues({ ...record });
    else {
      const defaults: Record<string, RecordValue> = {};
      for (const f of entity.fields) if (f.default !== undefined) defaults[f.key] = f.default;
      setValues({ ...defaults, ...initial });
    }
    setErrors({});
  }, [open, record, entity, initial]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    for (const f of entity.fields) if (f.required && isEmpty(values[f.key])) errs[f.key] = 'Campo obbligatorio';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    // salva solo i campi dello schema (+ eventuali campi extra già presenti nel record)
    const data: Record<string, RecordValue> = {};
    for (const [k, v] of Object.entries(values)) if (!['id', 'createdAt', 'updatedAt'].includes(k)) data[k] = v;
    if (record) {
      updateRecord(entity.key, record.id, data);
      toast.success(`${entity.label} aggiornato`);
    } else {
      createRecord(entity.key, data);
      toast.success(`${entity.label} creato`);
    }
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{record ? (readOnly ? entity.label : `Modifica ${entity.label.toLowerCase()}`) : `Nuovo ${entity.label.toLowerCase()}`}</DialogTitle>
          <DialogDescription>{readOnly ? 'Sola lettura: il tuo ruolo non consente modifiche.' : 'I campi con * sono obbligatori.'}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            {entity.fields.map((f) => (
              <div key={f.key} className={f.type === 'textarea' ? 'grid gap-1.5 sm:col-span-2' : 'grid gap-1.5'}>
                <Label htmlFor={`f-${f.key}`}>
                  {f.label}
                  {f.required && ' *'}
                  {f.unit && <span className="font-normal text-muted-foreground"> ({f.unit})</span>}
                </Label>
                <FieldInput
                  id={`f-${f.key}`}
                  field={f}
                  cfg={cfg}
                  value={values[f.key]}
                  disabled={readOnly}
                  onChange={(v) => setValues((s) => ({ ...s, [f.key]: v }))}
                />
                {errors[f.key] && <p className="text-xs text-destructive">{errors[f.key]}</p>}
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {readOnly ? 'Chiudi' : 'Annulla'}
            </Button>
            {!readOnly && <Button type="submit">{record ? 'Salva modifiche' : 'Crea'}</Button>}
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** Conferma generica per azioni distruttive. */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Conferma',
  destructive,
  onConfirm,
  children,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  description?: string;
  confirmLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  children?: React.ReactNode;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        {children}
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Annulla
          </Button>
          <Button
            variant={destructive ? 'destructive' : 'default'}
            onClick={() => {
              onConfirm();
              onOpenChange(false);
            }}
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
