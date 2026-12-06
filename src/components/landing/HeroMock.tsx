'use client';
import { useMemo } from 'react';
import type { SectorConfig } from '@/core/types';
import { resolveConfig } from '@/core/config/resolve';
import { aggregate, applyFilters, recordTitle } from '@/core/query';
import { getIcon } from '@/lib/icons';
import { BrandMark } from '@/components/brand';
import { cn } from '@/lib/utils';
import { sectorIcon } from './sector-icons';

const euro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });

function fmt(n: number, format?: string) {
  if (format === 'money') return euro.format(n);
  if (format === 'percent') return `${Math.round(n)}%`;
  return new Intl.NumberFormat('it-IT', { maximumFractionDigits: 1 }).format(n);
}

/**
 * Mockup dell'app costruito in HTML a partire dalla vera configurazione del settore:
 * menu, indicatori calcolati sui dati demo, elenco e automazioni.
 */
export function HeroMock({ sector }: { sector: SectorConfig }) {
  const cfg = useMemo(() => resolveConfig(sector, {}), [sector]);
  const seed = useMemo(() => sector.seed(), [sector]);

  const kpis = cfg.dashboard.filter((w) => w.type === 'kpi').slice(0, 3);
  const list = cfg.dashboard.find((w) => w.type === 'list');
  const listEnt = list ? cfg.entities[list.entity] : undefined;
  const listRows = list ? applyFilters(seed[list.entity] ?? [], list.filters).slice(0, 4) : [];
  const SectorIcon = getIcon(sectorIcon(sector.id));
  const suggested = cfg.menu[Math.min(3, cfg.menu.length - 1)];

  return (
    <div className="lp-mock" style={{ '--sx': sector.accent } as React.CSSProperties}>
      <div className="lp-mock-bar" aria-hidden>
        <i />
        <i />
        <i />
        <span className="lp-mock-url">gestionale.app/{sector.id}</span>
      </div>
      <div key={sector.id} className="lp-swap grid md:grid-cols-[210px_minmax(0,1fr)]">
        {/* Sidebar */}
        <aside className="hidden bg-[#18181b] p-3 text-white md:block">
          <div className="mb-4 flex items-center gap-2 px-2 pt-1">
            <BrandMark className="h-5 w-5" />
            <span className="truncate text-[13px] font-medium">{sector.name}</span>
          </div>
          <ul className="grid gap-0.5">
            {cfg.menu.slice(0, 9).map((m, i) => {
              const Icon = getIcon(m.icon);
              return (
                <li
                  key={m.id}
                  className={cn(
                    'flex items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-[12.5px]',
                    i === 0 ? 'bg-[var(--sx)] text-white shadow-[inset_0_1px_0_rgb(255_255_255/.15),inset_0_-2px_0_rgb(0_0_0/.25)]' : 'text-white/60',
                  )}
                >
                  <Icon className={cn('h-3.5 w-3.5', i === 0 ? 'text-white' : 'text-white/40')} aria-hidden />
                  <span className="truncate">{m.label}</span>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Contenuto */}
        <div className="min-w-0 bg-[#fafafa] p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--sx)] text-white shadow-[inset_0_-2px_0_rgb(0_0_0/.2)] transition-colors duration-500">
                <SectorIcon className="h-4 w-4" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[14px] font-semibold tracking-tight text-[#09090b]">Dashboard</p>
                <p className="truncate text-[11.5px] text-[#71717a]">{sector.description}</p>
              </div>
            </div>
            <span className="hidden shrink-0 rounded-full border border-black/10 bg-white px-2.5 py-1 text-[11px] text-[#52525b] sm:inline">
              Dati demo
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {kpis.map((w, i) => {
              const rows = applyFilters(seed[w.entity] ?? [], w.filters);
              const v = aggregate(rows, w.metric, w.field);
              return (
                <div key={w.id} className={cn('lp-panel p-3', i === 2 && 'hidden sm:block')}>
                  <p className="truncate text-[11px] text-[#71717a]">{w.title}</p>
                  <p className="mt-1 font-display text-[22px] font-semibold tracking-[-0.03em] text-[#09090b] tabular-nums">
                    {fmt(v, w.format)}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-2.5 grid gap-2.5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
            <div className="lp-panel p-3">
              <p className="mb-2 text-[11.5px] font-medium text-[#3f3f46]">{list?.title ?? 'Ultimi inserimenti'}</p>
              <ul className="grid gap-1.5">
                {listRows.map((r) => (
                  <li key={r.id} className="flex items-center gap-2 text-[12px] text-[#3f3f46]">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--sx)]" aria-hidden />
                    <span className="truncate">{recordTitle(listEnt, r)}</span>
                  </li>
                ))}
                {listRows.length === 0 && <li className="text-[12px] text-[#a1a1aa]">Nessun elemento</li>}
              </ul>
            </div>
            <div className="lp-panel hidden p-3 sm:block">
              <p className="mb-2 text-[11.5px] font-medium text-[#3f3f46]">Automazioni</p>
              <ul className="grid gap-1.5">
                {cfg.automations.slice(0, 4).map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-2 text-[12px] text-[#3f3f46]">
                    <span className="truncate">{a.name}</span>
                    <span
                      className={cn(
                        'relative h-[14px] w-[24px] shrink-0 rounded-full transition-colors',
                        a.enabled ? 'bg-[var(--sx)]' : 'bg-[#d4d4d8]',
                      )}
                      aria-hidden
                    >
                      <span
                        className={cn(
                          'absolute top-[2px] h-[10px] w-[10px] rounded-full bg-white shadow',
                          a.enabled ? 'left-[12px]' : 'left-[2px]',
                        )}
                      />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {suggested && (
            <div className="mt-2.5 flex items-center gap-2.5 rounded-xl border-l-4 border-[#f2c94c] bg-[#fdf6dd] px-3 py-2.5 text-[12px] text-[#3f3f46]">
              <span className="lp-pulse grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#f2c94c] text-[#09090b]">
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                  <path d="M12 3v3M5.6 5.6l2.1 2.1M3 12h3M18.4 5.6l-2.1 2.1M21 12h-3M9 17h6M10 21h4M12 7a5 5 0 0 0-3 9h6a5 5 0 0 0-3-9z" />
                </svg>
              </span>
              <span className="min-w-0">
                Usi <b className="font-semibold">{suggested.label}</b> più di ogni altro modulo: lo porto in cima al menu?
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
