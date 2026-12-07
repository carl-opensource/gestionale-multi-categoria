import type { SectorConfig } from '@/core/types';

/** Come si chiama il pubblico di ogni settore in una frase ("Il gestionale per …"). */
const PHRASES: Record<string, string> = {
  'agenzie-creative': 'agenzie creative e di marketing',
  'agenzie-viaggi': 'agenzie di viaggio',
  agricoltura: 'aziende agricole',
  agriturismi: 'agriturismi',
  architetti: 'architetti e ingegneri',
  'artigiani-edilizia': 'artigiani e imprese edili',
  'asili-nido': 'asili nido e ludoteche',
  autofficine: 'autofficine e autolavaggi',
  autoscuole: 'autoscuole',
  'bar-caffetterie': 'bar e caffetterie',
  'cantine-vinicole': 'cantine vinicole',
  catering: 'catering e banqueting',
  commercialisti: 'commercialisti e CAF',
  'consulenza-it': 'software house e consulenza IT',
  dentisti: 'studi dentistici',
  ecommerce: 'negozi online',
  enoteche: 'enoteche e vinerie',
  'eventi-wedding': 'eventi e wedding planner',
  falegnamerie: 'falegnamerie',
  farmacie: 'farmacie e parafarmacie',
  fioristi: 'fioristi',
  fisioterapisti: 'studi di fisioterapia',
  fotografi: 'fotografi e videomaker',
  giardinieri: 'giardinieri e manutenzione del verde',
  'hotel-bb': 'hotel e B&B',
  immobiliari: 'agenzie immobiliari',
  'imprese-pulizie': 'imprese di pulizie',
  'installatori-manutentori': 'installatori e manutentori',
  'negozi-retail': 'negozi',
  noleggio: 'noleggio auto e attrezzature',
  ottici: 'ottici',
  palestre: 'palestre e centri fitness',
  'panifici-pasticcerie': 'panifici e pasticcerie',
  parrucchieri: 'parrucchieri ed estetisti',
  psicologi: 'psicologi e psicoterapeuti',
  ristorazione: 'ristoranti e pizzerie',
  sartorie: 'sartorie e riparazioni',
  'scuole-formazione': 'scuole e centri di formazione',
  'spa-benessere': 'SPA e centri benessere',
  'stabilimenti-balneari': 'stabilimenti balneari',
  'studi-legali': 'studi legali',
  'studi-medici': 'studi medici',
  tatuatori: 'studi di tatuaggi e piercing',
  traslochi: 'traslochi e depositi',
  'trasporti-logistica': 'trasporti e logistica',
  veterinari: 'veterinari',
};

/** "studi dentistici", "hotel e B&B"… (ricavato dal nome se il settore è nuovo). */
export function sectorPhrase(s: SectorConfig): string {
  return PHRASES[s.id] ?? s.name.replace(/\s*\/\s*/g, ' e ').toLowerCase();
}

/** Elenco leggibile: "a, b e c". */
export function listIt(items: string[]): string {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} e ${items[items.length - 1]}`;
}

/** Minuscola iniziale per l'uso a metà frase, senza toccare sigle (P.IVA, DURC, SPA). */
export function midSentence(label: string): string {
  return label.replace(/(^|\/\s*)(\p{Lu})(?=\p{Ll})/gu, (_m, pre: string, c: string) => pre + c.toLowerCase());
}
