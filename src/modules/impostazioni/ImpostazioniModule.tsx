'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Settings, TriangleAlert } from 'lucide-react';
import { toast } from 'sonner';
import type { ModuleProps } from '@/core/modules/registry';
import type { CompanyProfile } from '@/core/tenant/model';
import { useApp, useRole } from '@/core/tenant/store';
import { can } from '@/core/permissions';
import { changeSector } from '@/core/tenant/create';
import { detachTenant } from '@/core/auth/auth';
import { storage } from '@/core/storage';
import { CORE_ENTITY_KEYS } from '@/core/config/core-entities';
import { SectorPicker } from '@/core/onboarding/SectorPicker';
import { getSector } from '@/config/sectors';
import { ConfirmDialog } from '@/components/entity/record-dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input, Label } from '@/components/ui/input';
import { PageHeader } from '@/components/ui/states';
import { downloadFile } from '@/lib/utils';

const FIELDS: { key: keyof CompanyProfile; label: string; type?: string }[] = [
  { key: 'name', label: 'Nome azienda' },
  { key: 'vat', label: 'Partita IVA' },
  { key: 'fiscalCode', label: 'Codice fiscale' },
  { key: 'address', label: 'Indirizzo' },
  { key: 'city', label: 'Città' },
  { key: 'email', label: 'Email', type: 'email' },
  { key: 'phone', label: 'Telefono', type: 'tel' },
];

export default function ImpostazioniModule({ cfg }: ModuleProps) {
  const router = useRouter();
  const tenant = useApp((s) => s.tenant)!;
  const user = useApp((s) => s.user)!;
  const { mutate, setTenant } = useApp();
  const allowed = can(useRole(), 'manageSettings');
  const [p, setP] = useState<CompanyProfile>(tenant.profile);
  const [sectorOpen, setSectorOpen] = useState(false);
  const [newSector, setNewSector] = useState<string | null>(null);
  const [loadDemo, setLoadDemo] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  useEffect(() => setP(tenant.profile), [tenant.profile]);

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!p.name.trim()) return toast.error('Il nome azienda è obbligatorio.');
    mutate((d) => {
      d.profile = p;
    });
    toast.success('Impostazioni salvate');
  }

  function onLogo(file?: File) {
    if (!file) return;
    if (file.size > 300_000) return toast.error('Il logo deve pesare meno di 300 KB.');
    const r = new FileReader();
    r.onload = () => setP((x) => ({ ...x, logo: String(r.result) }));
    r.readAsDataURL(file);
  }

  const specific = Object.entries(tenant.records).filter(([k, v]) => !CORE_ENTITY_KEYS.includes(k as never) && v.length);
  const lost = specific.reduce((s, [, v]) => s + v.length, 0);

  function doChangeSector() {
    if (!newSector) return;
    const { tenant: next, backup } = changeSector(tenant, newSector, loadDemo);
    downloadFile(JSON.stringify(backup, null, 2), `backup-${tenant.sectorId}-${new Date().toISOString().slice(0, 10)}.json`);
    setTenant(next);
    setSectorOpen(false);
    toast.success(`Settore cambiato in ${getSector(newSector)?.name}`, { description: 'Backup dei dati precedenti scaricato.' });
    router.push('/app/dashboard');
  }

  return (
    <div>
      <PageHeader icon={<Settings />} title="Impostazioni" description="Dati dell'azienda, branding e settore." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Azienda e branding</CardTitle>
            <CardDescription>Compaiono nell&apos;intestazione dei documenti PDF.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
              {FIELDS.map((f) => (
                <div key={f.key} className={f.key === 'name' ? 'grid gap-1.5 sm:col-span-2' : 'grid gap-1.5'}>
                  <Label htmlFor={`p-${f.key}`}>{f.label}</Label>
                  <Input id={`p-${f.key}`} type={f.type ?? 'text'} disabled={!allowed} value={String(p[f.key] ?? '')} onChange={(e) => setP((x) => ({ ...x, [f.key]: e.target.value }))} />
                </div>
              ))}
              <div className="grid gap-1.5">
                <Label htmlFor="p-color">Colore brand</Label>
                <div className="flex items-center gap-2">
                  <input id="p-color" type="color" disabled={!allowed} value={p.brandColor} onChange={(e) => setP((x) => ({ ...x, brandColor: e.target.value }))} className="h-9 w-12 cursor-pointer rounded border bg-transparent" />
                  <span className="text-sm tabular-nums text-muted-foreground">{p.brandColor}</span>
                </div>
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="p-logo">Logo</Label>
                <div className="flex items-center gap-2">
                  {p.logo && <img src={p.logo} alt="Logo attuale" className="h-9 w-9 rounded border object-contain" />}
                  <Input id="p-logo" type="file" accept="image/*" disabled={!allowed} onChange={(e) => onLogo(e.target.files?.[0])} className="text-xs" />
                </div>
              </div>
              {allowed && (
                <div className="sm:col-span-2">
                  <Button type="submit">Salva impostazioni</Button>
                </div>
              )}
            </form>
          </CardContent>
        </Card>

        <div className="grid content-start gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Settore di attività</CardTitle>
              <CardDescription>
                Attuale: {cfg.sector.emoji} {cfg.sector.name}
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 text-sm">
              <p className="text-muted-foreground">
                Cambiando settore il gestionale si riconfigura. {cfg.entities.clienti.labelPlural}, appuntamenti e documenti vengono migrati; i dati
                specifici del settore attuale vengono salvati in un file di backup e poi rimossi.
              </p>
              {allowed && (
                <Button variant="outline" className="justify-self-start" onClick={() => (setNewSector(null), setSectorOpen(true))}>
                  Cambia settore
                </Button>
              )}
            </CardContent>
          </Card>
          {allowed && tenant.ownerId === user.id && (
            <Card className="border-destructive/40">
              <CardHeader>
                <CardTitle className="text-base text-destructive">Elimina azienda</CardTitle>
                <CardDescription>Cancella questa azienda e tutti i suoi dati da questo browser.</CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
                  Elimina azienda
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <Dialog open={sectorOpen} onOpenChange={setSectorOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Cambia settore</DialogTitle>
            <DialogDescription>Scegli il nuovo settore. Prima di applicare vedrai cosa succede ai dati.</DialogDescription>
          </DialogHeader>
          <SectorPicker value={newSector} onChange={setNewSector} />
          {newSector && newSector !== tenant.sectorId && (
            <div className="grid gap-3 rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
              <p className="flex items-center gap-2 font-medium">
                <TriangleAlert className="h-4 w-4" /> Cosa succede passando a {getSector(newSector)?.name}
              </p>
              <ul className="list-disc pl-5">
                <li>Migrati: {CORE_ENTITY_KEYS.map((k) => `${tenant.records[k]?.length ?? 0} ${cfg.entities[k].labelPlural.toLowerCase()}`).join(', ')}.</li>
                <li>
                  {lost
                    ? `Rimossi dopo il backup: ${specific.map(([k, v]) => `${v.length} ${cfg.entities[k]?.labelPlural.toLowerCase() ?? k}`).join(', ')}.`
                    : 'Nessun dato specifico da rimuovere.'}
                </li>
                <li>Personalizzazioni di menu, campi e dashboard tornano al default del nuovo settore.</li>
                <li>Un file di backup con tutti i dati viene scaricato automaticamente.</li>
              </ul>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={loadDemo} onChange={(e) => setLoadDemo(e.target.checked)} /> Carica anche i dati di esempio del nuovo settore
              </label>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSectorOpen(false)}>
              Annulla
            </Button>
            <Button disabled={!newSector || newSector === tenant.sectorId} onClick={doChangeSector}>
              Scarica backup e cambia settore
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Eliminare ${tenant.profile.name}?`}
        description="Tutti i dati dell'azienda verranno cancellati da questo browser. L'operazione non si può annullare."
        confirmLabel="Elimina definitivamente"
        destructive
        onConfirm={() => {
          storage.deleteTenant(tenant.id);
          const next = detachTenant(user.id, tenant.id);
          useApp.getState().hydrate();
          router.push(next ? '/app/dashboard' : '/onboarding');
        }}
      />
    </div>
  );
}
