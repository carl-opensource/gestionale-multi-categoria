'use client';
/**
 * Modulo generico "entità": elenco, ricerca, filtro per stato, ordinamento,
 * creazione/modifica/eliminazione — tutto generato dallo schema EntityDef.
 * È il motivo per cui un nuovo settore richiede solo un file di config.
 */
import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Search, Trash2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import type { ModuleProps } from '@/core/modules/registry';
import type { BusinessRecord } from '@/core/types';
import { useApp, useRecords, useRole } from '@/core/tenant/store';
import { can } from '@/core/permissions';
import { sortRows } from '@/core/query';
import { FieldValue, formatFieldText } from '@/components/entity/format';
import { ConfirmDialog, RecordDialog } from '@/components/entity/record-dialog';
import { ImportDialog } from '@/components/entity/ImportDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { EmptyState, PageHeader } from '@/components/ui/states';
import { getIcon } from '@/lib/icons';
import { cn } from '@/lib/utils';

export default function EntityModule({ moduleId, cfg }: ModuleProps) {
  const entity = cfg.entities[moduleId];
  const rows = useRecords(moduleId);
  const allRecords = useApp((s) => s.tenant?.records ?? {});
  const deleteRecord = useApp((s) => s.deleteRecord);
  const role = useRole();
  const mod = cfg.modules.find((m) => m.id === moduleId);

  const [q, setQ] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [sort, setSort] = useState<string | undefined>(entity?.dateField ? `-${entity.dateField}` : undefined);
  const [editing, setEditing] = useState<BusinessRecord | null>(null);
  const [creating, setCreating] = useState(false);
  const [importing, setImporting] = useState(false);
  const [toDelete, setToDelete] = useState<BusinessRecord | null>(null);

  const columns = useMemo(() => {
    if (!entity) return [];
    const listed = entity.fields.filter((f) => f.showInList);
    return (listed.length ? listed : entity.fields.slice(0, 5)).slice(0, 7);
  }, [entity]);

  const statusField = entity?.statusField ? entity.fields.find((f) => f.key === entity.statusField) : undefined;

  const visible = useMemo(() => {
    if (!entity) return [];
    const term = q.trim().toLowerCase();
    let list = rows;
    if (status && statusField) list = list.filter((r) => r[statusField.key] === status);
    if (term)
      list = list.filter((r) => entity.fields.some((f) => formatFieldText(f, r[f.key], cfg, allRecords).toLowerCase().includes(term)));
    return sortRows(list, sort);
  }, [rows, q, status, statusField, sort, entity, cfg, allRecords]);

  if (!entity) return null;
  const Icon = getIcon(mod?.icon ?? entity.icon);
  const canCreate = can(role, 'create');
  const canEdit = can(role, 'update');
  const canDelete = can(role, 'delete');

  const toggleSort = (key: string) => setSort((s) => (s === key ? `-${key}` : s === `-${key}` ? undefined : key));

  return (
    <div>
      <PageHeader
        icon={<Icon />}
        title={mod?.label ?? entity.labelPlural}
        description={entity.description ?? `${rows.length} ${rows.length === 1 ? entity.label.toLowerCase() : entity.labelPlural.toLowerCase()} in archivio`}
        actions={
          canCreate && (
            <>
              <Button variant="outline" onClick={() => setImporting(true)}>
                <Upload /> Importa
              </Button>
              <Button onClick={() => setCreating(true)}>
                <Plus /> Nuovo {entity.label.toLowerCase()}
              </Button>
            </>
          )
        }
      />

      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative md:w-72">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" aria-hidden />
          <Input className="pl-9" placeholder={`Cerca in ${entity.labelPlural.toLowerCase()}…`} value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cerca" />
        </div>
        {statusField && (
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtra per stato">
            {[null, ...(statusField.options ?? [])].map((o) => {
              const n = o ? rows.filter((r) => r[statusField.key] === o).length : rows.length;
              return (
                <button
                  key={o ?? 'all'}
                  onClick={() => setStatus(o)}
                  aria-pressed={status === o}
                  className={cn('rounded-full border px-3 py-1 text-xs', status === o ? 'border-foreground bg-foreground text-background' : 'bg-card hover:bg-muted')}
                >
                  {o ?? 'Tutti'} <span className="opacity-60">{n}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={<Icon />}
          title={`Nessun ${entity.label.toLowerCase()} ancora`}
          description={canCreate ? `Aggiungi il primo: comparirà qui e nella dashboard.` : 'Non ci sono ancora dati da mostrare.'}
          action={canCreate && <Button onClick={() => setCreating(true)}><Plus /> Aggiungi {entity.label.toLowerCase()}</Button>}
        />
      ) : visible.length === 0 ? (
        <EmptyState title="Nessun risultato" description="Nessun record corrisponde a ricerca e filtri." action={<Button variant="outline" onClick={() => { setQ(''); setStatus(null); }}>Azzera filtri</Button>} />
      ) : (
        <div className="overflow-x-auto rounded-lg border bg-card">
          <table className="w-full text-sm">
            <thead className="border-b bg-muted/50 text-left">
              <tr>
                {columns.map((c) => (
                  <th key={c.key} scope="col" className="whitespace-nowrap px-4 py-2.5 font-medium">
                    <button className="inline-flex items-center gap-1 hover:text-foreground" onClick={() => toggleSort(c.key)}>
                      {c.label}
                      {sort === c.key && <ArrowUp className="h-3 w-3" />}
                      {sort === `-${c.key}` && <ArrowDown className="h-3 w-3" />}
                    </button>
                  </th>
                ))}
                {canDelete && <th className="w-10" aria-label="Azioni" />}
              </tr>
            </thead>
            <tbody>
              {visible.map((r) => (
                <tr key={r.id} className="cursor-pointer border-b last:border-0 hover:bg-muted/40" onClick={() => setEditing(r)}>
                  {columns.map((c, i) => (
                    <td key={c.key} className={cn('px-4 py-2.5', i === 0 && 'font-medium', ['money', 'number'].includes(c.type) && 'tabular-nums')}>
                      <FieldValue field={c} value={r[c.key]} cfg={cfg} records={allRecords} asBadge={c.key === entity.statusField} />
                    </td>
                  ))}
                  {canDelete && (
                    <td className="px-2" onClick={(e) => e.stopPropagation()}>
                      <Button variant="ghost" size="icon" aria-label="Elimina" onClick={() => setToDelete(r)}>
                        <Trash2 className="text-muted-foreground" />
                      </Button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="border-t px-4 py-2 text-xs text-muted-foreground">
            {visible.length} di {rows.length}
            {status && <Badge variant="muted" className="ml-2">{status}</Badge>}
          </p>
        </div>
      )}

      <RecordDialog open={creating} onOpenChange={setCreating} entity={entity} cfg={cfg} />
      {canCreate && <ImportDialog open={importing} onOpenChange={setImporting} entity={entity} cfg={cfg} />}
      <RecordDialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)} entity={entity} cfg={cfg} record={editing} readOnly={!canEdit} />
      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title={`Eliminare ${entity.label.toLowerCase()}?`}
        description="L'operazione non si può annullare."
        confirmLabel="Elimina"
        destructive
        onConfirm={() => {
          if (toDelete) {
            deleteRecord(moduleId, toDelete.id);
            toast.success(`${entity.label} eliminato`);
          }
        }}
      />
    </div>
  );
}
