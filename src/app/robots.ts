import type { MetadataRoute } from 'next';
import { absUrl } from '@/components/legal/site';

export const dynamic = 'force-static';

/** Le pagine pubbliche sono indicizzabili; l'area riservata del gestionale no. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/gestionale-multi-categoria/app/', '/gestionale-multi-categoria/onboarding/', '/gestionale-multi-categoria/login/'],
    },
    sitemap: absUrl('/sitemap.xml'),
  };
}
