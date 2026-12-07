import type { Metadata } from 'next';
import Link from 'next/link';
import { LayoutGrid } from 'lucide-react';
import { SECTORS } from '@/config/sectors';
import { SECTOR_FAMILIES, type SectorFamily } from '@/core/types';
import { TRIAL_DAYS } from '@/core/billing/plans';
import { getIcon } from '@/lib/icons';
import { sectorIcon } from '@/components/landing/sector-icons';
import { SiteFooter } from '@/components/landing/SiteFooter';
import { PublicNav } from '@/components/legal/PublicNav';
import { StartTrialButton } from '@/components/legal/StartTrialButton';
import { absUrl } from '@/components/legal/site';
import { SERVICE_NAME } from '@/components/legal/owner';
import '@/components/landing/landing.css';

const TITLE = `Gestionale per ogni settore: ${SECTORS.length} mestieri | ${SERVICE_NAME}`;
const DESCRIPTION = `Scegli il tuo mestiere tra ${SECTORS.length} settori: dal ristorante allo studio dentistico, dall'officina alla cantina. Il gestionale si configura da solo. Prova gratis per ${TRIAL_DAYS} giorni.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: absUrl('/per/') },
  openGraph: { type: 'website', locale: 'it_IT', siteName: SERVICE_NAME, title: TITLE, description: DESCRIPTION, url: absUrl('/per/') },
};

export default function SectorsIndexPage() {
  const families = (Object.keys(SECTOR_FAMILIES) as SectorFamily[])
    .map((f) => ({ id: f, label: SECTOR_FAMILIES[f], sectors: SECTORS.filter((s) => s.family === f) }))
    .filter((g) => g.sectors.length > 0);

  return (
    <div className="lp min-h-screen">
      <PublicNav />
      <main>
        <section className="lp-legal-hero lp-noise" aria-labelledby="per-index-title">
          <span className="lp-glow e1" aria-hidden />
          <span className="lp-glow g1" aria-hidden />
          <div className="relative z-[1] mx-auto max-w-[1180px] px-5 text-center sm:px-8">
            <p className="lp-eyebrow">
              <span className="dot">
                <LayoutGrid className="h-3 w-3" aria-hidden />
              </span>
              {SECTORS.length} settori, {families.length} famiglie
            </p>
            <h1 id="per-index-title" className="lp-display mx-auto mt-6 max-w-[16ch] text-[clamp(38px,6vw,80px)]">
              <span className="lp-metal">
                <span className="w">Un gestionale per</span>
              </span>{' '}
              <span className="lp-fade">
                <span className="w">ogni mestiere.</span>
              </span>
            </h1>
            <p className="lp-lead mx-auto mt-6 max-w-[56ch]">
              Trova il tuo settore e guarda cosa contiene: schede, indicatori, documenti e avvisi già pronti.
            </p>
            <nav aria-label="Famiglie di settori" className="mt-8 flex flex-wrap justify-center gap-1.5">
              {families.map((g) => (
                <a key={g.id} href={`#${g.id}`} className="lp-tab">
                  {g.label}
                  <span className="tabular-nums opacity-60">{g.sectors.length}</span>
                </a>
              ))}
            </nav>
          </div>
        </section>

        <div className="mx-auto max-w-[1180px] px-5 pb-10 sm:px-8">
          {families.map((g) => (
            <section key={g.id} id={g.id} className="lp-per-family pt-14" aria-labelledby={`${g.id}-t`}>
              <div className="flex items-baseline justify-between gap-4 border-b border-[#d4d4d8] pb-3">
                <h2 id={`${g.id}-t`} className="font-display text-[26px] font-semibold tracking-[-0.03em]">
                  {g.label}
                </h2>
                <p className="text-[13px] text-[#71717a]">{g.sectors.length} settori</p>
              </div>
              <div className="lp-tiles mt-5">
                {g.sectors.map((s) => {
                  const I = getIcon(sectorIcon(s.id));
                  return (
                    <Link key={s.id} href={`/per/${s.id}/`} className="lp-tile" style={{ '--sx': s.accent } as React.CSSProperties}>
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
            </section>
          ))}
        </div>

        <section className="px-3 pb-3 pt-10">
          <div className="lp-final px-6 py-24 text-center sm:py-28">
            <span className="guides" aria-hidden />
            <span className="g g1" aria-hidden />
            <span className="g e1" aria-hidden />
            <span className="g core" aria-hidden />
            <h2 className="lp-h2 mx-auto max-w-[18ch] text-white">Non trovi il tuo mestiere?</h2>
            <p className="mx-auto mt-5 max-w-[50ch] text-[17px] leading-relaxed text-white/70">
              Parti dal settore più vicino: menu, campi e indicatori si cambiano dopo, uno per uno.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <StartTrialButton className="lp-btn lp-btn-accent" />
              <Link href="/#prezzi" className="lp-btn lp-btn-light">
                Vedi i prezzi
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
