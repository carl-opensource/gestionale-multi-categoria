import Link from 'next/link';
import { FileText } from 'lucide-react';
import { SiteFooter } from '@/components/landing/SiteFooter';
import { PublicNav } from './PublicNav';
import { LEGAL_UPDATED } from './owner';
import { LEGAL_PAGES } from './site';
import '@/components/landing/landing.css';

export interface LegalSection {
  id: string;
  title: string;
  body: React.ReactNode;
}

/**
 * Impaginazione comune delle pagine legali: intestazione, indice laterale,
 * sezioni numerate, collegamenti alle altre note legali e footer del sito.
 */
export function LegalPage({
  path,
  eyebrow,
  title,
  intro,
  sections,
}: {
  /** percorso della pagina (es. '/privacy/'), per evidenziarla tra le note legali */
  path: string;
  eyebrow: string;
  title: string;
  intro: React.ReactNode;
  sections: LegalSection[];
}) {
  return (
    <div className="lp min-h-screen">
      <PublicNav />
      <main>
        <section className="lp-legal-hero lp-noise" aria-labelledby="legal-title">
          <span className="lp-glow e1" aria-hidden />
          <div className="relative z-[1] mx-auto max-w-[1180px] px-5 sm:px-8">
            <p className="lp-eyebrow">
              <span className="dot">
                <FileText className="h-3 w-3" aria-hidden />
              </span>
              {eyebrow}
            </p>
            <h1 id="legal-title" className="lp-display mt-5 max-w-[20ch] text-[clamp(36px,5vw,64px)]">
              {title}
            </h1>
            <div className="lp-lead mt-5 max-w-[64ch]">{intro}</div>
            <p className="mt-5 text-[13px] text-[#71717a]">Ultimo aggiornamento: {LEGAL_UPDATED}</p>
          </div>
        </section>

        <div className="mx-auto grid max-w-[1180px] gap-8 px-5 pb-10 pt-10 sm:px-8 lg:grid-cols-[240px_minmax(0,1fr)]">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <nav aria-label="Indice" className="lp-legal-toc">
              <p className="mb-2 text-[13px] font-medium text-[#09090b]">In questa pagina</p>
              <ol>
                {sections.map((s, i) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`}>
                      <span className="tabular-nums">{i + 1}.</span> {s.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
            <nav aria-label="Altre note legali" className="lp-legal-toc mt-6">
              <p className="mb-2 text-[13px] font-medium text-[#09090b]">Note legali</p>
              <ul>
                {LEGAL_PAGES.map((p) => (
                  <li key={p.path}>
                    <Link href={p.path} aria-current={p.path === path ? 'page' : undefined}>
                      {p.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          <article className="lp-legal lp-sheen p-6 sm:p-10">
            {sections.map((s, i) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-t`}>
                <h2 id={`${s.id}-t`}>
                  <span className="lp-legal-num">{i + 1}</span>
                  {s.title}
                </h2>
                {s.body}
              </section>
            ))}
          </article>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
