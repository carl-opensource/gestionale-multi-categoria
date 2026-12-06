'use client';
/**
 * Store applicativo (Zustand). Mantiene utente, tenant corrente e azioni di dominio.
 * Ogni mutazione passa da `mutate`, che clona lo stato, applica la modifica e
 * persiste il tenant tramite lo StorageAdapter (isolamento per chiave tenant).
 */
import { create } from 'zustand';
import { useMemo } from 'react';
import { getSector } from '@/config/sectors';
import { applyPatch, resolveConfig, type ResolvedConfig } from '@/core/config/resolve';
import type { ConfigOverrides } from '@/core/config/overrides';
import { evaluateRules } from '@/core/adaptive/engine';
import { runEventAutomations } from '@/core/automations/engine';
import { currentUser } from '@/core/auth/auth';
import { storage, type UserAccount } from '@/core/storage';
import type { BusinessRecord, DocTemplate, RecordValue } from '@/core/types';
import { isEmpty, uid } from '@/lib/utils';
import { MAX_EVENTS, type Role, type TenantState, type UsageEvent } from './model';

interface AppState {
  ready: boolean;
  user: UserAccount | null;
  tenant: TenantState | null;
  /** ruolo con cui si sta "guardando" l'app (demo dei permessi) */
  actingRole: Role | null;
  error: string | null;

  hydrate(): void;
  setTenant(t: TenantState | null): void;
  mutate(fn: (draft: TenantState) => void): void;
  setActingRole(r: Role | null): void;

  track(type: UsageEvent['type'], target: string, meta?: UsageEvent['meta']): void;
  createRecord(entity: string, data: Record<string, RecordValue>): BusinessRecord;
  updateRecord(entity: string, id: string, data: Record<string, RecordValue>): void;
  deleteRecord(entity: string, id: string): void;
  nextDocNumber(tpl: DocTemplate): string;

  setOverrides(ov: ConfigOverrides): void;
  runAdaptive(): number;
  acceptAdaptation(id: string): void;
  dismissAdaptation(id: string): void;
  revertAdaptation(id: string): void;
  markNotificationsRead(): void;
}

function config(t: TenantState): ResolvedConfig | null {
  const s = getSector(t.sectorId);
  return s ? resolveConfig(s, t.overrides) : null;
}

export const useApp = create<AppState>((set, get) => ({
  ready: false,
  user: null,
  tenant: null,
  actingRole: null,
  error: null,

  hydrate() {
    const user = currentUser();
    const session = storage.getSession();
    let tenant: TenantState | null = null;
    if (user && session?.tenantId && user.tenantIds.includes(session.tenantId)) tenant = storage.getTenant(session.tenantId);
    set({ ready: true, user, tenant });
  },

  setTenant(t) {
    if (t) storage.saveTenant(t);
    set({ tenant: t, user: currentUser() });
  },

  mutate(fn) {
    const t = get().tenant;
    if (!t) return;
    const draft = structuredClone(t);
    fn(draft);
    if (draft.events.length > MAX_EVENTS) draft.events = draft.events.slice(-MAX_EVENTS);
    try {
      storage.saveTenant(draft);
      set({ tenant: draft, error: null });
    } catch (e) {
      set({ error: (e as Error).message });
    }
  },

  setActingRole(r) {
    set({ actingRole: r });
  },

  track(type, target, meta) {
    get().mutate((d) => {
      d.events.push({ t: Date.now(), type, target, ...(meta ? { meta } : {}) });
    });
  },

  createRecord(entity, data) {
    const now = Date.now();
    const rec = { ...data, id: uid(), createdAt: now, updatedAt: now } as BusinessRecord;
    get().mutate((d) => {
      d.records[entity] = [rec, ...(d.records[entity] ?? [])];
      d.events.push({ t: now, type: 'record.create', target: entity });
      for (const [k, v] of Object.entries(data)) if (!isEmpty(v)) d.events.push({ t: now, type: 'field.filled', target: `${entity}.${k}` });
      const cfg = config(d);
      if (cfg)
        for (const n of runEventAutomations(cfg.automations, entity, cfg.entities[entity], rec, true))
          d.notifications.unshift({ id: uid('n'), t: now, message: n.message, level: n.level, read: false, source: n.automationId });
    });
    return rec;
  },

  updateRecord(entity, id, data) {
    const now = Date.now();
    get().mutate((d) => {
      const rows = d.records[entity] ?? [];
      const i = rows.findIndex((r) => r.id === id);
      if (i < 0) return;
      rows[i] = { ...rows[i], ...data, id, updatedAt: now };
      d.events.push({ t: now, type: 'record.update', target: entity });
      const cfg = config(d);
      if (cfg)
        for (const n of runEventAutomations(cfg.automations, entity, cfg.entities[entity], rows[i], false))
          d.notifications.unshift({ id: uid('n'), t: now, message: n.message, level: n.level, read: false, source: n.automationId });
    });
  },

  deleteRecord(entity, id) {
    get().mutate((d) => {
      d.records[entity] = (d.records[entity] ?? []).filter((r) => r.id !== id);
      d.events.push({ t: Date.now(), type: 'record.delete', target: entity });
    });
  },

  nextDocNumber(tpl) {
    const year = new Date().getFullYear();
    const key = `${tpl.prefix}-${year}`;
    let n = 0;
    get().mutate((d) => {
      n = (d.counters[key] ?? 0) + 1;
      d.counters[key] = n;
    });
    return `${key}-${String(n).padStart(3, '0')}`;
  },

  setOverrides(ov) {
    get().mutate((d) => {
      d.overrides = ov;
    });
  },

  runAdaptive() {
    const t = get().tenant;
    const cfg = t && config(t);
    if (!t || !cfg) return 0;
    const found = evaluateRules(t, cfg);
    if (found.length)
      get().mutate((d) => {
        d.adaptations.unshift(...found);
      });
    return found.length;
  },

  acceptAdaptation(id) {
    get().mutate((d) => {
      const a = d.adaptations.find((x) => x.id === id);
      const cfg = config(d);
      if (!a || !cfg || a.status !== 'pending') return;
      a.before = structuredClone(d.overrides);
      d.overrides = applyPatch(d.overrides, cfg, a.patch);
      a.status = 'accepted';
      a.decidedAt = Date.now();
      d.notifications.unshift({ id: uid('n'), t: Date.now(), message: `Configurazione adattata: ${a.title}`, level: 'success', read: false, source: 'adaptive' });
    });
  },

  dismissAdaptation(id) {
    get().mutate((d) => {
      const a = d.adaptations.find((x) => x.id === id);
      if (a && a.status === 'pending') {
        a.status = 'dismissed';
        a.decidedAt = Date.now();
      }
    });
  },

  revertAdaptation(id) {
    get().mutate((d) => {
      const a = d.adaptations.find((x) => x.id === id);
      if (!a || a.status !== 'accepted' || !a.before) return;
      d.overrides = a.before;
      a.status = 'reverted';
      a.decidedAt = Date.now();
    });
  },

  markNotificationsRead() {
    get().mutate((d) => {
      d.notifications.forEach((n) => (n.read = true));
    });
  },
}));

/** Configurazione effettiva del tenant corrente (memoizzata). */
export function useConfig(): ResolvedConfig | null {
  const sectorId = useApp((s) => s.tenant?.sectorId);
  const overrides = useApp((s) => s.tenant?.overrides);
  return useMemo(() => {
    const s = getSector(sectorId);
    return s ? resolveConfig(s, overrides ?? {}) : null;
  }, [sectorId, overrides]);
}

/** Ruolo effettivo dell'utente nel tenant (eventualmente sovrascritto per la demo). */
export function useRole(): Role {
  const acting = useApp((s) => s.actingRole);
  const tenant = useApp((s) => s.tenant);
  const user = useApp((s) => s.user);
  return acting ?? tenant?.members.find((m) => m.userId === user?.id)?.role ?? 'visualizzatore';
}

export function useRecords(entity: string): BusinessRecord[] {
  const rows = useApp((s) => s.tenant?.records[entity]);
  return useMemo(() => rows ?? [], [rows]);
}
