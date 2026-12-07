'use client';
/**
 * "Importa da Excel": file .xlsx/.xls/.csv oppure testo incollato da Excel / Fogli Google →
 * abbinamento colonne → anteprima con errori → salvataggio in blocco (una sola mutate).
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, ArrowLeft, CheckCircle2, ClipboardPaste, Download, FileSpreadsheet, Upload } from 'lucide-react';
import { toast } from 'sonner';
import type { BusinessRecord, EntityDef, RecordValue } from '@/core/types';
import type { ResolvedConfig } from '@/core/config/resolve';
import { useApp } from '@/core/tenant/store';
import { recordTitle } from '@/core/query';
import {
  MAX_IMPORT_ROWS,
  autoMap,
  buildRelationIndex,
  cellText,
  cleanRows,
  columnLetter,
  detectHeader,
  missingRequired,
  normalize,
  parseDelimited,
  planImport,
  templateExampleRow,
  type Cell,
  type RelationIndex,
  type RowIssue,
} from '@/core/import/parse';
import { formatFieldText } from '@/components/entity/format';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label, NativeSelect, Textarea } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { cn, slugify, uid } from '@/lib/utils';

type XLSXLib = typeof import('xlsx');
type Step = 'file' | 'map' | 'done';

interface Summary {
  imported: number;
  skipped: number;
  errorRows: number;
  warnings: number;
  created: { label: string; count: number }[];
  truncated: number;
}

/** Foglio SheetJS → righe di celle; le date formattate diventano "gg/mm/aaaa [hh:mm]". */
function sheetRows(XLSX: XLSXLib, ws: import('xlsx').WorkSheet): Cell[][] {
  const ref = ws['!ref'];
  if (!ref) return [];
  const range = XLSX.utils.decode_range(ref);
  const lastRow = Math.min(range.e.r, range.s.r + MAX_IMPORT_ROWS + 200);
  const out: Cell[][] = [];
  const p2 = (n: number) => String(n).padStart(2, '0');
  for (let r = range.s.r; r <= lastRow; r++) {
    const row: Cell[] = [];
    for (let c = range.s.c; c <= range.e.c; c++) {
      const cell = ws[XLSX.utils.encode_cell({ r, c })] as import('xlsx').CellObject | undefined;
      if (!cell || cell.t === 'e' || cell.t === 'z') row.push('');
      else if (cell.t === 'd' && cell.v instanceof Date) row.push(cell.v);
      else if (cell.t === 'n' && typeof cell.v === 'number' && cell.z && XLSX.SSF.is_date(cell.z)) {
        const d = XLSX.SSF.parse_date_code(cell.v);
        const time = cell.v % 1 !== 0 ? ` ${p2(d.H)}:${p2(d.M)}` : '';
        row.push(cell.v < 1 ? `${p2(d.H)}:${p2(d.M)}` : `${p2(d.d)}/${p2(d.m)}/${d.y}${time}`);
      } else if (cell.t === 'n' && typeof cell.v === 'number' && typeof cell.z === 'string' && cell.z.includes('%')) row.push(Math.round(cell.v * 10000) / 100);
      else row.push(cell.v as Cell);
    }
    out.push(row);
  }
  return cleanRows(out);
}

async function decodeText(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  const utf8 = new TextDecoder('utf-8').decode(buf);
  // file salvati da Excel italiano spesso non sono UTF-8
  return utf8.includes('�') ? new TextDecoder('windows-1252').decode(buf) : utf8;
}

export function ImportDialog({ open, onOpenChange, entity, cfg }: { open: boolean; onOpenChange: (o: boolean) => void; entity: EntityDef; cfg: ResolvedConfig }) {
  const records = useApp((s) => s.tenant?.records);
  const [step, setStep] = useState<Step>('file');
  const [busy, setBusy] = useState(false);
  const [fileName, setFileName] = useState('');
  const [book, setBook] = useState<{ XLSX: XLSXLib; wb: import('xlsx').WorkBook } | null>(null);
  const [sheet, setSheet] = useState('');
  const [paste, setPaste] = useState('');
  const [table, setTable] = useState<Cell[][]>([]);
  const [hasHeader, setHasHeader] = useState(true);
  const [mapping, setMapping] = useState<(string | null)[]>([]);
  const [createMissing, setCreateMissing] = useState(true);
  const [skipDuplicates, setSkipDuplicates] = useState(true);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const plural = entity.labelPlural.toLowerCase();
  const singular = entity.label.toLowerCase();

  useEffect(() => {
    if (!open) return;
    setStep('file');
    setFileName('');
    setBook(null);
    setSheet('');
    setPaste('');
    setTable([]);
    setSummary(null);
    setSkipDuplicates(true);
    setCreateMissing(true);
  }, [open]);

  function loadTable(rows: Cell[][], name: string) {
    const clean = cleanRows(rows);
    if (!clean.length) {
      toast.error('Non ho trovato dati: il foglio sembra vuoto.');
      return;
    }
    const header = detectHeader(clean, entity.fields);
    setTable(clean);
    setFileName(name);
    applyHeader(clean, header);
    setStep('map');
  }

  function applyHeader(rows: Cell[][], header: boolean) {
    setHasHeader(header);
    const width = rows[0]?.length ?? 0;
    setMapping(header ? autoMap(rows[0].map(cellText), entity.fields) : Array.from({ length: width }, () => null));
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    setBusy(true);
    try {
      if (['csv', 'txt', 'tsv'].includes(ext)) {
        setBook(null);
        loadTable(parseDelimited(await decodeText(file)), file.name);
      } else if (['xlsx', 'xls', 'xlsm', 'ods'].includes(ext)) {
        const XLSX = await import('xlsx');
        const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' });
        const first = wb.SheetNames.find((n) => wb.Sheets[n]?.['!ref']) ?? wb.SheetNames[0];
        setBook({ XLSX, wb });
        setSheet(first);
        loadTable(sheetRows(XLSX, wb.Sheets[first]), file.name);
      } else {
        toast.error('Formato non supportato: usa un file Excel (.xlsx, .xls) o .csv.');
      }
    } catch {
      toast.error('Non riesco a leggere il file. Prova a salvarlo di nuovo da Excel come .xlsx.');
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  function changeSheet(name: string) {
    if (!book) return;
    setSheet(name);
    const rows = sheetRows(book.XLSX, book.wb.Sheets[name]);
    setTable(rows);
    applyHeader(rows, detectHeader(rows, entity.fields));
  }

  async function downloadTemplate() {
    const XLSX = await import('xlsx');
    const sample = (key: string) => {
      const ent = cfg.entities[key];
      const r = records?.[key]?.[0];
      return ent && r ? recordTitle(ent, r) : undefined;
    };
    const ws = XLSX.utils.aoa_to_sheet([entity.fields.map((f) => f.label), templateExampleRow(entity, sample)]);
    ws['!cols'] = entity.fields.map((f) => ({ wch: Math.max(14, f.label.length + 4) }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, entity.labelPlural.replace(/[\\/?*[\]:]/g, ' ').slice(0, 31) || 'Foglio1');
    XLSX.writeFile(wb, `modello-${slugify(entity.labelPlural)}.xlsx`);
  }

  // ── piano di importazione (ricalcolato a ogni modifica dell'abbinamento) ──
  const headers = useMemo(
    () => (table[0] ?? []).map((c, i) => (hasHeader ? cellText(c) || `Colonna ${columnLetter(i)}` : `Colonna ${columnLetter(i)}`)),
    [table, hasHeader],
  );
  const dataRows = useMemo(() => (hasHeader ? table.slice(1) : table), [table, hasHeader]);

  const relations = useMemo(() => {
    const out: Record<string, RelationIndex> = {};
    for (const f of entity.fields)
      if (f.type === 'relation' && f.relation && !out[f.relation]) {
        const ent = cfg.entities[f.relation];
        out[f.relation] = buildRelationIndex(records?.[f.relation] ?? [], ent?.titleField ?? 'nome');
      }
    return out;
  }, [entity, cfg, records]);

  const plan = useMemo(
    () =>
      step === 'file' || !table.length
        ? null
        : planImport({
            rows: dataRows,
            firstRowNumber: hasHeader ? 2 : 1,
            mapping,
            entity,
            relations,
            existing: records?.[entity.key] ?? [],
            createMissing,
          }),
    [step, table, dataRows, hasHeader, mapping, entity, relations, records, createMissing],
  );

  const missing = missingRequired(entity, mapping);
  const mappedFields = mapping.map((k, col) => ({ col, field: entity.fields.find((f) => f.key === k) })).filter((x) => x.field);
  const relationMapped = mappedFields.some((m) => m.field?.type === 'relation');
  const toImport = plan ? plan.ok.filter((r) => !(skipDuplicates && r.duplicate)) : [];

  function setColumn(col: number, key: string) {
    setMapping((m) => m.map((v, i) => (i === col ? key || null : key && v === key ? null : v)));
  }

  function runImport() {
    if (!plan || !toImport.length) return;
    const now = Date.now();
    // record collegati da creare (solo quelli usati dalle righe davvero importate)
    const needed: Record<string, Map<string, string>> = {};
    for (const r of toImport)
      for (const [key, name] of Object.entries(r.creates)) {
        const rel = entity.fields.find((f) => f.key === key)?.relation;
        if (!rel) continue;
        const m = (needed[rel] ??= new Map());
        if (!m.has(normalize(name))) m.set(normalize(name), name);
      }
    const createdIds: Record<string, Map<string, string>> = {};
    const created: Summary['created'] = [];

    useApp.getState().mutate((d) => {
      for (const [rel, names] of Object.entries(needed)) {
        const relDef = cfg.entities[rel];
        if (!relDef || !names.size) continue;
        const ids = (createdIds[rel] = new Map());
        const defaults: Record<string, RecordValue> = {};
        for (const f of relDef.fields) if (f.default !== undefined) defaults[f.key] = f.default;
        const recs = [...names].map(([norm, name]) => {
          const id = uid();
          ids.set(norm, id);
          return { ...defaults, [relDef.titleField]: name, id, createdAt: now, updatedAt: now } as BusinessRecord;
        });
        d.records[rel] = [...recs, ...(d.records[rel] ?? [])];
        d.events.push({ t: now, type: 'record.create', target: rel, meta: { count: recs.length, source: 'import' } });
        created.push({ label: (recs.length === 1 ? relDef.label : relDef.labelPlural).toLowerCase(), count: recs.length });
      }
      const recs = toImport.map((r) => {
        const data: Record<string, RecordValue> = { ...r.data };
        for (const [key, name] of Object.entries(r.creates)) {
          const rel = entity.fields.find((f) => f.key === key)?.relation;
          const id = rel ? createdIds[rel]?.get(normalize(name)) : undefined;
          if (id) data[key] = id;
        }
        return { ...data, id: uid(), createdAt: now, updatedAt: now } as BusinessRecord;
      });
      d.records[entity.key] = [...recs, ...(d.records[entity.key] ?? [])];
      d.events.push({ t: now, type: 'record.create', target: entity.key, meta: { count: recs.length, source: 'import' } });
    });

    if (useApp.getState().error) {
      toast.error('Spazio di archiviazione del browser esaurito: prova a importare meno righe alla volta.');
      return;
    }
    const s: Summary = {
      imported: toImport.length,
      skipped: skipDuplicates ? plan.duplicates : 0,
      errorRows: plan.errorRows,
      warnings: plan.warnings.length,
      created,
      truncated: plan.truncated,
    };
    setSummary(s);
    setStep('done');
    toast.success(`Importati ${s.imported} ${s.imported === 1 ? singular : plural}`);
  }

  const preview = plan ? plan.ok.slice(0, 5) : [];
  const allRecords = records ?? {};

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Importa {plural} da Excel</DialogTitle>
          <DialogDescription>
            {step === 'file' && 'Porta qui i dati dal tuo vecchio foglio Excel o gestionale. Niente viene salvato finché non confermi.'}
            {step === 'map' && `Controlla a quale campo corrisponde ogni colonna di ${fileName || 'dati incollati'}.`}
            {step === 'done' && 'Importazione completata.'}
          </DialogDescription>
        </DialogHeader>

        <ol className="flex gap-2 text-xs text-muted-foreground" aria-label="Passaggi">
          {['Scegli i dati', 'Abbina le colonne', 'Fatto'].map((l, i) => {
            const active = ['file', 'map', 'done'].indexOf(step) === i;
            return (
              <li key={l} className={cn('flex items-center gap-1.5 rounded-full border px-2.5 py-0.5', active && 'border-foreground text-foreground')} aria-current={active ? 'step' : undefined}>
                <span className="tabular-nums">{i + 1}</span> {l}
              </li>
            );
          })}
        </ol>

        {step === 'file' && (
          <div className="grid gap-4">
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                onFile(e.dataTransfer.files?.[0]);
              }}
              className={cn(
                'flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed px-4 py-8 text-center transition-colors hover:bg-muted/50',
                dragOver && 'border-foreground bg-muted/50',
              )}
            >
              <FileSpreadsheet className="h-8 w-8 text-muted-foreground" aria-hidden />
              <span className="text-sm font-medium">{busy ? 'Lettura in corso…' : 'Scegli un file o trascinalo qui'}</span>
              <span className="text-xs text-muted-foreground">Excel (.xlsx, .xls) o .csv · fino a {MAX_IMPORT_ROWS.toLocaleString('it-IT')} righe</span>
              <input ref={fileRef} type="file" className="sr-only" accept=".xlsx,.xls,.xlsm,.ods,.csv,.tsv,.txt" disabled={busy} onChange={(e) => onFile(e.target.files?.[0])} />
            </label>

            <div className="grid gap-2">
              <Label htmlFor="import-paste">Oppure incolla le righe copiate da Excel o Fogli Google</Label>
              <Textarea
                id="import-paste"
                className="min-h-[110px] font-mono text-xs"
                placeholder={entity.fields.slice(0, 4).map((f) => f.label).join('\t')}
                value={paste}
                onChange={(e) => setPaste(e.target.value)}
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Button variant="outline" size="sm" onClick={downloadTemplate}>
                  <Download /> Scarica un modello
                </Button>
                <Button size="sm" disabled={!paste.trim()} onClick={() => loadTable(parseDelimited(paste), '')}>
                  <ClipboardPaste /> Usa il testo incollato
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Il modello contiene le colonne giuste e una riga di esempio: compilalo e ricaricalo qui.
              </p>
            </div>
          </div>
        )}

        {step === 'map' && plan && (
          <div className="grid gap-4">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              {book && book.wb.SheetNames.length > 1 && (
                <div className="flex items-center gap-2">
                  <Label htmlFor="import-sheet">Foglio</Label>
                  <NativeSelect id="import-sheet" className="h-8 w-48" value={sheet} onChange={(e) => changeSheet(e.target.value)}>
                    {book.wb.SheetNames.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </NativeSelect>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Switch id="import-header" checked={hasHeader} onCheckedChange={(c) => applyHeader(table, c)} />
                <Label htmlFor="import-header">La prima riga contiene i nomi delle colonne</Label>
              </div>
            </div>

            {plan.truncated > 0 && (
              <p className="flex items-start gap-2 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                Il file ha più di {MAX_IMPORT_ROWS.toLocaleString('it-IT')} righe: verranno considerate solo le prime{' '}
                {MAX_IMPORT_ROWS.toLocaleString('it-IT')}. Dividi il file per importare il resto.
              </p>
            )}

            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full text-sm">
                <thead className="border-b bg-muted/50 text-left">
                  <tr>
                    <th scope="col" className="px-3 py-2 font-medium">Colonna nel file</th>
                    <th scope="col" className="px-3 py-2 font-medium">Esempio</th>
                    <th scope="col" className="px-3 py-2 font-medium">Diventa</th>
                  </tr>
                </thead>
                <tbody>
                  {headers.map((h, col) => {
                    const sample = dataRows.find((r) => cellText(r[col]))?.[col];
                    return (
                      <tr key={col} className="border-b last:border-0">
                        <td className="px-3 py-1.5 font-medium">{h}</td>
                        <td className="max-w-[14rem] truncate px-3 py-1.5 text-muted-foreground" title={cellText(sample)}>
                          {cellText(sample) || '—'}
                        </td>
                        <td className="px-3 py-1.5">
                          <NativeSelect className="h-8" aria-label={`Campo per ${h}`} value={mapping[col] ?? ''} onChange={(e) => setColumn(col, e.target.value)}>
                            <option value="">Non importare</option>
                            {entity.fields.map((f) => (
                              <option key={f.key} value={f.key}>
                                {f.label}
                                {f.required ? ' *' : ''}
                              </option>
                            ))}
                          </NativeSelect>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {missing.length > 0 && (
              <p className="text-sm text-destructive" role="alert">
                Abbina una colonna a {missing.length === 1 ? 'questo campo obbligatorio' : 'questi campi obbligatori'}: {missing.map((f) => f.label).join(', ')}.
              </p>
            )}

            <div className="grid gap-2 sm:grid-cols-2">
              {relationMapped && (
                <div className="flex items-start gap-2">
                  <Switch id="import-create" checked={createMissing} onCheckedChange={setCreateMissing} />
                  <Label htmlFor="import-create" className="font-normal leading-snug">
                    Crea in anagrafica i nomi che non trovo
                  </Label>
                </div>
              )}
              {plan.duplicates > 0 && (
                <div className="flex items-start gap-2">
                  <Switch id="import-dup" checked={skipDuplicates} onCheckedChange={setSkipDuplicates} />
                  <Label htmlFor="import-dup" className="font-normal leading-snug">
                    Salta {plan.duplicates} {plan.duplicates === 1 ? 'riga già presente' : 'righe già presenti'}
                    <span className="block text-xs text-muted-foreground">Stessa email, stesso telefono o stesso nome</span>
                  </Label>
                </div>
              )}
            </div>

            {missing.length === 0 && mappedFields.length > 0 && (
              <div className="grid gap-2">
                <p className="text-sm font-medium">Anteprima</p>
                {preview.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Nessuna riga valida da mostrare.</p>
                ) : (
                  <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-xs">
                      <thead className="border-b bg-muted/50 text-left">
                        <tr>
                          <th scope="col" className="px-2 py-1.5 font-medium">Riga</th>
                          {mappedFields.map(({ field }) => (
                            <th key={field!.key} scope="col" className="whitespace-nowrap px-2 py-1.5 font-medium">
                              {field!.label}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {preview.map((r) => (
                          <tr key={r.row} className={cn('border-b last:border-0', r.duplicate && skipDuplicates && 'text-muted-foreground line-through')}>
                            <td className="px-2 py-1.5 tabular-nums text-muted-foreground">{r.row}</td>
                            {mappedFields.map(({ field }) => (
                              <td key={field!.key} className="max-w-[12rem] truncate px-2 py-1.5">
                                {r.creates[field!.key] ? (
                                  <>
                                    {r.creates[field!.key]} <Badge variant="muted">nuovo</Badge>
                                  </>
                                ) : (
                                  formatFieldText(field, r.data[field!.key], cfg, allRecords) || <span className="text-muted-foreground">—</span>
                                )}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                <IssueList title={`${plan.errorRows} ${plan.errorRows === 1 ? 'riga non verrà importata' : 'righe non verranno importate'} per errori`} issues={plan.errors} tone="error" />
                <IssueList title={`${plan.warnings.length} ${plan.warnings.length === 1 ? 'valore non riconosciuto' : 'valori non riconosciuti'}: il campo resterà vuoto`} issues={plan.warnings} tone="warning" />
              </div>
            )}
          </div>
        )}

        {step === 'done' && summary && (
          <div className="grid gap-3 py-2">
            <p className="flex items-start gap-2 text-base">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden />
              <span>
                Importati {summary.imported} {summary.imported === 1 ? singular : plural}
                {summary.skipped > 0 && `, ${summary.skipped} saltati perché già presenti`}
                {summary.errorRows > 0 && `, ${summary.errorRows} ${summary.errorRows === 1 ? 'riga' : 'righe'} con errori`}.
              </span>
            </p>
            {summary.created.map((c) => (
              <p key={c.label} className="text-sm text-muted-foreground">
                Aggiunti anche {c.count} nuovi {c.label} che non erano in anagrafica.
              </p>
            ))}
            {summary.warnings > 0 && <p className="text-sm text-muted-foreground">{summary.warnings} valori non riconosciuti sono stati lasciati vuoti: puoi completarli aprendo la scheda.</p>}
            {summary.truncated > 0 && <p className="text-sm text-muted-foreground">{summary.truncated} righe oltre il limite di {MAX_IMPORT_ROWS.toLocaleString('it-IT')} non sono state lette.</p>}
          </div>
        )}

        <DialogFooter>
          {step === 'map' && (
            <>
              <Button variant="ghost" onClick={() => setStep('file')} className="sm:mr-auto">
                <ArrowLeft /> Indietro
              </Button>
              <Button disabled={missing.length > 0 || !toImport.length} onClick={runImport}>
                <Upload /> Importa {toImport.length} {toImport.length === 1 ? singular : plural}
              </Button>
            </>
          )}
          {step === 'file' && (
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Annulla
            </Button>
          )}
          {step === 'done' && <Button onClick={() => onOpenChange(false)}>Chiudi</Button>}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function IssueList({ title, issues, tone }: { title: string; issues: RowIssue[]; tone: 'error' | 'warning' }) {
  if (!issues.length) return null;
  return (
    <details className={cn('rounded-md border px-3 py-2 text-sm', tone === 'error' ? 'border-destructive/40' : 'border-amber-300 dark:border-amber-800')}>
      <summary className={cn('cursor-pointer', tone === 'error' ? 'text-destructive' : 'text-amber-800 dark:text-amber-300')}>{title}</summary>
      <ul className="mt-2 max-h-48 space-y-0.5 overflow-y-auto text-xs">
        {issues.slice(0, 300).map((e, i) => (
          <li key={i}>
            <span className="tabular-nums text-muted-foreground">Riga {e.row}</span> · {e.field}: {e.message}
          </li>
        ))}
        {issues.length > 300 && <li className="text-muted-foreground">…e altri {issues.length - 300}</li>}
      </ul>
    </details>
  );
}
