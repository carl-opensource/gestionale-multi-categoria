import Link from 'next/link';
import { BrandMark } from '@/components/brand';
import { StartTrialButton } from './StartTrialButton';

/** Barra di navigazione delle pagine pubbliche statiche (settori e note legali). */
export function PublicNav({ sectorId }: { sectorId?: string }) {
  return (
    <header className="lp-nav" data-scrolled="true">
      <Link href="/" className="flex min-w-0 items-center gap-2 font-display text-[15px] font-semibold tracking-tight">
        <BrandMark className="h-6 w-6 shrink-0" />
        <span className="truncate">
          <span className="hidden sm:inline">Gestionale </span>Multi-Categoria
        </span>
      </Link>
      <nav className="hidden items-center gap-7 md:flex" aria-label="Sezioni">
        <Link className="lp-link" href="/#prezzi">
          Prezzi
        </Link>
        <Link className="lp-link" href="/per/">
          Tutti i settori
        </Link>
      </nav>
      <div className="flex shrink-0 items-center gap-1.5">
        <Link href="/login" className="lp-btn lp-btn-sm hidden text-[#3f3f46] hover:text-[#09090b] sm:inline-flex">
          Accedi
        </Link>
        <StartTrialButton sectorId={sectorId} className="lp-btn lp-btn-dark lp-btn-sm" arrow={false}>
          <span className="sm:hidden">Prova gratis</span>
          <span className="hidden sm:inline">Prova 7 giorni gratis</span>
        </StartTrialButton>
      </div>
    </header>
  );
}
