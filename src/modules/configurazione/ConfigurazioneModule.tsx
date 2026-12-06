'use client';
/**
 * "La mia configurazione" — Open SectorConfig.
 * Feature flag dei moduli, ordine menu, campi personalizzati, automazioni,
 * salvataggio/caricamento delle impostazioni su file (validato) e ripristino del settore.
 * Nessun termine tecnico nell'interfaccia: il formato è documentato solo nel README.
 */
import { useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Copy, Download, FileUp, Plus, RotateCcw, ShieldCheck, SlidersHorizontal, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import type { ModuleProps } from '@/core/modules/registry';
import type { FieldDef, FieldType } from '@/core/types';
import type { ConfigOverrides } from '@/core/config/overrides';
import { exportConfig, importConfig, type ImportResult } from '@/core/config/portable';
import { getModuleDefinition } from '@/core/modules/registry';
import { useApp, useRole } from '@/core/tenant/store';
import { can } from '@/core/permissions';
import { ConfirmDialog } from '@/components/entity/record-dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input, Label, NativeSelect } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PageHeader } from '@/components/ui/states';
import { getIcon } from '@/lib/icons';
import { downloadFile, slugify, toFieldKey } from '@/lib/utils';

const FIELD_TYPES: { v: FieldType; l: string }[] = [
  { v: 'text', l: 'Testo' },
  { v: 'textarea', l: 'Testo lungo' },
  { v: 'number', l: 'Numero' },
  { v: 'money', l: 'Importo €' },
  { v: 'date', l: 'Data' },
  { v: 'datetime', l: 'Data e ora' },
  { v: 'select', l: 'Scelta da elenco' },
  { v: 'boolean', l: 'Sì / No' },
  { v: 'email', l: 'Email' },
  { v: 'phone', l: 'Telefono' },
];

export default function ConfigurazioneModule({ cfg }: ModuleProps) {
  const tenant = useApp((s) => s.tenant)!;
  const { setOverrides, track } = useApp();
  const allowed = can(useRole(), 'manageConfig');
  const ov = tenant.overrides;
  const fileRef = useRef<HTMLInputElement>(null);
  const [imp, setImp] = useState<ImportResult | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const [entityKey, setEntityKey] = useState(cfg.menu.find((m) => cfg.entities[m.id])?.id ?? 'clienti');
  const [nf, setNf] = useState<{ label: string; type: FieldType; options: string; showInList: boolean }>({ label: '', type: 'text', options: '', showInList: false });

  const update = (fn: (o: ConfigOverrides) => ConfigOverrides) => setOverrides(fn(structuredClone(ov)));
  const exported = useMemo(() => exportConfig(cfg, ov, tenant.profile.name), [cfg, ov, tenant.profile.name]);

  // ── Moduli
  const movable = cfg.modules.filter((m) => !m.locked);
  function move(id: string, dir: -1 | 1) {
    const order = cfg.modules.map((m) => m.id);
    const i = order.indexOf(id);
    const j = i + dir;
    if (j < 1 || j >= order.length) return;
    [order[i], order[j]] = [order[j], order[i]];
    update((o) => ({ ...o, menuOrder: order }));
  }
  function toggleModule(id: string, on: boolean) {
    update((o) => ({
      ...o,
      disabledModules: on ? (o.disabledModules ?? []).filter((x) => x !== id) : Array.from(new Set([...(o.disabledModules ?? []), id])),
      enabledModules: on ? Array.from(new Set([...(o.enabledModules ?? []), id])) : (o.enabledModules ?? []).filter((x) => x !== id),
    }));
  }

  // ── Campi
  const ent = cfg.entities[entityKey];
  const custom = ov.customFields?.[entityKey] ?? [];
  function addField(e: React.FormEvent) {
    e.preventDefault();
    if (!nf.label.trim()) return toast.error('Dai un nome al campo.');
    let key = toFieldKey(nf.label);
    while (ent.fields.some((f) => f.key === key)) key += '2';
    const options = nf.options.split(',').map((s) => s.trim()).filter(Boolean);
    if (nf.type === 'select' && options.length < 2) return toast.error('Indica almeno due opzioni separate da virgola.');
    const field: FieldDef = { key, label: nf.label.trim(), type: nf.type, ...(nf.type === 'select' ? { options } : {}), ...(nf.showInList ? { showInList: true } : {}) };
    update((o) => ({ ...o, customFields: { ...o.customFields, [entityKey]: [...(o.customFields?.[entityKey] ?? []), field] } }));
    setNf({ label: '', type: 'text', options: '', showInList: false });
    toast.success(`Campo «${field.label}» aggiunto a ${ent.labelPlural}`);
  }

  // ── Import / export
  function doExport() {
    downloadFile(JSON.stringify(exported, null, 2), `impostazioni-${slugify(tenant.profile.name)}.gmc.json`);
    track('action.run', 'config.export');
    toast.success('Impostazioni salvate nella cartella Download');
  }
  async function onImportFile(file?: File) {
    if (!file) return;
    try {
      const json = JSON.parse(await file.text());
      setImp(importConfig(json, cfg));
    } catch {
      setImp({ ok: false, errors: ['Questo file non contiene impostazioni del gestionale.'], warnings: [] });
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  return (
    <div>
      <PageHeader
        icon={<SlidersHorizontal />}
        title="La mia configurazione"
        description="Scegli quali moduli usare, aggiungi campi e accendi le automazioni. Puoi anche copiare queste impostazioni su un'altra sede."
        actions={
          <>
            <Button variant="outline" onClick={doExport}>
              <Download /> Salva impostazioni
            </Button>
            {allowed && (
              <>
                <Button variant="outline" onClick={() => fileRef.current?.click()}>
                  <FileUp /> Carica impostazioni
                </Button>
                <Button variant="ghost" onClick={() => setResetOpen(true)}>
                  <RotateCcw /> Ripristina
                </Button>
              </>
            )}
            <input ref={fileRef} type="file" accept=".json,application/json" className="hidden" onChange={(e) => onImportFile(e.target.files?.[0])} />
          </>
        }
      />
      {!allowed && <p className="mb-4 rounded-md bg-muted px-4 py-3 text-sm text-muted-foreground">Solo un amministratore può modificare la configurazione. Puoi comunque salvarla su file.</p>}

      <Tabs defaultValue="moduli">
        <TabsList className="flex-wrap">
          <TabsTrigger value="moduli">Moduli e menu</TabsTrigger>
          <TabsTrigger value="campi">Campi personalizzati</TabsTrigger>
          <TabsTrigger value="automazioni">Automazioni</TabsTrigger>
          <TabsTrigger value="copia">Copia su un'altra sede</TabsTrigger>
        </TabsList>

        <TabsContent value="moduli">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Moduli attivi e ordine del menu</CardTitle>
              <CardDescription>Ogni interruttore è una feature flag. I moduli non previsti dal tuo settore si possono attivare qui.</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="divide-y">
                {movable.map((m) => {
                  const Icon = getIcon(m.icon);
                  const def = getModuleDefinition(m.id) ?? (cfg.entities[m.id] ? { description: cfg.entities[m.id].description ?? `Archivio ${cfg.entities[m.id].labelPlural.toLowerCase()}` } : undefined);
                  const idx = cfg.modules.findIndex((x) => x.id === m.id);
                  return (
                    <li key={m.id} className="flex items-center gap-3 py-2.5">
                      <Icon className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
                      <div className="min-w-0 flex-1">
                        <Input
                          aria-label={`Etichetta di ${m.label}`}
                          className="h-8 max-w-xs border-transparent bg-transparent px-1 font-medium shadow-none hover:border-input"
                          defaultValue={m.label}
                          disabled={!allowed}
                          onBlur={(e) => {
                            const v = e.target.value.trim();
                            if (v && v !== m.label) update((o) => ({ ...o, labels: { ...o.labels, [m.id]: v } }));
                          }}
                        />
                        <p className="truncate px-1 text-xs text-muted-foreground">
                          {def?.description}
                          {!m.defaultOn && ' · non incluso di default'}
                        </p>
                      </div>
                      {allowed && (
                        <div className="flex">
                          <Button variant="ghost" size="icon" aria-label="Sposta su" disabled={idx <= 1} onClick={() => move(m.id, -1)}>
                            <ArrowUp />
                          </Button>
                          <Button variant="ghost" size="icon" aria-label="Sposta giù" disabled={idx >= cfg.modules.length - 1} onClick={() => move(m.id, 1)}>
                            <ArrowDown />
                          </Button>
                        </div>
                      )}
                      <Switch aria-label={`Attiva ${m.label}`} checked={m.enabled} disabled={!allowed} onCheckedChange={(c) => toggleModule(m.id, c)} />
                    </li>
                  );
                })}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="campi">
          <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
            <Card>
              <CardHeader className="flex-row items-center justify-between gap-3">
                <CardTitle className="text-base">Campi di</CardTitle>
                <NativeSelect aria-label="Entità" className="max-w-xs" value={entityKey} onChange={(e) => setEntityKey(e.target.value)}>
                  {Object.values(cfg.entities).map((e) => (
                    <option key={e.key} value={e.key}>
                      {e.labelPlural}
                    </option>
                  ))}
                </NativeSelect>
              </CardHeader>
              <CardContent>
                <ul className="divide-y text-sm">
                  {ent.fields.map((f) => {
                    const isCustom = custom.some((c) => c.key === f.key);
                    return (
                      <li key={f.key} className="flex items-center gap-3 py-2">
                        <span className="flex-1">
                          {f.label} <span className="text-xs text-muted-foreground">({FIELD_TYPES.find((t) => t.v === f.type)?.l ?? f.type})</span>
                        </span>
                        {isCustom && <span className="rounded bg-[hsl(var(--highlight)/0.3)] px-1.5 text-xs">personalizzato</span>}
                        {f.showInList && <span className="text-xs text-muted-foreground">in elenco</span>}
                        {isCustom && allowed && (
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Rimuovi ${f.label}`}
                            onClick={() => update((o) => ({ ...o, customFields: { ...o.customFields, [entityKey]: custom.filter((c) => c.key !== f.key) } }))}
                          >
                            <Trash2 className="text-muted-foreground" />
                          </Button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </CardContent>
            </Card>
            {allowed && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Nuovo campo</CardTitle>
                  <CardDescription>Compare subito nelle schede di {ent.labelPlural.toLowerCase()}.</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={addField} className="grid gap-3">
                    <div className="grid gap-1.5">
                      <Label htmlFor="nf-label">Nome del campo</Label>
                      <Input id="nf-label" value={nf.label} onChange={(e) => setNf((s) => ({ ...s, label: e.target.value }))} placeholder="Es. Vista mare" />
                    </div>
                    <div className="grid gap-1.5">
                      <Label htmlFor="nf-type">Tipo</Label>
                      <NativeSelect id="nf-type" value={nf.type} onChange={(e) => setNf((s) => ({ ...s, type: e.target.value as FieldType }))}>
                        {FIELD_TYPES.map((t) => (
                          <option key={t.v} value={t.v}>
                            {t.l}
                          </option>
                        ))}
                      </NativeSelect>
                    </div>
                    {nf.type === 'select' && (
                      <div className="grid gap-1.5">
                        <Label htmlFor="nf-opt">Opzioni (separate da virgola)</Label>
                        <Input id="nf-opt" value={nf.options} onChange={(e) => setNf((s) => ({ ...s, options: e.target.value }))} placeholder="Alta, Media, Bassa" />
                      </div>
                    )}
                    <label className="flex items-center gap-2 text-sm">
                      <Switch checked={nf.showInList} onCheckedChange={(c) => setNf((s) => ({ ...s, showInList: c }))} /> Mostra come colonna in elenco
                    </label>
                    <Button type="submit">
                      <Plus /> Aggiungi campo
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="automazioni">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Automazioni</CardTitle>
              <CardDescription>Regole che generano avvisi e notifiche. Quelle aggiunte dagli adattamenti compaiono qui.</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="divide-y">
                {cfg.automations.map((a) => (
                  <li key={a.id} className="flex items-center gap-4 py-3">
                    <div className="flex-1">
                      <p className="text-sm font-medium">{a.name}</p>
                      <p className="text-sm text-muted-foreground">{a.description}</p>
                    </div>
                    <Switch aria-label={`Attiva ${a.name}`} checked={a.enabled} disabled={!allowed} onCheckedChange={(c) => update((o) => ({ ...o, automations: { ...o.automations, [a.id]: c } }))} />
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="copia">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Usa le stesse impostazioni su un&apos;altra sede</CardTitle>
              <CardDescription>
                Hai un secondo locale o vuoi passare le tue impostazioni a un collega? Salvale in un file e caricale nell&apos;altra azienda.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6">
              <ol className="grid gap-3 sm:grid-cols-3">
                {[
                  { icon: Download, t: 'Salva', d: 'Premi «Salva impostazioni»: il file finisce nella cartella Download.' },
                  { icon: Copy, t: 'Sposta', d: 'Invia il file via email o copialo su una chiavetta.' },
                  { icon: FileUp, t: 'Carica', d: 'Nell’altra azienda premi «Carica impostazioni» e conferma.' },
                ].map((st, i) => (
                  <li key={st.t} className="rounded-lg border bg-muted/40 p-4">
                    <span className="flex items-center gap-2 font-medium">
                      <span className="grid h-7 w-7 place-items-center rounded-full bg-primary text-xs text-primary-foreground">{i + 1}</span>
                      {st.t}
                    </span>
                    <p className="mt-2 text-sm text-muted-foreground">{st.d}</p>
                  </li>
                ))}
              </ol>
              <div>
                <p className="mb-2 text-sm font-medium">Cosa contiene il file</p>
                <ul className="grid gap-2 text-sm sm:grid-cols-3">
                  <li className="rounded-md border px-3 py-2">
                    <span className="font-display text-xl font-semibold">{cfg.menu.length}</span> moduli attivi, nell&apos;ordine del tuo menu
                  </li>
                  <li className="rounded-md border px-3 py-2">
                    <span className="font-display text-xl font-semibold">{Object.values(ov.customFields ?? {}).reduce((n, f) => n + f.length, 0)}</span> campi aggiunti da te
                  </li>
                  <li className="rounded-md border px-3 py-2">
                    <span className="font-display text-xl font-semibold">{cfg.automations.filter((a) => a.enabled).length}</span> automazioni accese
                  </li>
                </ul>
              </div>
              <p className="flex items-start gap-2 rounded-md bg-primary/5 px-3 py-2.5 text-sm text-foreground">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                Il file contiene solo le impostazioni: nessun cliente, appuntamento o documento.
              </p>
              <Button variant="outline" className="w-fit" onClick={doExport}>
                <Download /> Salva impostazioni
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={!!imp} onOpenChange={(o) => !o && setImp(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{imp?.ok ? 'Carica impostazioni' : 'File non valido'}</DialogTitle>
            <DialogDescription>{imp?.ok ? imp.config?.name ?? 'Controlla le modifiche prima di applicarle.' : 'Il file non è stato salvato da questo gestionale oppure è stato modificato. Prova a salvarlo di nuovo dall’azienda di partenza.'}</DialogDescription>
          </DialogHeader>
          {imp && !imp.ok && (
            <details className="text-sm text-muted-foreground">
              <summary className="cursor-pointer">Dettagli</summary>
              <ul className="mt-2 list-disc pl-5">
                {imp.errors.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            </details>
          )}
          {imp?.ok && (
            <div className="grid gap-3 text-sm">
              <div>
                <p className="font-medium">Cosa cambia</p>
                <ul className="mt-1 list-disc pl-5 text-muted-foreground">
                  {imp.diff?.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </div>
              {imp.warnings.length > 0 && (
                <div className="rounded-md border border-amber-300 bg-amber-50 p-3 text-amber-950">
                  <ul className="list-disc pl-5">
                    {imp.warnings.map((w) => (
                      <li key={w}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}
              <p className="text-muted-foreground">I dati dell&apos;azienda non vengono toccati.</p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setImp(null)}>
              {imp?.ok ? 'Annulla' : 'Chiudi'}
            </Button>
            {imp?.ok && (
              <Button
                onClick={() => {
                  setOverrides(imp.overrides!);
                  track('action.run', 'config.import');
                  toast.success('Impostazioni caricate');
                  setImp(null);
                }}
              >
                Applica impostazioni
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        title="Tornare alla configurazione di default?"
        description={`Menu, campi personalizzati, dashboard e automazioni tornano a quelli standard di ${cfg.sector.name}. I dati restano. Esporta prima la configurazione se vuoi conservarla.`}
        confirmLabel="Reset al default"
        destructive
        onConfirm={() => {
          setOverrides({});
          toast.success('Configurazione ripristinata al default di settore');
        }}
      />
    </div>
  );
}
