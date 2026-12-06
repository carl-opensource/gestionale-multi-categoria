'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, Check, Github, Lock, Plus, Sparkles } from 'lucide-react';
import { SECTORS } from '@/config/sectors';
import { SECTOR_FAMILIES, type SectorConfig, type SectorFamily } from '@/core/types';
import { resolveConfig } from '@/core/config/resolve';
import { ONBOARDING_STEPS } from '@/core/onboarding/steps';
import { BrandMark } from '@/components/brand';
import { getIcon } from '@/lib/icons';
import { cn } from '@/lib/utils';
import { HeroMock } from '@/components/landing/HeroMock';
import { Bento } from '@/components/landing/Bento';
import { sectorIcon } from '@/components/landing/sector-icons';
import { useLandingMotion } from '@/components/landing/useLandingMotion';
import '@/components/landing/landing.css';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const REPO = 'https://github.com/carl-opensource/gestionale-multi-categoria';

/** Conteggi reali, calcolati dalle configurazioni incluse. */
const STATS = (() => {
  let entities = 0;
  let automations = 0;
  let docs = 0;
  for (const s of SECTORS) {
    entities += s.entities.length;
    automations += s.automations.length;
    docs += s.documents.length;
  }
  return [
    { n: SECTORS.length, label: 'settori pronti, ognuno con il suo menu e i suoi campi' },
    { n: entities, label: 'moduli specifici, dalla sala tavoli ai cantieri' },
    { n: automations, label: 'automazioni già scritte per i casi di ogni giorno' },
    { n: docs, label: 'modelli di documento tra preventivi, fatture e ricevute' },
  ];
})();

const FAQ = [
  {
    q: 'Quanto costa provarlo?',
    a: 'Niente. Questa è una demo completa e gratuita: crei la tua azienda, scegli il settore e usi tutti i moduli, senza carta di credito.',
  },
  {
    q: 'Dove finiscono i miei dati?',
    a: 'Restano nel tuo browser (localStorage). Nessun dato viene inviato a un server. Se cancelli i dati del browser li perdi: per questo puoi esportare elenchi e report in Excel e PDF.',
  },
  {
    q: 'Posso cambiare settore dopo?',
    a: 'Sì. Dalle impostazioni scegli un altro settore: i dati compatibili (clienti, appuntamenti, documenti) vengono migrati, e prima di qualsiasi cancellazione ricevi un avviso chiaro.',
  },
  {
    q: 'Cosa fa esattamente la configurazione adattiva?',
    a: 'Osserva come usi il gestionale e propone modifiche: spostare in alto un modulo, attivare un promemoria, mostrare un campo che compili sempre. Nulla cambia senza il tuo clic, e ogni modifica finisce in un registro che puoi annullare.',
  },
  {
    q: 'Posso portare la configurazione su un’altra azienda?',
    a: 'Sì. Esporti la configurazione in un file JSON con schema pubblico, la modifichi e la reimporti dove vuoi. Il file contiene solo la struttura: nessun dato dei tuoi clienti.',
  },
  {
    q: 'Quante persone possono usarlo?',
    a: 'Puoi creare utenti con tre ruoli: amministratore, operatore e visualizzatore. Nella demo l’accesso è simulato e locale al browser.',
  },
];

function Words({ text, className }: { text: string; className?: string }) {
  return (
    <>
      {text.split(' ').map((w, i, arr) => (
        <Fragment key={i}>
          <span className={cn('w', className)}>{w}</span>
          {i < arr.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </>
  );
}

function SectorChip({ s, checked, onSelect }: { s: SectorConfig; checked: boolean; onSelect: () => void }) {
  const Icon = getIcon(sectorIcon(s.id));
  return (
    <button type="button" role="radio" aria-checked={checked} className="lp-chip" onClick={onSelect}>
      <Icon aria-hidden />
      {s.name}
    </button>
  );
}

export default function Home() {
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const [heroSel, setHeroSel] = useState(SECTORS[0].id);
  const [pickSel, setPickSel] = useState(SECTORS[0].id);
  const [scrolled, setScrolled] = useState(false);
  const heroSector = useMemo(() => SECTORS.find((s) => s.id === heroSel) ?? SECTORS[0], [heroSel]);
  const pickSector = useMemo(() => SECTORS.find((s) => s.id === pickSel) ?? SECTORS[0], [pickSel]);
  const pickCfg = useMemo(() => resolveConfig(pickSector, {}), [pickSector]);
  const families = useMemo(() => {
    const map = new Map<SectorFamily, SectorConfig[]>();
    for (const s of SECTORS) map.set(s.family, [...(map.get(s.family) ?? []), s]);
    return [...map.entries()];
  }, []);

  useLandingMotion(root);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  function start(sectorId?: string) {
    if (sectorId) sessionStorage.setItem('gmc:preselect', sectorId);
    router.push('/onboarding');
  }

  const PickIcon = getIcon(sectorIcon(pickSector.id));

  return (
    <div ref={root} className="lp min-h-screen">
      {/* ───────── Nav ───────── */}
      <header className="lp-nav" data-scrolled={scrolled}>
        <Link href="/" className="flex min-w-0 items-center gap-2 font-display text-[15px] font-semibold tracking-tight">
          <BrandMark className="h-6 w-6 shrink-0" />
          <span className="truncate">
            <span className="hidden sm:inline">Gestionale </span>Multi-Categoria
          </span>
        </Link>
        <nav className="hidden items-center gap-7 md:flex" aria-label="Sezioni">
          <a className="lp-link" href="#funzioni">
            Funzioni
          </a>
          <a className="lp-link" href="#come">
            Come funziona
          </a>
          <a className="lp-link" href="#settori">
            Settori
          </a>
          <a className="lp-link" href="#domande">
            Domande
          </a>
        </nav>
        <div className="flex shrink-0 items-center gap-1.5">
          <Link href="/login" className="lp-btn lp-btn-sm hidden text-[#3f3f46] hover:text-[#09090b] sm:inline-flex">
            Accedi
          </Link>
          <button type="button" className="lp-btn lp-btn-dark lp-btn-sm" onClick={() => start()}>
            <span className="sm:hidden">Inizia</span>
            <span className="hidden sm:inline">Crea la tua azienda</span>
          </button>
        </div>
      </header>

      <main>
        {/* ───────── Hero ───────── */}
        <section className="lp-hero lp-noise" aria-labelledby="hero-title">
          <span className="lp-glow e1" aria-hidden />
          <span className="lp-glow g1" aria-hidden />

          <div className="relative z-[1] mx-auto max-w-[1180px] px-5 text-center sm:px-8">
            <p data-hero-fade className="lp-eyebrow">
              <span className="dot">
                <Sparkles className="h-3 w-3" aria-hidden />
              </span>
              Un gestionale, {SECTORS.length} mestieri
            </p>

            <h1
              id="hero-title"
              data-hero-title
              className="lp-display mx-auto mt-6 max-w-[14ch] text-[clamp(42px,6.6vw,96px)]"
              style={{ perspective: '800px' }}
            >
              <span className="lp-metal">
                <Words text="Scegli il tuo" />{' '}
                <span className="lp-hpill" aria-hidden>
                  {(['Utensils', 'Scissors', 'HardHat'] as const).map((n) => {
                    const I = getIcon(n);
                    return (
                      <i key={n}>
                        <I />
                      </i>
                    );
                  })}
                </span>{' '}
                <Words text="mestiere." />
              </span>{' '}
              <span className="lp-fade">
                <Words text="Il gestionale si monta da solo." />
              </span>
            </h1>

            <p data-hero-fade className="lp-lead mx-auto mt-7 max-w-[58ch]">
              Menu, campi, dashboard, documenti e automazioni si configurano su quello che fai. Poi cambiano con il modo in
              cui lavori davvero.
            </p>

            <div data-hero-fade className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <button type="button" className="lp-btn lp-btn-dark" onClick={() => start(heroSector.id)}>
                Inizia come {heroSector.name}
                <ArrowRight className="h-4 w-4" aria-hidden />
              </button>
              <Link href="/login" className="lp-btn lp-btn-light">
                Ho già un account
              </Link>
            </div>
            <p data-hero-fade className="mt-4 inline-flex items-center gap-1.5 text-[13px] text-[#71717a]">
              <Lock className="h-3.5 w-3.5" aria-hidden /> Demo gratuita. I dati restano nel tuo browser.
            </p>

            <div data-hero-fade className="mt-12">
              <p id="hero-pick" className="mb-3 text-[13px] text-[#52525b]">
                Prova un settore e guarda il gestionale cambiare
              </p>
              <div
                role="radiogroup"
                aria-labelledby="hero-pick"
                className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-3 sm:mx-auto sm:max-w-[980px] sm:flex-wrap sm:justify-center sm:overflow-visible"
              >
                {SECTORS.map((s) => (
                  <SectorChip key={s.id} s={s} checked={s.id === heroSel} onSelect={() => setHeroSel(s.id)} />
                ))}
              </div>
            </div>

            <div data-hero-mock className="mx-auto mb-[-90px] mt-8 max-w-[1080px] text-left sm:mb-[-120px]">
              <HeroMock sector={heroSector} />
            </div>
          </div>

          <a href="#funzioni" className="lp-notch">
            Scorri per scoprire <ArrowDown className="h-3.5 w-3.5" aria-hidden />
          </a>
        </section>

        {/* ───────── Marquee settori ───────── */}
        <section aria-label="Settori supportati" className="grid gap-4 py-14">
          {[SECTORS.slice(0, 11), SECTORS.slice(11)].map((row, r) => (
            <div key={r} className="lp-marquee" data-reverse={r === 1 ? '' : undefined} aria-hidden>
              <div className="lp-marquee-track">
                {[...row, ...row].map((s, i) => {
                  const I = getIcon(sectorIcon(s.id));
                  return (
                    <span key={i} className="flex items-center gap-2.5 whitespace-nowrap font-display text-[22px] font-medium tracking-[-0.02em] text-[#a1a1aa]">
                      <I className="h-5 w-5" />
                      {s.name}
                    </span>
                  );
                })}
              </div>
            </div>
          ))}
          <p className="sr-only">{SECTORS.map((s) => s.name).join(', ')}</p>
        </section>

        {/* ───────── Bento funzioni ───────── */}
        <section id="funzioni" className="mx-auto max-w-[1180px] scroll-mt-28 px-5 py-20 sm:px-8 lg:py-28">
          <div className="mb-12 grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-end">
            <h2 data-split className="lp-h2">
              Su misura per il tuo lavoro, <span className="lp-dim">senza consulenti.</span>
            </h2>
            <p className="lp-lead max-w-[48ch] lg:justify-self-end">
              Ogni settore arriva con i suoi moduli, i suoi campi e le sue regole. Tu parti già dal punto in cui un
              gestionale tradizionale ti farebbe arrivare dopo settimane di configurazione.
            </p>
          </div>
          <Bento />
        </section>

        {/* ───────── Scroll-fill ───────── */}
        <section className="mx-auto max-w-[1180px] px-5 py-20 sm:px-8 lg:py-32">
          <p className="lp-fill max-w-[24ch]">
            Di solito sei tu ad adattarti al software. Qui succede il contrario: il gestionale osserva come lavori, porta in
            alto quello che usi e ti spiega sempre perché.
          </p>
        </section>

        {/* ───────── Numeri ───────── */}
        <section className="relative overflow-hidden py-20 lg:py-28" aria-labelledby="numeri-title">
          <span data-speed="1" className="lp-giant absolute right-[3vw] top-[-1vw]" aria-hidden>
            {SECTORS.length}
          </span>
          <div className="relative mx-auto max-w-[1180px] px-5 sm:px-8">
            <h2 id="numeri-title" data-split className="lp-h2 max-w-[18ch]">
              Tutto pronto <span className="lp-dim">dal primo giorno.</span>
            </h2>
            <dl data-reveal className="mt-14 grid gap-px overflow-hidden rounded-[24px] bg-[#d4d4d8] sm:grid-cols-2 lg:grid-cols-4">
              {STATS.map((s) => (
                <div key={s.label} className="bg-[#f4f4f5] p-7">
                  <dt className="sr-only">{s.label}</dt>
                  <dd>
                    <span className="lp-stat-num" data-count={s.n}>
                      {s.n}
                    </span>
                    <p className="mt-3 max-w-[26ch] text-[14.5px] leading-snug text-[#52525b]">{s.label}</p>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-[13px] text-[#71717a]">Conteggi presi dalle configurazioni di settore incluse nel progetto.</p>
          </div>
        </section>

        {/* ───────── Come funziona ───────── */}
        <section id="come" className="mx-auto max-w-[1180px] scroll-mt-28 px-5 py-20 sm:px-8 lg:py-28">
          <h2 data-split className="lp-h2 mb-12 max-w-[16ch]">
            Tre passi, <span className="lp-dim">poi lavori.</span>
          </h2>
          <div className="lp-story">
            {/* 1 */}
            <article className="lp-story-card grid gap-8 md:grid-cols-2 md:items-center">
              <div>
                <p className="mb-6 flex items-center justify-between text-[13px] text-[#71717a]">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#0f6b5c]" /> Scegli
                  </span>
                  <span className="tabular-nums">1 / 3</span>
                </p>
                <h3 className="font-display text-[clamp(28px,3vw,40px)] font-semibold leading-[1.05] tracking-[-0.035em]">
                  Dici che mestiere fai.
                </h3>
                <p className="lp-lead mt-4 max-w-[42ch]">
                  Ristorante, studio medico, officina, impresa di pulizie: scegli tra {SECTORS.length} settori e il
                  gestionale prepara moduli, campi e menu giusti.
                </p>
              </div>
              <div className="flex flex-wrap gap-2" aria-hidden>
                {SECTORS.slice(0, 12).map((s, i) => {
                  const I = getIcon(sectorIcon(s.id));
                  return (
                    <span key={s.id} className="lp-chip" aria-checked={i === 4}>
                      <I />
                      {s.name}
                    </span>
                  );
                })}
              </div>
            </article>

            {/* 2 */}
            <article className="lp-story-card grid gap-8 md:grid-cols-2 md:items-center">
              <div>
                <p className="mb-6 flex items-center justify-between text-[13px] text-[#71717a]">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#0f6b5c]" /> Rifinisci
                  </span>
                  <span className="tabular-nums">2 / 3</span>
                </p>
                <h3 className="font-display text-[clamp(28px,3vw,40px)] font-semibold leading-[1.05] tracking-[-0.035em]">
                  Guardi l&apos;anteprima e la sistemi.
                </h3>
                <p className="lp-lead mt-4 max-w-[42ch]">
                  Prima di creare l&apos;azienda vedi menu, dashboard e documenti. Spegni quello che non ti serve, scegli
                  colore e logo.
                </p>
              </div>
              <ol className="grid gap-2">
                {ONBOARDING_STEPS.map((st, i) => (
                  <li key={st.id} className="lp-panel flex items-center gap-3 px-4 py-3 text-[14px]">
                    <span
                      className={cn(
                        'grid h-7 w-7 shrink-0 place-items-center rounded-full text-[12px] font-semibold tabular-nums',
                        i < 3 ? 'bg-[#0f6b5c] text-white' : 'bg-[#f4f4f5] text-[#71717a]',
                      )}
                    >
                      {i < 3 ? <Check className="h-3.5 w-3.5" aria-hidden /> : i + 1}
                    </span>
                    <span className={i < 3 ? 'text-[#09090b]' : 'text-[#71717a]'}>{st.title}</span>
                  </li>
                ))}
              </ol>
            </article>

            {/* 3 */}
            <article className="lp-story-card grid gap-8 md:grid-cols-2 md:items-center">
              <div>
                <p className="mb-6 flex items-center justify-between text-[13px] text-[#71717a]">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#0f6b5c]" /> Lavora
                  </span>
                  <span className="tabular-nums">3 / 3</span>
                </p>
                <h3 className="font-display text-[clamp(28px,3vw,40px)] font-semibold leading-[1.05] tracking-[-0.035em]">
                  Lavori. Lui impara come.
                </h3>
                <p className="lp-lead mt-4 max-w-[42ch]">
                  Ogni suggerimento arriva con il motivo, si applica con un clic e resta nel registro{' '}
                  <span className="lp-marker">La tua configurazione si è adattata</span>.
                </p>
              </div>
              <ul className="grid gap-2">
                {[
                  ['Magazzino spostato in cima al menu', 'Lo apri nel 48% delle sessioni'],
                  ['Promemoria preventivi attivato', 'Il 61% restava senza risposta dopo 7 giorni'],
                  ['Campo “Allergie” mostrato in elenco', 'Lo compili nel 92% delle schede'],
                ].map(([t, d]) => (
                  <li key={t} className="lp-panel flex items-start gap-3 px-4 py-3">
                    <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#f2c94c] text-[#09090b]">
                      <Sparkles className="h-3 w-3" aria-hidden />
                    </span>
                    <span className="text-[13.5px]">
                      <span className="block font-medium text-[#09090b]">{t}</span>
                      <span className="block text-[#71717a]">{d}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </section>

        {/* ───────── Scegli il settore ───────── */}
        <section id="settori" className="mx-auto max-w-[1180px] scroll-mt-28 px-5 py-20 sm:px-8 lg:py-28">
          <div className="mb-12 grid gap-5 lg:grid-cols-2 lg:items-end">
            <h2 data-split className="lp-h2">
              Trova il tuo settore. <span className="lp-dim">Parti da lì.</span>
            </h2>
            <p className="lp-lead max-w-[46ch] lg:justify-self-end">
              Seleziona un settore per vedere cosa contiene. Con un clic parti con l&apos;onboarding già impostato.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-start">
            <div role="radiogroup" aria-label="Settori" className="grid gap-7">
              {families.map(([fam, list]) => (
                <div key={fam}>
                  <p className="mb-3 text-[13px] font-medium text-[#52525b]">{SECTOR_FAMILIES[fam]}</p>
                  <div className="flex flex-wrap gap-2">
                    {list.map((s) => (
                      <SectorChip key={s.id} s={s} checked={s.id === pickSel} onSelect={() => setPickSel(s.id)} />
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <aside className="lp-sheen p-6 sm:p-7 lg:sticky lg:top-28" aria-live="polite">
              <div key={pickSector.id} className="lp-swap">
                <div className="flex items-center gap-3">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#0f6b5c] text-white shadow-[inset_0_-3px_0_rgb(0_0_0/.2),0_10px_24px_-10px_rgb(15_107_92/.7)]">
                    <PickIcon className="h-5 w-5" aria-hidden />
                  </span>
                  <div>
                    <h3 className="font-display text-[24px] font-semibold tracking-[-0.03em]">{pickSector.name}</h3>
                    <p className="text-[13px] text-[#71717a]">{SECTOR_FAMILIES[pickSector.family]}</p>
                  </div>
                </div>
                <p className="mt-4 text-[15px] leading-relaxed text-[#3f3f46]">{pickSector.description}</p>

                <p className="mb-2 mt-6 text-[13px] font-medium text-[#52525b]">Nel menu</p>
                <div className="flex flex-wrap gap-1.5">
                  {pickCfg.menu.map((m) => {
                    const I = getIcon(m.icon);
                    return (
                      <span key={m.id} className="lp-panel inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[12.5px] text-[#3f3f46]">
                        <I className="h-3.5 w-3.5 text-[#0f6b5c]" aria-hidden />
                        {m.label}
                      </span>
                    );
                  })}
                </div>

                <dl className="mt-6 grid grid-cols-3 gap-2 text-center">
                  {[
                    [pickCfg.dashboard.length, 'indicatori'],
                    [pickCfg.documents.length, 'documenti'],
                    [pickCfg.automations.length, 'automazioni'],
                  ].map(([n, l]) => (
                    <div key={l as string} className="lp-panel flex flex-col-reverse px-2 py-3">
                      <dt className="text-[12px] text-[#71717a]">{l}</dt>
                      <dd className="font-display text-[26px] font-semibold tracking-[-0.04em] tabular-nums">{n}</dd>
                    </div>
                  ))}
                </dl>

                <button type="button" className="lp-btn lp-btn-accent mt-7 w-full" onClick={() => start(pickSector.id)}>
                  Inizia come {pickSector.name}
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </button>
              </div>
            </aside>
          </div>
        </section>

        {/* ───────── FAQ ───────── */}
        <section id="domande" className="mx-auto max-w-[1180px] scroll-mt-28 px-5 py-20 sm:px-8 lg:py-28">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <h2 data-split className="lp-h2">
                Domande, <span className="lp-dim">risposte.</span>
              </h2>
              <p className="lp-lead mt-5 max-w-[38ch]">Quello che conviene sapere prima di creare la tua azienda.</p>
              <div className="lp-sheen mt-8 max-w-sm p-5">
                <p className="font-medium">Vuoi vedere come è fatto?</p>
                <p className="mt-1 text-[14px] text-[#52525b]">Il codice è aperto, come lo schema della configurazione.</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <a href={REPO} className="lp-btn lp-btn-light lp-btn-sm" target="_blank" rel="noreferrer">
                    <Github className="h-4 w-4" aria-hidden /> Codice
                  </a>
                  <a href={`${BASE}/schema/sector-config.schema.json`} className="lp-btn lp-btn-light lp-btn-sm" target="_blank" rel="noreferrer">
                    Schema JSON
                  </a>
                </div>
              </div>
            </div>
            <div className="lp-faq border-t border-[#d4d4d8]">
              {FAQ.map((f, i) => (
                <details key={f.q} open={i === 0}>
                  <summary>
                    {f.q}
                    <span className="lp-plus" aria-hidden>
                      <Plus className="h-4 w-4" />
                    </span>
                  </summary>
                  <p className="lp-answer">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ───────── CTA finale ───────── */}
        <section className="px-3 pb-3 pt-10">
          <div className="lp-final px-6 py-24 text-center sm:py-32">
            <span className="guides" aria-hidden />
            <span className="g g1" aria-hidden />
            <span className="g e1" aria-hidden />
            <span className="g core" aria-hidden />
            <h2 data-split className="lp-h2 mx-auto max-w-[16ch] text-white">
              Il tuo gestionale è a pochi passi da qui.
            </h2>
            <p className="mx-auto mt-5 max-w-[48ch] text-[17px] leading-relaxed text-white/70">
              Crea l&apos;azienda, scegli il settore e lavora. Puoi cambiare tutto in qualsiasi momento.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <button type="button" className="lp-btn lp-btn-accent" onClick={() => start(heroSector.id)}>
                Crea la tua azienda
                <ArrowRight className="h-4 w-4" aria-hidden />
              </button>
              <Link href="/login" className="lp-btn lp-btn-light">
                Accedi
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* ───────── Footer ───────── */}
      <footer className="overflow-hidden pt-14">
        <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-6 px-5 sm:px-8">
          <div className="flex items-center gap-2 font-display font-semibold tracking-tight">
            <BrandMark className="h-6 w-6" /> Gestionale Multi-Categoria
          </div>
          <nav className="flex flex-wrap gap-x-6 gap-y-2 text-[14px] text-[#52525b]" aria-label="Piè di pagina">
            <Link className="hover:text-[#09090b]" href="/login">
              Accedi
            </Link>
            <Link className="hover:text-[#09090b]" href="/onboarding">
              Crea la tua azienda
            </Link>
            <a className="hover:text-[#09090b]" href={REPO} target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a className="hover:text-[#09090b]" href={`${BASE}/schema/sector-config.schema.json`} target="_blank" rel="noreferrer">
              Schema configurazione
            </a>
          </nav>
        </div>
        <p className="mx-auto mt-6 max-w-[1180px] px-5 text-[13px] text-[#71717a] sm:px-8">
          Progetto open source. Demo: i dati restano nel tuo browser.
        </p>
        <div className="lp-wordmark mt-10 select-none text-center" aria-hidden>
          Multi-Categoria
        </div>
      </footer>
    </div>
  );
}
