'use client';
import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import type { BusinessRecord, DocLine, RecordValue } from '@/core/types';
import type { ResolvedConfig } from '@/core/config/resolve';
import { DOC_STATUSES } from '@/core/config/core-entities';
import { docTotals } from '@/core/query';
import { useApp } from '@/core/tenant/store';
import { day } from '@/config/seed-helpers';
import { FieldInput } from '@/components/entity/field-input';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input, Label, NativeSelect, Textarea } from '@/components/ui/input';
import { formatMoney } from '@/lib/utils';

/** Editor documento: template, intestatario, righe, IVA e totali. */
export function DocEditor({ open, onOpenChange, cfg, record, readOnly }: { open: boolean; onOpenChange: (o: boolean) => void; cfg: ResolvedConfig; record?: BusinessRecord | null; readOnly?: boolean }) {
  const { createRecord, updateRecord, nextDocNumber } = useApp();
  const [tplId, setTplId] = useState(cfg.documents[0]?.id ?? '');
  const [v, setV] = useState<Record<string, RecordValue>>({});
  const [lines, setLines] = useState<DocLine[]>([]);
  const [error, setError] = useState<string | null>(null);
  const clienteField = cfg.entities.documenti.fields.find((f) => f.key === 'cliente')!;
  const extra = cfg.entities.documenti.fields.filter((f) => !['numero', 'tipo', 'cliente', 'data', 'stato', 'iva', 'note'].includes(f.key));

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (record) {
      setV({ ...record });
      setLines(Array.isArray(record.righe) ? record.righe.map((l) => ({ ...l })) : []);
      setTplId(String(record.template ?? ''));
    } else {
      const tpl = cfg.documents.find((t) => t.id === tplId) ?? cfg.documents[0];
      applyTemplate(tpl?.id ?? '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, record]);

  function applyTemplate(id: string) {
    const tpl = cfg.documents.find((t) => t.id === id);
    setTplId(id);
    setV({ tipo: tpl?.kind ?? 'preventivo', data: day(0), stato: 'Bozza', iva: tpl?.vatRate ?? 22, note: tpl?.defaultNotes ?? '' });
    setLines(tpl?.defaultLines?.map((l) => ({ ...l })) ?? [{ descrizione: '', quantita: 1, prezzo: 0 }]);
  }

  const totals = docTotals({ id: '', righe: lines, iva: v.iva as number });

  function save(e: React.FormEvent) {
    e.preventDefault();
    const valid = lines.filter((l) => l.descrizione.trim());
    if (!valid.length) return setError('Aggiungi almeno una riga con una descrizione.');
    if (!v.data) return setError('Indica la data del documento.');
    const data = { ...v, righe: valid, template: tplId };
    delete (data as Record<string, unknown>).id;
    if (record) {
      updateRecord('documenti', record.id, data);
      toast.success('Documento aggiornato');
    } else {
      const tpl = cfg.documents.find((t) => t.id === tplId);
      const numero = tpl ? nextDocNumber(tpl) : `DOC-${Date.now()}`;
      createRecord('documenti', { ...data, numero });
      toast.success(`Documento ${numero} creato`);
    }
    onOpenChange(false);
  }

  const setLine = (i: number, patch: Partial<DocLine>) => setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>{record ? `Documento ${record.numero ?? ''}` : 'Nuovo documento'}</DialogTitle>
          <DialogDescription>{readOnly ? 'Sola lettura.' : 'Il numero viene assegnato automaticamente al salvataggio.'}</DialogDescription>
        </DialogHeader>
        <form onSubmit={save} className="grid gap-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="grid gap-1.5">
              <Label htmlFor="tpl">Modello</Label>
              <NativeSelect id="tpl" value={tplId} disabled={!!record || readOnly} onChange={(e) => applyTemplate(e.target.value)}>
                {cfg.documents.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </NativeSelect>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="cli">{cfg.entities.clienti.label}</Label>
              <FieldInput id="cli" field={clienteField} cfg={cfg} value={v.cliente} disabled={readOnly} onChange={(x) => setV((s) => ({ ...s, cliente: x }))} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="data">Data</Label>
              <Input id="data" type="date" value={String(v.data ?? '')} disabled={readOnly} onChange={(e) => setV((s) => ({ ...s, data: e.target.value }))} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="stato">Stato</Label>
              <NativeSelect id="stato" value={String(v.stato ?? 'Bozza')} disabled={readOnly} onChange={(e) => setV((s) => ({ ...s, stato: e.target.value }))}>
                {DOC_STATUSES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </NativeSelect>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="iva">IVA (%)</Label>
              <Input id="iva" type="number" min={0} max={100} value={String(v.iva ?? 22)} disabled={readOnly} onChange={(e) => setV((s) => ({ ...s, iva: Number(e.target.value) }))} />
            </div>
            {extra.map((f) => (
              <div key={f.key} className="grid gap-1.5">
                <Label htmlFor={`x-${f.key}`}>{f.label}</Label>
                <FieldInput id={`x-${f.key}`} field={f} cfg={cfg} value={v[f.key]} disabled={readOnly} onChange={(x) => setV((s) => ({ ...s, [f.key]: x }))} />
              </div>
            ))}
          </div>

          <div>
            <p className="mb-2 text-sm font-medium">Righe</p>
            <div className="grid gap-2">
              <div className="hidden grid-cols-[1fr_80px_110px_110px_36px] gap-2 text-xs text-muted-foreground sm:grid">
                <span>Descrizione</span>
                <span>Q.tà</span>
                <span>Prezzo €</span>
                <span className="text-right">Totale</span>
                <span />
              </div>
              {lines.map((l, i) => (
                <div key={i} className="grid grid-cols-[1fr_70px_90px] gap-2 sm:grid-cols-[1fr_80px_110px_110px_36px]">
                  <Input aria-label="Descrizione" value={l.descrizione} disabled={readOnly} onChange={(e) => setLine(i, { descrizione: e.target.value })} className="col-span-3 sm:col-span-1" />
                  <Input aria-label="Quantità" type="number" step="any" value={l.quantita} disabled={readOnly} onChange={(e) => setLine(i, { quantita: Number(e.target.value) })} />
                  <Input aria-label="Prezzo" type="number" step="0.01" value={l.prezzo} disabled={readOnly} onChange={(e) => setLine(i, { prezzo: Number(e.target.value) })} />
                  <span className="flex items-center justify-end text-sm tabular-nums">{formatMoney(l.quantita * l.prezzo)}</span>
                  {!readOnly && (
                    <Button type="button" variant="ghost" size="icon" aria-label="Rimuovi riga" onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))}>
                      <Trash2 className="text-muted-foreground" />
                    </Button>
                  )}
                </div>
              ))}
              {!readOnly && (
                <Button type="button" variant="outline" size="sm" className="justify-self-start" onClick={() => setLines((ls) => [...ls, { descrizione: '', quantita: 1, prezzo: 0 }])}>
                  <Plus /> Aggiungi riga
                </Button>
              )}
            </div>
            <dl className="ml-auto mt-4 grid w-64 grid-cols-2 gap-1 text-sm">
              <dt className="text-muted-foreground">Imponibile</dt>
              <dd className="text-right tabular-nums">{formatMoney(totals.imponibile)}</dd>
              <dt className="text-muted-foreground">IVA {totals.ivaRate}%</dt>
              <dd className="text-right tabular-nums">{formatMoney(totals.iva)}</dd>
              <dt className="font-semibold">Totale</dt>
              <dd className="text-right font-semibold tabular-nums">{formatMoney(totals.totale)}</dd>
            </dl>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="note">Note</Label>
            <Textarea id="note" value={String(v.note ?? '')} disabled={readOnly} onChange={(e) => setV((s) => ({ ...s, note: e.target.value }))} />
          </div>
          {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {readOnly ? 'Chiudi' : 'Annulla'}
            </Button>
            {!readOnly && <Button type="submit">{record ? 'Salva modifiche' : 'Crea documento'}</Button>}
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
