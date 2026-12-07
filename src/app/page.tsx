'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, Check, Lock, Plus, Sparkles } from 'lucide-react';
import { SECTORS } from '@/config/sectors';
import type { SectorConfig } from '@/core/types';
import { ONBOARDING_STEPS } from '@/core/onboarding/steps';
import { BrandMark } from '@/components/brand';
import { getIcon } from '@/lib/icons';
import { cn } from '@/lib/utils';
import { HeroMock } from '@/components/landing/HeroMock';
import { Bento } from '@/components/landing/Bento';
import { sectorIcon } from '@/components/landing/sector-icons';
import { useLandingMotion } from '@/components/landing/useLandingMotion';
import { loginDemoAdmin } from '@/core/demo/admin';
import { MorphShowcase } from '@/components/landing/MorphShowcase';
import { SectorExplorer } from '@/components/landing/SectorExplorer';
import { useSpotlight, useTilt } from '@/components/landing/usePointerFx';
import { SiteFooter } from '@/components/landing/SiteFooter';
import { Pricing } from '@/components/landing/Pricing';
import '@/components/landing/landing.css';


/** Settori mostrati nell'hero (in rotazione automatica finché l'utente non sceglie). */
const FEATURED = ['ristorazione', 'parrucchieri', 'dentisti', 'artigiani-edilizia', 'bar-caffetterie', 'autofficine', 'hotel-bb', 'commercialisti', 'fioristi', 'palestre'];
const HERO_SECTORS = FEATURED.map((id) => SECTORS.find((s) => s.id === id)).filter((s): s is SectorConfig => !!s);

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
    q: 'Quanto costa?',
    a: 'Ci sono tre piani: Base a 39 €, Pro a 79 € e Studio a 129 € al mese, IVA esclusa. Con il pagamento annuale due mesi sono gratis. I primi 7 giorni sono gratuiti e non serve la carta.',
  },
  {
    q: 'Perché il piano consigliato cambia in base al settore?',
    a: 'Perché mestieri diversi usano funzioni diverse: un salone vive di appuntamenti e promemoria, uno studio dentistico ha più collaboratori. Il prezzo non dipende dal mestiere: puoi scegliere qualsiasi piano.',
  },
  {
    q: 'Posso portare i clienti dal mio vecchio programma?',
    a: 'Sì. Da ogni elenco premi «Importa» e carichi un file Excel o incolli le righe copiate dal foglio: le colonne vengono riconosciute da sole e i doppioni saltati.',
  },
  {
    q: 'I miei clienti possono prenotare da soli?',
    a: 'Sì. Attivi la pagina di prenotazione, condividi il link o stampi il QR code: il cliente sceglie servizio e orario e ti manda la richiesta su WhatsApp. La aggiungi in agenda con un tocco.',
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
    q: 'Ho due sedi: devo rifare tutto due volte?',
    a: 'No. Premi «Salva impostazioni», sposti il file sull’altra sede e premi «Carica impostazioni». Passano menu, campi e automazioni; i dati dei clienti restano dove sono.',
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

function SectorChip({
  s,
  checked,
  playing,
  onSelect,
}: {
  s: SectorConfig;
  checked: boolean;
  playing?: boolean;
  onSelect: () => void;
}) {
  const Icon = getIcon(sectorIcon(s.id));
  return (
    <button type="button" role="radio" aria-checked={checked} className="lp-chip" onClick={onSelect}>
      <Icon aria-hidden />
      {s.name}
      {playing && <span key={s.id} className="lp-chip-timer" aria-hidden />}
    </button>
  );
}

export default function Home() {
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const [heroSel, setHeroSel] = useState(HERO_SECTORS[0].id);
  const [autoplay, setAutoplay] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const heroSector = useMemo(() => SECTORS.find((s) => s.id === heroSel) ?? SECTORS[0], [heroSel]);
  const mockRef = useRef<HTMLDivElement>(null);

  useLandingMotion(root);
  useSpotlight(root);
  useTilt(mockRef);

  // Rotazione automatica dei settori nell'hero: si ferma al primo clic, se la scheda è nascosta
  // o se l'utente preferisce meno movimento.
  useEffect(() => {
    if (!autoplay || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setInterval(() => {
      if (document.hidden || window.scrollY > window.innerHeight) return;
      setHeroSel((cur) => {
        const i = HERO_SECTORS.findIndex((s) => s.id === cur);
        return HERO_SECTORS[(i + 1) % HERO_SECTORS.length].id;
      });
    }, 3200);
    return () => window.clearInterval(t);
  }, [autoplay]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const [demoLoading, setDemoLoading] = useState(false);
  async function openDemo() {
    setDemoLoading(true);
    try {
      await loginDemoAdmin();
      router.push('/app/aziende');
    } catch {
      setDemoLoading(false);
      router.push('/login');
    }
  }

  function start(sectorId?: string) {
    if (sectorId) sessionStorage.setItem('gmc:preselect', sectorId);
    router.push('/onboarding');
  }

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
          <a className="lp-link" href="#prezzi">
            Prezzi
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
              <button type="button" className="lp-btn lp-btn-dark" onClick={() => start(autoplay ? undefined : heroSector.id)}>
                {autoplay ? 'Crea la tua azienda' : `Inizia come ${heroSector.name}`}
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
                {HERO_SECTORS.map((s) => (
                  <SectorChip
                    key={s.id}
                    s={s}
                    checked={s.id === heroSel}
                    playing={autoplay && s.id === heroSel}
                    onSelect={() => {
                      setAutoplay(false);
                      setHeroSel(s.id);
                    }}
                  />
                ))}
                <a href="#settori" className="lp-chip lp-chip-more">
                  +{SECTORS.length - HERO_SECTORS.length} settori
                  <ArrowRight aria-hidden />
                </a>
              </div>
            </div>

            <div data-hero-mock className="lp-tilt-wrap mx-auto mb-[-90px] mt-8 max-w-[1080px] text-left sm:mb-[-120px]">
              <div ref={mockRef} className="lp-tilt">
                <HeroMock sector={heroSector} />
              </div>
            </div>
          </div>

          <a href="#funzioni" className="lp-notch">
            Scorri per scoprire <ArrowDown className="h-3.5 w-3.5" aria-hidden />
          </a>
        </section>

        {/* ───────── Marquee settori ───────── */}
        <section aria-label="Settori supportati" className="grid gap-4 py-14">
          {[0, 1, 2].map((r) => SECTORS.filter((_, i) => i % 3 === r)).map((row, r) => (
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

        {/* ───────── Il gestionale cambia forma (sezione fissata allo scroll) ───────── */}
        <MorphShowcase total={SECTORS.length} />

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
              Cerca il tuo mestiere tra {SECTORS.length} settori e guarda cosa contiene. Con un clic parti con l&apos;onboarding già impostato.
            </p>
          </div>

          <SectorExplorer onStart={start} />
        </section>

        {/* ───────── Prezzi ───────── */}
        <section id="prezzi" className="mx-auto max-w-[1180px] scroll-mt-28 px-5 py-20 sm:px-8 lg:py-28">
          <div className="mb-12 grid gap-5 lg:grid-cols-2 lg:items-end">
            <h2 data-split className="lp-h2">
              Un prezzo chiaro. <span className="lp-dim">Sette giorni per provarlo.</span>
            </h2>
            <p className="lp-lead max-w-[46ch] lg:justify-self-end">
              Scegli il tuo settore: ti mostriamo il piano che usa di solito chi fa il tuo mestiere. Puoi sempre cambiarlo.
            </p>
          </div>
          <Pricing onStart={start} initialSector={heroSector.id} />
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
                <p className="font-medium">Vuoi vedere tutti i settori?</p>
                <p className="mt-1 text-[14px] text-[#52525b]">
                  Entra con l&apos;account dimostrativo: trovi {SECTORS.length} aziende di esempio già pronte, una per settore.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" className="lp-btn lp-btn-dark lp-btn-sm" onClick={openDemo} disabled={demoLoading}>
                    {demoLoading ? 'Preparo le aziende…' : 'Apri la demo completa'}
                  </button>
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
      <SiteFooter />
    </div>
  );
}
