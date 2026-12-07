import Link from 'next/link';
import { BrandMark } from '@/components/brand';

const REPO = 'https://github.com/carl-opensource/gestionale-multi-categoria';

/** Footer condiviso da home, pagine settore e pagine legali (usa le classi di landing.css). */
export function SiteFooter() {
  return (
    <footer className="overflow-hidden pt-14">
      <div className="mx-auto grid max-w-[1180px] gap-10 px-5 sm:px-8 md:grid-cols-[minmax(0,1.2fr)_repeat(3,minmax(0,1fr))]">
        <div>
          <div className="flex items-center gap-2 font-display font-semibold tracking-tight">
            <BrandMark className="h-6 w-6" /> Gestionale Multi-Categoria
          </div>
          <p className="mt-3 max-w-[34ch] text-[14px] leading-relaxed text-[#52525b]">
            Il gestionale che si configura sul tuo mestiere. Prova gratuita di 7 giorni, senza carta.
          </p>
        </div>
        <nav aria-label="Prodotto" className="grid content-start gap-2 text-[14px] text-[#52525b]">
          <p className="mb-1 font-medium text-[#09090b]">Prodotto</p>
          <Link className="hover:text-[#09090b]" href="/#prezzi">
            Prezzi
          </Link>
          <Link className="hover:text-[#09090b]" href="/per/">
            Tutti i settori
          </Link>
          <Link className="hover:text-[#09090b]" href="/onboarding">
            Crea la tua azienda
          </Link>
          <Link className="hover:text-[#09090b]" href="/login">
            Accedi
          </Link>
        </nav>
        <nav aria-label="Note legali" className="grid content-start gap-2 text-[14px] text-[#52525b]">
          <p className="mb-1 font-medium text-[#09090b]">Note legali</p>
          <Link className="hover:text-[#09090b]" href="/termini/">
            Termini di servizio
          </Link>
          <Link className="hover:text-[#09090b]" href="/privacy/">
            Privacy
          </Link>
          <Link className="hover:text-[#09090b]" href="/cookie/">
            Cookie
          </Link>
          <Link className="hover:text-[#09090b]" href="/trattamento-dati/">
            Trattamento dei dati (DPA)
          </Link>
        </nav>
        <nav aria-label="Progetto" className="grid content-start gap-2 text-[14px] text-[#52525b]">
          <p className="mb-1 font-medium text-[#09090b]">Progetto</p>
          <a className="hover:text-[#09090b]" href={REPO} target="_blank" rel="noreferrer">
            GitHub
          </a>
        </nav>
      </div>
      <p className="mx-auto mt-10 max-w-[1180px] px-5 text-[13px] text-[#71717a] sm:px-8">
        Prezzi IVA esclusa. Versione dimostrativa: i dati restano nel tuo browser.
      </p>
      <div className="lp-wordmark mt-10 select-none text-center" aria-hidden>
        Multi-Categoria
      </div>
    </footer>
  );
}
