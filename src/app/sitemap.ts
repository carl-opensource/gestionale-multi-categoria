import type { MetadataRoute } from 'next';
import { SECTORS } from '@/config/sectors';
import { LEGAL_PAGES, absUrl } from '@/components/legal/site';

export const dynamic = 'force-static';

/** Mappa del sito per i motori di ricerca: home, indice settori, una pagina per settore, note legali. */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: absUrl('/'), lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: absUrl('/per/'), lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    ...SECTORS.map((s) => ({
      url: absUrl(`/per/${s.id}/`),
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    ...LEGAL_PAGES.map((p) => ({
      url: absUrl(p.path),
      lastModified: now,
      changeFrequency: 'yearly' as const,
      priority: 0.3,
    })),
  ];
}
