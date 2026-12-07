'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Copy, Download, Info, MessageCircle, Smartphone, UserPlus, Users } from 'lucide-react';
import { toast } from 'sonner';
import type { ModuleProps } from '@/core/modules/registry';
import { useApp } from '@/core/tenant/store';
import { ROLE_LABELS } from '@/core/permissions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/states';
import { InstallSteps } from '@/components/pwa/InstallSteps';
import { useInstall, type InstallPlatform } from '@/components/pwa/useInstall';
import { cn } from '@/lib/utils';

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const PLATFORMS: { id: InstallPlatform; label: string }[] = [
  { id: 'android', label: 'Android' },
  { id: 'ios', label: 'iPhone e iPad' },
  { id: 'desktop', label: 'Computer' },
];

export default function AppModule(_: ModuleProps) {
  const tenant = useApp((s) => s.tenant)!;
  const user = useApp((s) => s.user);
  const { ready, installed, canInstall, install, platform } = useInstall();
  const [shown, setShown] = useState<InstallPlatform | null>(null);
  const [link, setLink] = useState('');
  const [qr, setQr] = useState('');

  const tab = shown ?? platform;

  useEffect(() => {
    setLink(`${window.location.origin}${BASE_PATH}/login/`);
  }, []);

  useEffect(() => {
    if (!link) return;
    let alive = true;
    import('qrcode')
      .then((QR) => QR.toDataURL(link, { width: 480, margin: 1, color: { dark: '#1C2431', light: '#FFFFFF' } }))
      .then((url) => alive && setQr(url))
      .catch(() => alive && setQr(''));
    return () => {
      alive = false;
    };
  }, [link]);

  async function onInstall() {
    const outcome = await install();
    if (outcome === 'accepted') toast.success('App installata: la trovi tra le tue app.');
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link);
      toast.success('Link copiato');
    } catch {
      toast.error('Non riesco a copiare: tieni premuto sul link e copialo a mano.');
    }
  }

  const company = tenant.profile.name || 'il nostro gestionale';
  const whatsappText = `Ciao! Per lavorare con ${company} installa l'app del gestionale da qui: ${link}`;
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(whatsappText)}`;

  return (
    <div>
      <PageHeader
        icon={<Smartphone />}
        title="App e dipendenti"
        description="Usa il gestionale come un'app su telefono, tablet e computer, e dallo a chi lavora con te."
      />

      <div className="grid gap-6 lg:grid-cols-2 [&>*]:min-w-0">
        {/* Installa su questo dispositivo */}
        <Card>
          <CardHeader>
            <CardTitle>Installa su questo dispositivo</CardTitle>
            <CardDescription>
              Un&apos;icona tra le tue app: il gestionale si apre con un tocco, a schermo intero, senza cercarlo nel browser.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {!ready ? (
              <div className="h-11" />
            ) : installed ? (
              <div className="flex items-center gap-3 rounded-lg border border-primary/30 bg-primary/5 p-4 text-sm">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" />
                <span>Stai già usando l&apos;app installata su questo dispositivo.</span>
              </div>
            ) : canInstall ? (
              <Button size="lg" className="w-full sm:w-auto" onClick={onInstall}>
                <Download /> Installa l&apos;app
              </Button>
            ) : (
              <p className="text-sm text-muted-foreground">
                Su questo dispositivo l&apos;installazione si fa dal menu del browser: segui i passaggi qui sotto.
              </p>
            )}

            <div>
              <div className="mb-3 inline-flex rounded-md border bg-muted/40 p-0.5" role="tablist" aria-label="Tipo di dispositivo">
                {PLATFORMS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    role="tab"
                    aria-selected={tab === p.id}
                    onClick={() => setShown(p.id)}
                    className={cn(
                      'rounded px-3 py-1.5 text-xs font-medium transition-colors',
                      tab === p.id ? 'bg-card shadow-sm' : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <InstallSteps platform={tab} />
            </div>
          </CardContent>
        </Card>

        {/* Dai l'app ai dipendenti */}
        <Card>
          <CardHeader>
            <CardTitle>Dai l&apos;app ai tuoi dipendenti</CardTitle>
            <CardDescription>
              Fai inquadrare il codice con la fotocamera del telefono, oppure manda il link su WhatsApp.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
              <div className="flex h-44 w-44 shrink-0 items-center justify-center rounded-lg border bg-white p-2">
                {qr ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={qr} alt="Codice da inquadrare per aprire il gestionale" className="h-full w-full" />
                ) : (
                  <div className="h-full w-full animate-pulse rounded bg-muted" />
                )}
              </div>
              <div className="w-full min-w-0 space-y-3">
                <div className="truncate rounded-md border bg-muted/40 px-3 py-2 font-mono text-xs" title={link}>
                  {link || '…'}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={copyLink} disabled={!link}>
                    <Copy /> Copia link
                  </Button>
                  <Button asChild size="sm" className="bg-[#1FA855] text-white hover:bg-[#1FA855]/90">
                    <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                      <MessageCircle /> Invia su WhatsApp
                    </a>
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Chi apre il link entra nel gestionale e può installarlo sul suo telefono con gli stessi passaggi.
                </p>
              </div>
            </div>

            <div className="flex gap-3 rounded-lg border border-amber-300/60 bg-amber-50 p-3 text-sm text-amber-950">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                Per ora ogni telefono ha i suoi dati. Con l&apos;attivazione degli account online, tu e i tuoi dipendenti
                vedrete gli stessi clienti e appuntamenti.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Il team */}
      <Card className="mt-6">
        <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" /> Il tuo team
            </CardTitle>
            <CardDescription>Le persone che lavorano nel gestionale e cosa possono fare.</CardDescription>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/app/utenti/">
              <UserPlus /> Aggiungi persone
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {tenant.members.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nessuna persona nel team.</p>
          ) : (
            <ul className="divide-y">
              {tenant.members.map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {m.name}
                      {m.userId && m.userId === user?.id && <span className="ml-2 text-xs text-muted-foreground">(tu)</span>}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">{m.email}</p>
                  </div>
                  <Badge variant="secondary">{ROLE_LABELS[m.role]}</Badge>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
