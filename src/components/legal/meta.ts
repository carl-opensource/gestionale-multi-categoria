import type { Metadata } from 'next';
import { SERVICE_NAME } from './owner';
import { absUrl } from './site';

/** Metadati comuni delle pagine legali (titolo, descrizione, canonical, Open Graph). */
export function legalMetadata(path: string, title: string, description: string): Metadata {
  const full = `${title} | ${SERVICE_NAME}`;
  return {
    title: full,
    description,
    alternates: { canonical: absUrl(path) },
    openGraph: { type: 'website', locale: 'it_IT', siteName: SERVICE_NAME, title: full, description, url: absUrl(path) },
  };
}
