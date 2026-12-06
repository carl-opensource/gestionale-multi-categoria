/** Definizione degli step di onboarding (sequenza reale → numerata). */
export const ONBOARDING_STEPS = [
  { id: 'account', title: 'Account' },
  { id: 'settore', title: 'Settore' },
  { id: 'anteprima', title: 'Anteprima' },
  { id: 'azienda', title: 'La tua azienda' },
  { id: 'creazione', title: 'Creazione' },
] as const;

export type OnboardingStepId = (typeof ONBOARDING_STEPS)[number]['id'];

export interface OnboardingDraft {
  name: string;
  email: string;
  password: string;
  companyName: string;
  sectorId: string | null;
  brandColor: string;
  logo?: string;
  vat: string;
  fiscalCode: string;
  address: string;
  city: string;
  companyEmail: string;
  phone: string;
  withDemo: boolean;
}

export const EMPTY_DRAFT: OnboardingDraft = {
  name: '',
  email: '',
  password: '',
  companyName: '',
  sectorId: null,
  brandColor: '#0F6B5C',
  vat: '',
  fiscalCode: '',
  address: '',
  city: '',
  companyEmail: '',
  phone: '',
  withDemo: true,
};
