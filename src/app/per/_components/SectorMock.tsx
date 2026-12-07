'use client';
import { getSector } from '@/config/sectors';
import { HeroMock } from '@/components/landing/HeroMock';

/**
 * Anteprima dal vivo del gestionale per un settore.
 * Riceve solo l'id: la configurazione (che contiene funzioni) si carica lato browser.
 */
export function SectorMock({ sectorId }: { sectorId: string }) {
  const sector = getSector(sectorId);
  if (!sector) return null;
  return <HeroMock sector={sector} />;
}
