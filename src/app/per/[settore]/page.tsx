import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, Bell, Check, ChevronRight, FileText, Gauge, Plus } from 'lucide-react';
import { SECTORS, getSector } from '@/config/sectors';
import { SECTOR_FAMILIES, type EntityDef } from '@/core/types';
import { resolveConfig } from '@/core/config/resolve';
import { PLANS, TRIAL_DAYS, euro, monthlyPrice, recommendedPlan } from '@/core/billing/plans';
import { getIcon } from '@/lib/icons';
import { sectorIcon } from '@/components/landing/sector-icons';
import { SiteFooter } from '@/components/landing/SiteFooter';
import { PublicNav } from '@/components/legal/PublicNav';
import { StartTrialButton } from '@/components/legal/StartTrialButton';
import { absUrl } from '@/components/legal/site';
import { SERVICE_NAME } from '@/components/legal/owner';
import { SectorMock } from '../_components/SectorMock';
import { listIt, midSentence, sectorPhrase } from '../_components/phrases';
import '@/components/landing/landing.css';

export const dynamicParams = false;

export function generateStaticParams() {
  return SECTORS.map((s) => ({ settore: s.id }));
}

type Props = { params: { settore: string } };

const DOC_KIND_LABEL: Record<string, string> = {
  preventivo: 'Preventivo',
  fattura: 'Fattura',
  ricevuta: 'Ricevuta',
  ordine: 'Ordine',
  ddt: 'Documento di trasporto',
  scheda: 'Scheda',
  contratto: 'Contratto',
  parcella: 'Parcella',
};

export function generateMetadata({ params }: Props): Metadata {
  const sector = getSector(params.settore);
  if (!sector) return {};
  const phrase = sectorPhrase(sector);
  const title = `Gestionale per ${phrase} | ${SERVICE_NAME}`;
  const description = `${sector.description} Prova gratis per ${TRIAL_DAYS} giorni, senza carta.`;
  const url = absUrl(`/per/${sector.id}/`);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: 'website', locale: 'it_IT', siteName: SERVICE_NAME, title, description, url },
  };
}

/** Campi principali di una scheda: quelli mostrati negli elenchi, altrimenti i primi. */
function mainFields(e: EntityDef): string[] {
  const shown = e.fields.filter((f) => f.showInList);
  return (shown.length ? shown : e.fields).slice(0, 6).map((f) => f.label);
}

function JsonLd({ data }: { data: unknown }) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
  );
}

export default function SectorLandingPage({ params }: Props) {
  const sector = getSector(params.settore);
  if (!sector) notFound();

  const cfg = resolveConfig(sector, {});
  const phrase = sectorPhrase(sector);
  const family = SECTOR_FAMILIES[sector.family];
  const SIcon = getIcon(sectorIcon(sector.id));

  const planId = recommendedPlan(sector.id);
  const plan = PLANS[planId];
  const annual = monthlyPrice(planId, 'annuale');

  // Schede presenti nel menu iniziale (entità del settore + clienti/appuntamenti), documenti a parte.
  const entities = cfg.menu
    .map((m) => cfg.entities[m.id])
    .filter((e): e is EntityDef => !!e && e.key !== 'documenti');
  const clienti = cfg.entities.clienti;
  const menuLabels = cfg.menu.map((m) => m.label);
  const related = SECTORS.filter((s) => s.family === sector.family && s.id !== sector.id);

  const faq: { q: string; a: string }[] = [
    {
      q: `Cosa trovo nel gestionale per ${phrase}?`,
      a: `Il menu parte già pronto con ${listIt(menuLabels)}. Ogni voce si può spostare, rinominare o spegnere quando vuoi.`,
    },
    {
      q: `Quali dati posso tenere per ogni ${midSentence(clienti.label)}?`,
      a: `La scheda ${midSentence(clienti.label)} contiene ${listIt(clienti.fields.map((f) => midSentence(f.label)))}. Se ti serve altro, aggiungi i tuoi campi in pochi clic.`,
    },
  ];
  if (cfg.documents.length) {
    faq.push({
      q: 'Quali documenti posso preparare?',
      a: `Trovi ${cfg.documents.length === 1 ? 'un modello pronto' : `${cfg.documents.length} modelli pronti`}: ${listIt(cfg.documents.map((d) => d.name))}. La numerazione è automatica e ogni documento si scarica in PDF.`,
    });
  }
  if (cfg.automations.length) {
    faq.push({
      q: 'Il gestionale mi avvisa da solo?',
      a: `Sì, con ${cfg.automations.length === 1 ? 'un’automazione già pronta' : `${cfg.automations.length} automazioni già pronte`}: ${listIt(cfg.automations.map((a) => midSentence(a.name)))}. Ognuna si accende o si spegne con un interruttore.`,
    });
  }
  faq.push(
    {
      q: `Quanto costa il gestionale per ${phrase}?`,
      a: `Per ${phrase} consigliamo il piano ${plan.name}: ${euro(plan.monthly)} al mese + IVA, con ${plan.users} utenti inclusi. Con il pagamento annuale scende a ${euro(annual)} al mese. Puoi comunque scegliere qualsiasi piano.`,
    },
    {
      q: 'Posso provarlo prima di pagare?',
      a: `Sì. I primi ${TRIAL_DAYS} giorni sono gratuiti e non serve la carta di credito. Se non ti convince, non devi fare nulla.`,
    },
  );

  const pageUrl = absUrl(`/per/${sector.id}/`);
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: `${SERVICE_NAME} per ${phrase}`,
      description: sector.description,
      url: pageUrl,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      inLanguage: 'it',
      offers: {
        '@type': 'Offer',
        name: `Piano ${plan.name}`,
        price: plan.monthly.toFixed(2),
        priceCurrency: 'EUR',
        url: pageUrl,
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: SERVICE_NAME, item: absUrl('/') },
        { '@type': 'ListItem', position: 2, name: 'Settori', item: absUrl('/per/') },
        { '@type': 'ListItem', position: 3, name: sector.name, item: pageUrl },
      ],
    },
  ];

  return (
    <div className="lp min-h-screen" style={{ '--sx': sector.accent } as React.CSSProperties}>
      <JsonLd data={jsonLd} />
      <PublicNav sectorId={sector.id} />

      <main>
        {/* ───────── Hero ───────── */}
        <section className="lp-hero lp-noise" aria-labelledby="per-title">
          <span className="lp-glow e1" aria-hidden />
          <span className="lp-per-glow" aria-hidden />
          <div className="relative z-[1] mx-auto max-w-[1180px] px-5 text-center sm:px-8">
            <nav aria-label="Percorso" className="lp-per-crumbs">
              <Link href="/per/">Tutti i settori</Link>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden />
              <span>{family}</span>
            </nav>
            <p className="lp-eyebrow mt-5">
              <span className="dot lp-per-dot">
                <SIcon className="h-3 w-3" aria-hidden />
              </span>
              {sector.name}
            </p>
            <h1 id="per-title" className="lp-display mx-auto mt-6 max-w-[16ch] text-[clamp(38px,6vw,84px)]">
              <span className="lp-metal">
                <span className="w">Il gestionale per</span>
              </span>{' '}
              <span className="lp-per-accent">{phrase}</span>
            </h1>
            <p className="lp-lead mx-auto mt-7 max-w-[60ch]">{sector.description}</p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <StartTrialButton sectorId={sector.id} />
              <Link href="/#prezzi" className="lp-btn lp-btn-light">
                Vedi i prezzi
              </Link>
            </div>
            <p className="mt-4 text-[13px] text-[#71717a]">
              {TRIAL_DAYS} giorni gratis, senza carta. Menu e campi già impostati per {phrase}.
            </p>

            <div className="mx-auto mb-[-90px] mt-12 max-w-[1080px] text-left sm:mb-[-120px]">
              <SectorMock sectorId={sector.id} />
            </div>
          </div>
        </section>

        {/* ───────── Cosa c'è dentro ───────── */}
        <section className="mx-auto max-w-[1180px] px-5 pb-8 pt-24 sm:px-8 sm:pt-28" aria-labelledby="dentro">
          <p className="text-[13px] font-medium uppercase tracking-[0.12em] text-[var(--sx)]">Cosa c&apos;è dentro</p>
          <h2 id="dentro" className="lp-h2 mt-3 max-w-[18ch]">
            Pronto per come lavorano {phrase}.
          </h2>
          <p className="lp-lead mt-5 max-w-[60ch]">
            Appena crei l&apos;azienda trovi queste schede, già collegate tra loro. Campi, voci di menu e indicatori si
            cambiano in qualsiasi momento.
          </p>

          <div className="lp-per-grid mt-10">
            {entities.map((e) => {
              const I = getIcon(e.icon);
              return (
                <article key={e.key} className="lp-sheen p-5">
                  <div className="flex items-center gap-3">
                    <span className="lp-tile-ico">
                      <I className="h-4 w-4" aria-hidden />
                    </span>
                    <h3 className="font-display text-[19px] font-semibold tracking-[-0.02em]">{e.labelPlural}</h3>
                  </div>
                  {e.description && <p className="mt-3 text-[14px] leading-relaxed text-[#52525b]">{e.description}</p>}
                  <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={`Campi principali di ${e.labelPlural}`}>
                    {mainFields(e).map((f) => (
                      <li key={f} className="lp-panel px-2.5 py-1 text-[12.5px] text-[#3f3f46]">
                        {f}
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <div className="lp-sheen p-6">
              <h3 className="flex items-center gap-2 font-display text-[19px] font-semibold tracking-[-0.02em]">
                <Gauge className="h-5 w-5 text-[var(--sx)]" aria-hidden /> In dashboard
              </h3>
              <p className="mt-1 text-[13px] text-[#71717a]">{cfg.dashboard.length} indicatori pronti</p>
              <ul className="mt-4 grid gap-2 text-[14px] text-[#3f3f46]">
                {cfg.dashboard.map((w) => (
                  <li key={w.id} className="lp-per-li">
                    <Check className="h-4 w-4" aria-hidden />
                    {w.title}
                  </li>
                ))}
              </ul>
            </div>
            <div className="lp-sheen p-6">
              <h3 className="flex items-center gap-2 font-display text-[19px] font-semibold tracking-[-0.02em]">
                <FileText className="h-5 w-5 text-[var(--sx)]" aria-hidden /> Documenti
              </h3>
              <p className="mt-1 text-[13px] text-[#71717a]">
                {cfg.documents.length ? `${cfg.documents.length} modelli con numerazione automatica` : 'Modelli personalizzabili'}
              </p>
              {cfg.documents.length ? (
                <ul className="mt-4 grid gap-2 text-[14px] text-[#3f3f46]">
                  {cfg.documents.map((d) => (
                    <li key={d.id} className="lp-per-li">
                      <Check className="h-4 w-4" aria-hidden />
                      <span>
                        {d.name}
                        <span className="text-[#a1a1aa]"> · {DOC_KIND_LABEL[d.kind] ?? d.kind}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-[14px] text-[#52525b]">Preventivi, ricevute e fatture si creano dalla sezione Documenti.</p>
              )}
            </div>
            <div className="lp-sheen p-6">
              <h3 className="flex items-center gap-2 font-display text-[19px] font-semibold tracking-[-0.02em]">
                <Bell className="h-5 w-5 text-[var(--sx)]" aria-hidden /> Automazioni
              </h3>
              <p className="mt-1 text-[13px] text-[#71717a]">
                {cfg.automations.length ? `${cfg.automations.length} avvisi già scritti` : 'Da attivare quando servono'}
              </p>
              {cfg.automations.length ? (
                <ul className="mt-4 grid gap-3 text-[14px] text-[#3f3f46]">
                  {cfg.automations.map((a) => (
                    <li key={a.id}>
                      <p className="font-medium text-[#09090b]">{a.name}</p>
                      <p className="text-[13px] leading-relaxed text-[#71717a]">{a.description}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-[14px] text-[#52525b]">Puoi aggiungere promemoria e avvisi dalla configurazione.</p>
              )}
            </div>
          </div>
        </section>

        {/* ───────── Piano consigliato ───────── */}
        <section className="mx-auto max-w-[1180px] px-5 py-16 sm:px-8" aria-labelledby="piano">
          <div className="lp-sheen-dark lp-per-plan grid gap-8 p-7 sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center">
            <div>
              <p className="text-[13px] font-medium uppercase tracking-[0.12em] text-white/60">Piano consigliato</p>
              <h2 id="piano" className="mt-3 font-display text-[clamp(28px,3.4vw,44px)] font-semibold leading-[1.05] tracking-[-0.035em]">
                Consigliato per {sector.name}: {plan.name}, {euro(plan.monthly)}/mese + IVA
              </h2>
              <p className="mt-4 max-w-[50ch] text-[15px] leading-relaxed text-white/70">
                {plan.tagline}. {plan.users} utenti inclusi; con il pagamento annuale paghi {euro(annual)} al mese. Il piano
                si cambia quando vuoi.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <StartTrialButton sectorId={sector.id} className="lp-btn lp-btn-accent lp-per-btn" />
                <Link href="/#prezzi" className="lp-btn lp-btn-light">
                  Tutti i piani
                </Link>
              </div>
              <p className="mt-4 text-[13px] text-white/55">
                Prova gratuita di {TRIAL_DAYS} giorni, senza carta di credito. Prezzi IVA esclusa.
              </p>
            </div>
            <ul className="grid gap-3">
              {plan.features.map((f) => (
                <li key={f} className="lp-panel flex items-start gap-3 px-4 py-3 text-[14.5px] text-white/85">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--sx)] lp-per-check" aria-hidden />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ───────── Domande ───────── */}
        <section className="mx-auto max-w-[1180px] px-5 py-10 sm:px-8" aria-labelledby="domande">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <div>
              <h2 id="domande" className="lp-h2">
                Domande frequenti
              </h2>
              <p className="lp-lead mt-5 max-w-[38ch]">Le risposte vengono dalla configurazione per {phrase}.</p>
            </div>
            <div className="lp-faq border-t border-[#d4d4d8]">
              {faq.map((f, i) => (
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

        {/* ───────── Settori vicini ───────── */}
        {related.length > 0 && (
          <section className="mx-auto max-w-[1180px] px-5 py-12 sm:px-8" aria-labelledby="vicini">
            <h2 id="vicini" className="font-display text-[26px] font-semibold tracking-[-0.03em]">
              Altri settori in {family}
            </h2>
            <div className="lp-tiles mt-5">
              {related.map((s) => {
                const I = getIcon(sectorIcon(s.id));
                return (
                  <Link
                    key={s.id}
                    href={`/per/${s.id}/`}
                    className="lp-tile"
                    style={{ '--sx': s.accent } as React.CSSProperties}
                  >
                    <span className="lp-tile-ico">
                      <I className="h-4 w-4" aria-hidden />
                    </span>
                    <span className="min-w-0 text-left">
                      <span className="block truncate text-[14px] font-medium text-[#09090b]">{s.name}</span>
                      <span className="block truncate text-[12px] text-[#71717a]">
                        {s.entities.map((e) => e.labelPlural).slice(0, 2).join(' · ')}
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
            <Link href="/per/" className="mt-6 inline-flex items-center gap-1.5 text-[14px] font-medium text-[#09090b] hover:underline">
              Vedi tutti i {SECTORS.length} settori <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </section>
        )}

        {/* ───────── CTA finale ───────── */}
        <section className="px-3 pb-3 pt-10">
          <div className="lp-final px-6 py-24 text-center sm:py-28">
            <span className="guides" aria-hidden />
            <span className="g g1" aria-hidden />
            <span className="g e1" aria-hidden />
            <span className="g core" aria-hidden />
            <h2 className="lp-h2 mx-auto max-w-[18ch] text-white">Il gestionale per {phrase}, pronto in un minuto.</h2>
            <p className="mx-auto mt-5 max-w-[48ch] text-[17px] leading-relaxed text-white/70">
              Crea l&apos;azienda e parti con tutto già impostato. {TRIAL_DAYS} giorni gratis, senza carta.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <StartTrialButton sectorId={sector.id} className="lp-btn lp-btn-accent" />
              <Link href="/login" className="lp-btn lp-btn-light">
                Accedi
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
