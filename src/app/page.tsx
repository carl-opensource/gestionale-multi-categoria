'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { SECTORS } from '@/config/sectors';
import { SectorPreview } from '@/components/sector-preview';
import { BrandLink } from '@/components/brand';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/** Landing: il quadro dei 21 mestieri è l'elemento principale — si sceglie e si vede la configurazione. */
export default function Home() {
  const router = useRouter();
  const [selected, setSelected] = useState(SECTORS[0].id);
  const sector = useMemo(() => SECTORS.find((s) => s.id === selected) ?? SECTORS[0], [selected]);

  function start(sectorId?: string) {
    if (sectorId) sessionStorage.setItem('gmc:preselect', sectorId);
    router.push('/onboarding');
  }

  return (
    <div className="min-h-screen">
      <header className="container flex h-16 items-center justify-between">
        <BrandLink />
        <nav className="flex items-center gap-2">
          <Button variant="ghost" asChild>
            <Link href="/login">Accedi</Link>
          </Button>
          <Button onClick={() => start()}>Crea la tua azienda</Button>
        </nav>
      </header>

      <main>
        <section className="container grid gap-10 pb-16 pt-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:pt-16">
          <div className="max-w-xl">
            <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              Scegli il tuo mestiere. Il gestionale si monta da solo.
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
              Ventuno settori pronti. Menu, campi, dashboard, documenti e automazioni si configurano su quello che fai, e poi
              cambiano con il modo in cui lavori davvero.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" onClick={() => start(sector.id)}>
                Inizia come {sector.name}
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/login">Ho già un account</Link>
              </Button>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">Demo gratuita. I dati restano nel tuo browser.</p>
          </div>

          <div className="rounded-xl border bg-card p-4 shadow-sm sm:p-5">
            <div role="radiogroup" aria-label="Settori" className="grid grid-cols-3 gap-1.5 sm:grid-cols-7">
              {SECTORS.map((s) => (
                <button
                  key={s.id}
                  role="radio"
                  aria-checked={s.id === selected}
                  title={s.name}
                  onClick={() => setSelected(s.id)}
                  className={cn(
                    'flex flex-col items-center gap-1 rounded-md border px-1 py-2 text-center text-[11px] leading-tight transition-colors',
                    s.id === selected ? 'border-primary bg-primary/10 font-medium text-foreground' : 'border-transparent bg-muted/60 text-muted-foreground hover:bg-muted',
                  )}
                >
                  <span className="text-xl" aria-hidden>
                    {s.emoji}
                  </span>
                  <span className="line-clamp-2">{s.name}</span>
                </button>
              ))}
            </div>
            <div className="mt-5 border-t pt-5">
              <p className="mb-3 text-sm">
                <span className="font-medium">{sector.name}</span>
                <span className="text-muted-foreground"> — {sector.description}</span>
              </p>
              <SectorPreview sector={sector} />
            </div>
          </div>
        </section>

        <section className="border-t bg-card">
          <div className="container grid gap-12 py-16 md:grid-cols-2">
            <div>
              <h2 className="font-display text-2xl font-semibold tracking-tight">Si adatta a come lavori</h2>
              <p className="mt-3 max-w-prose text-muted-foreground">
                Il gestionale osserva quali moduli apri, quali campi compili e quali azioni ripeti. Quando nota uno schema, ti
                propone una modifica. Decidi tu se applicarla, e puoi sempre tornare indietro.
              </p>
              <div className="note-highlight mt-6 rounded-md p-4 text-sm">
                <p className="font-medium">Modulo più usato in cima</p>
                <p className="mt-1 text-muted-foreground">
                  Il tuo settore è Ristorazione, ma il <span className="marker text-foreground">61%</span> del tuo tempo è nel modulo
                  Magazzino. Vuoi spostarlo in cima al menu e attivare gli avvisi scorte?
                </p>
              </div>
            </div>
            <div>
              <h2 className="font-display text-2xl font-semibold tracking-tight">La configurazione è tua</h2>
              <p className="mt-3 max-w-prose text-muted-foreground">
                Scarica la tua configurazione in un file JSON documentato, modificala, importala su un&apos;altra installazione o
                condividila con chi fa il tuo stesso mestiere. Il file contiene solo la configurazione, mai i dati dei clienti.
              </p>
              <pre className="mt-6 overflow-x-auto rounded-md bg-[hsl(216_28%_15%)] p-4 text-xs leading-relaxed text-white/90">
{`{
  "kind": "gmc-sector-config",
  "schemaVersion": 1,
  "sectorId": "ristorazione",
  "modules": [{ "id": "magazzino", "enabled": true }, …],
  "customFields": { "tavoli": [{ "key": "vistaMare", … }] },
  "dashboard": […],
  "automations": […]
}`}
              </pre>
            </div>
          </div>
        </section>
      </main>

      <footer className="container flex flex-col gap-2 py-8 text-sm text-muted-foreground sm:flex-row sm:justify-between">
        <span>Gestionale Multi-Categoria — progetto open source.</span>
        <a className="underline-offset-4 hover:underline" href="https://github.com/carl-opensource/gestionale-multi-categoria">
          Codice su GitHub
        </a>
      </footer>
    </div>
  );
}
