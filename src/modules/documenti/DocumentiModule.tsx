'use client';
import { useMemo, useState } from 'react';
import { FileDown, FileText, Plus, Repeat, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import type { ModuleProps } from '@/core/modules/registry';
import type { BusinessRecord } from '@/core/types';
import { useApp, useRecords, useRole } from '@/core/tenant/store';
import { can } from '@/core/permissions';
import { docTotals, recordTitle, sortRows } from '@/core/query';
import { documentPdf } from '@/lib/export';
import { ConfirmDialog } from '@/components/entity/record-dialog';
import { Badge, statusVariant } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState, PageHeader } from '@/components/ui/states';
import { cn, formatDate, formatMoney } from '@/lib/utils';
import { DocEditor } from './DocEditor';

export default function DocumentiModule({ cfg }: ModuleProps) {
  const docs = useRecords('documenti');
  const tenant = useApp((s) => s.tenant)!;
  const { deleteRecord, createRecord, updateRecord, nextDocNumber, track } = useApp();
  const role = useRole();
  const [kind, setKind] = useState<string | null>(null);
  const [editing, setEditing] = useState<BusinessRecord | null>(null);
  const [creating, setCreating] = useState(false);
  const [toDelete, setToDelete] = useState<BusinessRecord | null>(null);

  const kinds = useMemo(() => Array.from(new Set([...cfg.documents.map((d) => d.kind), ...docs.map((d) => String(d.tipo))])), [cfg, docs]);
  const list = useMemo(() => sortRows(kind ? docs.filter((d) => d.tipo === kind) : docs, '-data'), [docs, kind]);
  const fattura = cfg.documents.find((d) => d.kind === 'fattura');

  function convert(d: BusinessRecord) {
    if (!fattura) return;
    const numero = nextDocNumber(fattura);
    createRecord('documenti', { ...d, id: undefined, numero, tipo: 'fattura', template: fattura.id, stato: 'Inviato', data: new Date().toISOString().slice(0, 10), convertedFrom: d.id });
    updateRecord('documenti', d.id, { stato: 'Accettato' });
    track('action.run', 'documenti.convert');
    toast.success(`Fattura ${numero} creata dal preventivo ${d.numero}`);
  }

  async function pdf(d: BusinessRecord) {
    try {
      await documentPdf(d, cfg, tenant.profile, tenant.records);
      track('action.run', 'export.pdf');
    } catch (e) {
      toast.error('PDF non generato', { description: (e as Error).message });
    }
  }

  return (
    <div>
      <PageHeader
        icon={<FileText />}
        title="Documenti"
        description="Preventivi, fatture e documenti del tuo settore, con PDF intestato."
        actions={
          can(role, 'create') && (
            <Button onClick={() => setCreating(true)}>
              <Plus /> Nuovo documento
            </Button>
          )
        }
      />
      <div className="mb-4 flex flex-wrap gap-1.5" role="group" aria-label="Filtra per tipo">
        {[null, ...kinds].map((k) => (
          <button
            key={k ?? 'all'}
            onClick={() => setKind(k)}
            aria-pressed={kind === k}
            className={cn('rounded-full border px-3 py-1 text-xs capitalize', kind === k ? 'border-foreground bg-foreground text-background' : 'bg-card hover:bg-muted')}
          >
            {k ?? 'Tutti'} <span className="opacity-60">{k ? docs.filter((d) => d.tipo === k).length : docs.length}</span>
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <EmptyState icon={<FileText />} title="Nessun documento" description="Crea un preventivo o una fattura partendo da un modello del tuo settore." action={can(role, 'create') && <Button onClick={() => setCreating(true)}><Plus /> Nuovo documento</Button>} />
      ) : (
        <div className="overflow-x-auto rounded-lg border bg-card">
          <table className="w-full text-sm">
            <thead className="border-b bg-muted/50 text-left">
              <tr>
                <th className="px-4 py-2.5 font-medium">Numero</th>
                <th className="px-4 py-2.5 font-medium">Tipo</th>
                <th className="px-4 py-2.5 font-medium">{cfg.entities.clienti.label}</th>
                <th className="px-4 py-2.5 font-medium">Data</th>
                <th className="px-4 py-2.5 font-medium">Stato</th>
                <th className="px-4 py-2.5 text-right font-medium">Totale</th>
                <th className="px-4 py-2.5" aria-label="Azioni" />
              </tr>
            </thead>
            <tbody>
              {list.map((d) => {
                const cliente = tenant.records.clienti?.find((c) => c.id === d.cliente);
                return (
                  <tr key={d.id} className="cursor-pointer border-b last:border-0 hover:bg-muted/40" onClick={() => setEditing(d)}>
                    <td className="px-4 py-2.5 font-medium">{String(d.numero ?? '—')}</td>
                    <td className="px-4 py-2.5 capitalize">{String(d.tipo)}</td>
                    <td className="px-4 py-2.5">{cliente ? recordTitle(cfg.entities.clienti, cliente) : <span className="text-muted-foreground">—</span>}</td>
                    <td className="px-4 py-2.5 tabular-nums">{formatDate(d.data)}</td>
                    <td className="px-4 py-2.5">
                      <Badge variant={statusVariant(d.stato)}>{String(d.stato ?? 'Bozza')}</Badge>
                      {d.convertedFrom && <span className="ml-2 text-xs text-muted-foreground">da preventivo</span>}
                    </td>
                    <td className="px-4 py-2.5 text-right tabular-nums">{formatMoney(docTotals(d).totale)}</td>
                    <td className="px-2" onClick={(e) => e.stopPropagation()}>
                      <div className="flex justify-end gap-0.5">
                        {d.tipo === 'preventivo' && fattura && can(role, 'create') && !docs.some((x) => x.convertedFrom === d.id) && (
                          <Button variant="ghost" size="icon" title="Converti in fattura" aria-label="Converti in fattura" onClick={() => convert(d)}>
                            <Repeat />
                          </Button>
                        )}
                        {can(role, 'export') && (
                          <Button variant="ghost" size="icon" title="Scarica PDF" aria-label="Scarica PDF" onClick={() => pdf(d)}>
                            <FileDown />
                          </Button>
                        )}
                        {can(role, 'delete') && (
                          <Button variant="ghost" size="icon" title="Elimina" aria-label="Elimina" onClick={() => setToDelete(d)}>
                            <Trash2 className="text-muted-foreground" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <DocEditor open={creating} onOpenChange={setCreating} cfg={cfg} />
      <DocEditor open={!!editing} onOpenChange={(o) => !o && setEditing(null)} cfg={cfg} record={editing} readOnly={!can(role, 'update')} />
      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title={`Eliminare il documento ${toDelete?.numero ?? ''}?`}
        description="L'operazione non si può annullare."
        confirmLabel="Elimina"
        destructive
        onConfirm={() => toDelete && (deleteRecord('documenti', toDelete.id), toast.success('Documento eliminato'))}
      />
    </div>
  );
}
