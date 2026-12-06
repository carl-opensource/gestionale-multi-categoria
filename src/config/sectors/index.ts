/**
 * Registry dei settori.
 * Per aggiungere un settore: crea `src/config/sectors/<id>.ts` con `defineSector()`
 * e aggiungilo a questo elenco. Nient'altro: menu, dashboard, routing e onboarding
 * si configurano da soli.
 */
import type { SectorConfig } from '@/core/types';
import ristorazione from './ristorazione';
import parrucchieri from './parrucchieri';
import artigianiEdilizia from './artigiani-edilizia';
import studiMedici from './studi-medici';
import negoziRetail from './negozi-retail';
import palestre from './palestre';
import veterinari from './veterinari';
import autofficine from './autofficine';
import hotelBb from './hotel-bb';
import scuoleFormazione from './scuole-formazione';
import studiLegali from './studi-legali';
import immobiliari from './immobiliari';
import fotografi from './fotografi';
import agenzieCreative from './agenzie-creative';
import trasportiLogistica from './trasporti-logistica';
import agricoltura from './agricoltura';
import panificiPasticcerie from './panifici-pasticcerie';
import farmacie from './farmacie';
import impresePulizie from './imprese-pulizie';
import installatoriManutentori from './installatori-manutentori';
import eventiWedding from './eventi-wedding';

export const SECTORS: SectorConfig[] = [
  ristorazione,
  parrucchieri,
  artigianiEdilizia,
  studiMedici,
  negoziRetail,
  palestre,
  veterinari,
  autofficine,
  hotelBb,
  scuoleFormazione,
  studiLegali,
  immobiliari,
  fotografi,
  agenzieCreative,
  trasportiLogistica,
  agricoltura,
  panificiPasticcerie,
  farmacie,
  impresePulizie,
  installatoriManutentori,
  eventiWedding,
];

const BY_ID = new Map(SECTORS.map((s) => [s.id, s]));

export function getSector(id: string | undefined | null): SectorConfig | undefined {
  return id ? BY_ID.get(id) : undefined;
}

/** Tutte le key di entità di tutti i settori (per generateStaticParams). */
export function allEntityKeys(): string[] {
  return Array.from(new Set(SECTORS.flatMap((s) => s.entities.map((e) => e.key))));
}
