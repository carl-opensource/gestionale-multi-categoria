/**
 * Modello dati del tenant (un'azienda = un tenant isolato).
 * È anche lo "schema" della versione localStorage; la controparte relazionale
 * è in prisma/schema.prisma.
 */
import type { BusinessRecord } from '@/core/types';
import type { ConfigOverrides, PatchOp } from '@/core/config/overrides';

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
}

export const MAX_EVENTS = 5000;
