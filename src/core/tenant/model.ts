/**
 * Modello dati del tenant (un'azienda = un tenant isolato).
 * È anche lo "schema" della versione localStorage; la controparte relazionale
 * è in prisma/schema.prisma.
 */
import type { BusinessRecord } from '@/core/types';
import type { ConfigOverrides, PatchOp } from '@/core/config/overrides';
import type { BillingCycle, PlanId } from '@/core/billing/plans';

export type Role = 'admin' | 'operatore' | 'visualizzatore';

export interface Member {
  id: string;
  name: string;
  email: string;
  role: Role;
  /** collegato a un account di login (il proprietario); gli altri sono membri demo */
  userId?: string;
}

export type UsageEventType =
  | 'module.open'
  | 'record.create'
  | 'record.update'
  | 'record.delete'
  | 'field.filled'
  | 'action.run';

/** Evento d'uso tracciato localmente: alimenta il motore Adaptive Config. */
export interface UsageEvent {
  t: number;
  type: UsageEventType;
  /** modulo / entità / azione (es. 'magazzino', 'documenti.convert', 'export.xlsx') */
  target: string;
  meta?: Record<string, string | number>;
}

export interface AppNotification {
  id: string;
  t: number;
  message: string;
  level: 'info' | 'warning' | 'success';
  read: boolean;
  source?: string;
}

export type AdaptationStatus = 'pending' | 'accepted' | 'dismissed' | 'reverted';

/** Suggerimento del motore adattivo + log decisione (con snapshot per annullare). */
export interface Adaptation {
  /** chiave deterministica ruleId:binding — evita di riproporre lo stesso suggerimento */
  id: string;
  ruleId: string;
  title: string;
  message: string;
  patch: PatchOp[];
  status: AdaptationStatus;
  createdAt: number;
  decidedAt?: number;
  before?: ConfigOverrides;
}

export interface CompanyProfile {
  name: string;
  logo?: string; // data URL
  brandColor: string;
  vat?: string;
  fiscalCode?: string;
  address?: string;
  city?: string;
  email?: string;
  phone?: string;
}

/** Abbonamento del tenant. Senza questo campo vale la prova gratuita calcolata da createdAt. */
export interface BillingState {
  plan: PlanId;
  cycle: BillingCycle;
  /** fine della prova gratuita (ms) */
  trialEndsAt: number;
  /** quando l'utente ha scelto il piano (il pagamento online non è ancora attivo) */
  chosenAt?: number;
}

/** Servizio prenotabile dalla pagina pubblica di prenotazione. */
export interface BookingService {
  id: string;
  name: string;
  /** durata in minuti */
  duration: number;
  /** prezzo indicativo in euro (facoltativo) */
  price?: number;
}

/** Orario di apertura di un giorno: 0 = domenica … 6 = sabato. Fasce "HH:MM-HH:MM". */
export interface BookingDay {
  day: number;
  open: boolean;
  slots: string[];
}

export interface BookingSettings {
  enabled: boolean;
  /** numero WhatsApp a cui arrivano le richieste (formato internazionale, solo cifre) */
  whatsapp: string;
  /** email alternativa per le richieste */
  email?: string;
  intro?: string;
  services: BookingService[];
  hours: BookingDay[];
  /** minuti tra un orario proposto e il successivo */
  step: number;
  /** testo del promemoria; segnaposto {{nome}}, {{data}}, {{ora}}, {{azienda}}, {{servizio}} */
  reminderText?: string;
}

export interface TenantState {
  id: string;
  version: 1;
  createdAt: number;
  ownerId: string;
  sectorId: string;
  profile: CompanyProfile;
  overrides: ConfigOverrides;
  members: Member[];
  records: Record<string, BusinessRecord[]>;
  events: UsageEvent[];
  notifications: AppNotification[];
  adaptations: Adaptation[];
  /** contatori numerazione documenti per prefisso+anno */
  counters: Record<string, number>;
  billing?: BillingState;
  booking?: BookingSettings;
}

export const MAX_EVENTS = 5000;
