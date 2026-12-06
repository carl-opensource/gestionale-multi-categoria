/**
 * Pannelli dashboard dedicati per settore (opzionali).
 * Un settore senza pannello usa solo i widget dichiarati in config.
 */
import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';
import type { BusinessRecord } from '@/core/types';
import type { ResolvedConfig } from '@/core/config/resolve';

export interface PanelProps {
  cfg: ResolvedConfig;
  records: Record<string, BusinessRecord[]>;
}

export const SECTOR_PANELS: Record<string, ComponentType<PanelProps>> = {
  ristorazione: dynamic(() => import('./RistorazionePanel'), { ssr: false }),
  parrucchieri: dynamic(() => import('./ParrucchieriPanel'), { ssr: false }),
  'artigiani-edilizia': dynamic(() => import('./EdiliziaPanel'), { ssr: false }),
};
