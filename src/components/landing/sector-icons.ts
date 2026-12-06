import type { IconName } from '@/lib/icons';

/** Icona rappresentativa per ogni settore (usata nella landing al posto delle emoji). */
export const SECTOR_ICON: Record<string, IconName> = {
  ristorazione: 'Utensils',
  'hotel-bb': 'BedDouble',
  'panifici-pasticcerie': 'Croissant',
  parrucchieri: 'Scissors',
  palestre: 'Dumbbell',
  'studi-medici': 'Stethoscope',
  veterinari: 'PawPrint',
  farmacie: 'Pill',
  'negozi-retail': 'Store',
  'agenzie-creative': 'Palette',
  'studi-legali': 'Scale',
  'scuole-formazione': 'GraduationCap',
  immobiliari: 'House',
  'artigiani-edilizia': 'HardHat',
  'installatori-manutentori': 'Wrench',
  autofficine: 'Car',
  'imprese-pulizie': 'SprayCan',
  'trasporti-logistica': 'Truck',
  agricoltura: 'Tractor',
  fotografi: 'Camera',
  'eventi-wedding': 'PartyPopper',
};

export function sectorIcon(id: string): IconName {
  return SECTOR_ICON[id] ?? 'Layers';
}
