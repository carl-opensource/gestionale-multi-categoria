/**
 * Piani di abbonamento.
 * Il prezzo NON dipende dal mestiere in sé: ogni settore ha un piano consigliato
 * (in base a quante funzioni usa di solito), ma chiunque può scegliere qualsiasi piano.
 * Prezzi mensili in euro, IVA esclusa.
 */

export type PlanId = 'base' | 'pro' | 'studio';
export type BillingCycle = 'mensile' | 'annuale';

export interface Plan {
  id: PlanId;
  name: string;
  /** prezzo al mese con pagamento mensile */
  monthly: number;
  /** utenti inclusi nel prezzo */
  users: number;
  tagline: string;
  features: string[];
}

export const TRIAL_DAYS = 7;
/** costo al mese di ogni utente oltre quelli inclusi */
export const EXTRA_USER_MONTHLY = 12;
/** con il pagamento annuale si pagano 10 mesi su 12 */
export const ANNUAL_MONTHS_PAID = 10;

export const PLANS: Record<PlanId, Plan> = {
  base: {
    id: 'base',
    name: 'Base',
    monthly: 39,
    users: 2,
    tagline: 'Per chi lavora da solo o in due',
    features: [
      'Tutti i moduli del tuo settore',
      'Clienti, agenda e documenti in PDF',
      'Importazione da Excel',
      'App da installare su telefono e computer',
    ],
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    monthly: 79,
    users: 5,
    tagline: 'Per le attività con clienti su appuntamento',
    features: [
      'Tutto quello che c’è in Base',
      'Prenotazioni online con il tuo link',
      'Promemoria su WhatsApp e SMS',
      'Automazioni e suggerimenti adattivi',
    ],
  },
  studio: {
    id: 'studio',
    name: 'Studio',
    monthly: 129,
    users: 10,
    tagline: 'Per studi e strutture con un team',
    features: [
      'Tutto quello che c’è in Pro',
      'Più sedi con la stessa configurazione',
      'Ruoli e permessi per ogni collaboratore',
      'Report avanzati in PDF ed Excel',
    ],
  },
};

export const PLAN_ORDER: PlanId[] = ['base', 'pro', 'studio'];

/** Piano consigliato per settore (default: base). */
const RECOMMENDED: Record<string, PlanId> = {
  // Pro: lavoro su appuntamento, agenda piena, più collaboratori
  parrucchieri: 'pro',
  autofficine: 'pro',
  fisioterapisti: 'pro',
  psicologi: 'pro',
  autoscuole: 'pro',
  commercialisti: 'pro',
  'studi-legali': 'pro',
  architetti: 'pro',
  'consulenza-it': 'pro',
  palestre: 'pro',
  'spa-benessere': 'pro',
  ristorazione: 'pro',
  'artigiani-edilizia': 'pro',
  'installatori-manutentori': 'pro',
  'imprese-pulizie': 'pro',
  'scuole-formazione': 'pro',
  'asili-nido': 'pro',
  immobiliari: 'pro',
  'eventi-wedding': 'pro',
  'agenzie-creative': 'pro',
  catering: 'pro',
  agriturismi: 'pro',
  'stabilimenti-balneari': 'pro',
  noleggio: 'pro',
  traslochi: 'pro',
  ottici: 'pro',
  veterinari: 'pro',
  // Studio: strutture con team, più sedi o volumi alti
  dentisti: 'studio',
  'studi-medici': 'studio',
  farmacie: 'studio',
  'hotel-bb': 'studio',
  'cantine-vinicole': 'studio',
  ecommerce: 'studio',
  'agenzie-viaggi': 'studio',
  'trasporti-logistica': 'studio',
};

export function recommendedPlan(sectorId: string): PlanId {
  return RECOMMENDED[sectorId] ?? 'base';
}

/** Prezzo mensile effettivo (con l'annuale: 10 mesi spalmati su 12, arrotondato all'euro). */
export function monthlyPrice(plan: PlanId, cycle: BillingCycle): number {
  const m = PLANS[plan].monthly;
  return cycle === 'annuale' ? Math.round((m * ANNUAL_MONTHS_PAID) / 12) : m;
}

export function yearlyTotal(plan: PlanId): number {
  return PLANS[plan].monthly * ANNUAL_MONTHS_PAID;
}

export const euro = (n: number) => `${n.toLocaleString('it-IT')} €`;
