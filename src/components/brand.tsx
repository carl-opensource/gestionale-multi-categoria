import Link from 'next/link';

/** Marchio: tre tasselli che si incastrano = moduli che si compongono. */
export function BrandMark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect x="2" y="2" width="13" height="13" rx="3" fill="hsl(var(--primary))" />
      <rect x="17" y="2" width="13" height="13" rx="3" fill="hsl(var(--highlight))" />
      <rect x="2" y="17" width="28" height="13" rx="3" fill="hsl(216 28% 15%)" />
    </svg>
  );
}

export function BrandLink() {
  return (
    <Link href="/" className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight">
      <BrandMark />
      <span>Gestionale Multi-Categoria</span>
    </Link>
  );
}
