/** Ruoli e permessi (RBAC semplice, valutato lato client nella demo). */
import type { Role } from '@/core/tenant/model';

export type Permission = 'read' | 'create' | 'update' | 'delete' | 'export' | 'manageSettings' | 'manageUsers' | 'manageConfig';

const MATRIX: Record<Role, Permission[]> = {
  admin: ['read', 'create', 'update', 'delete', 'export', 'manageSettings', 'manageUsers', 'manageConfig'],
  operatore: ['read', 'create', 'update', 'export'],
  visualizzatore: ['read'],
};

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Amministratore',
  operatore: 'Operatore',
  visualizzatore: 'Visualizzatore',
};

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  admin: 'Accesso completo: dati, utenti, impostazioni e configurazione.',
  operatore: 'Crea e modifica i dati ed esporta report. Non elimina e non cambia impostazioni.',
  visualizzatore: 'Sola lettura.',
};

export function can(role: Role | undefined, p: Permission): boolean {
  return !!role && MATRIX[role].includes(p);
}
