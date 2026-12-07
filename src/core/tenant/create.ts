/**
 * Creazione tenant, seed dei dati demo di settore e cambio settore con migrazione sicura.
 */
import { getSector } from '@/config/sectors';
import { CORE_ENTITY_KEYS } from '@/core/config/core-entities';
import type { BusinessRecord } from '@/core/types';
import type { UserAccount } from '@/core/storage';
import { uid } from '@/lib/utils';
import { newBilling } from '@/core/billing/status';
import type { CompanyProfile, TenantState } from './model';

function seedRecords(sectorId: string): Record<string, BusinessRecord[]> {
  const sector = getSector(sectorId);
  if (!sector) return {};
  const now = Date.now();
  const data = sector.seed();
  return Object.fromEntries(
    Object.entries(data).map(([k, rows]) => [k, rows.map((r) => ({ ...r, createdAt: now, updatedAt: now }))]),
  );
}

/** Ricava i contatori di numerazione dai documenti esistenti (es. PRV-2026-003 → 3). */
function countersFrom(records: Record<string, BusinessRecord[]>): Record<string, number> {
  const counters: Record<string, number> = {};
  for (const d of records.documenti ?? []) {
    const m = /^([A-Z]+)-(\d{4})-(\d+)$/.exec(String(d.numero ?? ''));
    if (m) counters[`${m[1]}-${m[2]}`] = Math.max(counters[`${m[1]}-${m[2]}`] ?? 0, Number(m[3]));
  }
  return counters;
}

export function createTenant(opts: { owner: UserAccount; profile: CompanyProfile; sectorId: string; withDemo: boolean }): TenantState {
  const records = opts.withDemo ? seedRecords(opts.sectorId) : {};
  return {
    id: uid('t'),
    version: 1,
    createdAt: Date.now(),
    ownerId: opts.owner.id,
    sectorId: opts.sectorId,
    profile: opts.profile,
    overrides: {},
    members: [
      { id: uid('m'), name: opts.owner.name, email: opts.owner.email, role: 'admin', userId: opts.owner.id },
      ...(opts.withDemo
        ? [
            { id: uid('m'), name: 'Sara Operatrice', email: 'sara@demo.example', role: 'operatore' as const },
            { id: uid('m'), name: 'Paolo Commercialista', email: 'paolo@demo.example', role: 'visualizzatore' as const },
          ]
        : []),
    ],
    records,
    events: [],
    notifications: [
      { id: uid('n'), t: Date.now(), message: `Benvenuto! Il gestionale è configurato per il settore ${getSector(opts.sectorId)?.name}.`, level: 'success', read: false },
    ],
    adaptations: [],
    counters: countersFrom(records),
    billing: newBilling(opts.sectorId),
  };
}

/**
 * Cambio settore.
 * - Entità trasversali (clienti, appuntamenti, documenti) → migrate e conservate
 * - Entità specifiche del vecchio settore → incluse nel backup e rimosse
 * - Override di configurazione → azzerati (non compatibili)
 */
export function changeSector(t: TenantState, newSectorId: string, loadDemo: boolean): { tenant: TenantState; backup: object } {
  const backup = {
    kind: 'gmc-sector-backup',
    exportedAt: new Date().toISOString(),
    fromSector: t.sectorId,
    toSector: newSectorId,
    overrides: t.overrides,
    records: t.records,
  };
  const kept: Record<string, BusinessRecord[]> = {};
  for (const k of CORE_ENTITY_KEYS) if (t.records[k]) kept[k] = t.records[k];
  if (loadDemo) {
    const demo = seedRecords(newSectorId);
    for (const [k, rows] of Object.entries(demo)) {
      if (CORE_ENTITY_KEYS.includes(k as never)) {
        // evita collisioni di id con i record migrati
        const ids = new Set((kept[k] ?? []).map((r) => r.id));
        kept[k] = [...(kept[k] ?? []), ...rows.filter((r) => !ids.has(r.id))];
      } else kept[k] = rows;
    }
  }
  return {
    backup,
    tenant: {
      ...t,
      sectorId: newSectorId,
      overrides: {},
      records: kept,
      adaptations: [],
      counters: { ...t.counters, ...countersFrom(kept) },
      notifications: [
        { id: uid('n'), t: Date.now(), message: `Settore cambiato in ${getSector(newSectorId)?.name}. I dati comuni sono stati migrati.`, level: 'success', read: false },
        ...t.notifications,
      ],
    },
  };
}
