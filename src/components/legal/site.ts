/** Indirizzo pubblico del sito (GitHub Pages), basePath incluso. Usato per canonical, sitemap e dati strutturati. */
export const SITE_URL = 'https://carl-opensource.github.io/gestionale-multi-categoria';

/** URL assoluto a partire da un percorso interno (es. '/per/dentisti/'). */
export function absUrl(path = '/'): string {
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

/** Pagine legali pubbliche (percorso + titolo), condivise da sitemap e collegamenti. */
export const LEGAL_PAGES = [
  { path: '/termini/', title: 'Termini di servizio' },
  { path: '/privacy/', title: 'Informativa privacy' },
  { path: '/cookie/', title: 'Cookie e memorizzazione locale' },
  { path: '/trattamento-dati/', title: 'Accordo sul trattamento dei dati' },
] as const;
