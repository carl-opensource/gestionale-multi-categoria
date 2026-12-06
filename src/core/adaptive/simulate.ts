/**
 * "Simula 30 giorni d'uso": genera eventi d'uso realistici per mostrare il motore
 * adattivo in azione nella demo, senza attendere settimane di utilizzo reale.
 */
import type { ResolvedConfig } from '@/core/config/resolve';
import type { BusinessRecord } from '@/core/types';
import type { TenantState, UsageEvent } from '@/core/tenant/model';
import { day } from '@/config/seed-helpers';
import { uid } from '@/lib/utils';

const DAY = 86_400_000;

export function simulateUsage(tenant: TenantState, cfg: ResolvedConfig): { events: UsageEvent[]; records: Record<string, BusinessRecord[]>; focus: string } {
  const now = Date.now();
  const rand = (n: number) => Math.floor(Math.random() * n);
  const t = () => now - rand(28 * DAY);

  const entityModules = cfg.menu.filter((m) => !m.locked && cfg.entities[m.id] && cfg.sector.entities.some((e) => e.key === m.id));
  // modulo "di fatto" più usato: l'ultima entità di settore nel menu (così non è già in cima)
  const focus = entityModules[entityModules.length - 1]?.id ?? cfg.menu[1]?.id ?? 'clienti';
  const others = cfg.menu.filter((m) => !m.locked && m.id !== focus && m.id !== 'report').map((m) => m.id);

  const events: UsageEvent[] = [];
  for (let i = 0; i < 140; i++) events.push({ t: t(), type: 'module.open', target: focus });
  for (let i = 0; i < 90; i++) events.push({ t: t(), type: 'module.open', target: others[rand(others.length)] ?? 'clienti' });
  for (let i = 0; i < 25; i++) events.push({ t: t(), type: 'module.open', target: 'dashboard' });

  // creazioni nel modulo prevalente, compilando sempre un campo che non è in elenco
  const ent = cfg.entities[focus];
  const hiddenField = ent?.fields.find((f) => !f.showInList && f.type !== 'textarea');
  for (let i = 0; i < 12; i++) {
    const ts = t();
    events.push({ t: ts, type: 'record.create', target: focus });
    if (hiddenField) events.push({ t: ts, type: 'field.filled', target: `${focus}.${hiddenField.key}` });
  }

  // preventivi inviati e mai convertiti
  const clienti = tenant.records.clienti ?? [];
  const tpl = cfg.documents.find((d) => d.kind === 'preventivo');
  const year = new Date().getFullYear();
  const preventivi: BusinessRecord[] = Array.from({ length: 9 }, (_, i) => ({
    id: uid('sim'),
    numero: `${tpl?.prefix ?? 'PRV'}-${year}-S${String(i + 1).padStart(2, '0')}`,
    tipo: 'preventivo',
    template: tpl?.id,
    cliente: clienti[i % Math.max(1, clienti.length)]?.id,
    data: day(-(8 + i * 2)),
    stato: 'Inviato',
    iva: tpl?.vatRate ?? 22,
    righe: [{ descrizione: tpl?.defaultLines?.[0]?.descrizione ?? 'Prestazione', quantita: 1 + rand(4), prezzo: 80 + rand(400) }],
    createdAt: now,
    updatedAt: now,
  }));
  for (const p of preventivi) events.push({ t: t(), type: 'record.create', target: 'documenti', meta: { tipo: 'preventivo', id: p.id } });

  return { events: events.sort((a, b) => a.t - b.t), records: { documenti: preventivi }, focus };
}
