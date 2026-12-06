'use client';
import { useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { SECTORS } from '@/config/sectors';
import { SECTOR_FAMILIES, type SectorFamily } from '@/core/types';
import { resolveConfig } from '@/core/config/resolve';
import { getIcon } from '@/lib/icons';
import { cn } from '@/lib/utils';
import { sectorIcon } from './sector-icons';

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Esploratore dei settori: ricerca, filtro per famiglia, griglia di tessere e scheda di dettaglio. */
export function SectorExplorer({ onStart }: { onStart: (id: string) => void }) {
  const [q, setQ] = useState('');
  const [fam, setFam] = useState<SectorFamily | 'all'>('all');
  const [sel, setSel] = useState(SECTORS[0].id);

  const counts = useMemo(() => {
    const m = new Map<SectorFamily, number>();
    for (const s of SECTORS) m.set(s.family, (m.get(s.family) ?? 0) + 1);
    return m;
  }, []);

  const list = useMemo(() => {
    const n = norm(q.trim());
    return SECTORS.filter(
      (s) =>
        (fam === 'all' || s.family === fam) &&
        (!n || norm(`${s.name} ${s.description} ${s.entities.map((e) => e.labelPlural).join(' ')}`).includes(n)),
    );
  }, [q, fam]);

  const sector = SECTORS.find((s) => s.id === sel) ?? SECTORS[0];
  const cfg = useMemo(() => resolveConfig(sector, {}), [sector]);
  const SelIcon = getIcon(sectorIcon(sector.id));

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:items-start">
      <div className="min-w-0">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="lp-search">
            <Search className="h-4 w-4 shrink-0 text-[#71717a]" aria-hidden />
            <span className="sr-only">Cerca un settore</span>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cerca: dentista, cantina, officina…"
              type="search"
            />
            {q && (
              <button type="button" onClick={() => setQ('')} aria-label="Svuota la ricerca" className="text-[#71717a] hover:text-[#09090b]">
                <X className="h-4 w-4" />
              </button>
            )}
          </label>
          <p className="text-[13px] text-[#71717a] sm:ml-auto" aria-live="polite">
            {list.length === SECTORS.length ? `${SECTORS.length} settori` : `${list.length} di ${SECTORS.length}`}
          </p>
        </div>

        <div className="-mx-5 mt-4 flex gap-1.5 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Filtra per famiglia">
          {(['all', ...counts.keys()] as const).map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={fam === f}
              onClick={() => setFam(f)}
              className="lp-tab"
            >
              {f === 'all' ? 'Tutti' : SECTOR_FAMILIES[f]}
              <span className="tabular-nums opacity-60">{f === 'all' ? SECTORS.length : counts.get(f)}</span>
            </button>
          ))}
        </div>

        <div role="radiogroup" aria-label="Settori" className="lp-tiles mt-5">
          {list.map((s) => {
            const I = getIcon(sectorIcon(s.id));
            return (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={s.id === sel}
                onClick={() => setSel(s.id)}
                className="lp-tile"
                style={{ '--sx': s.accent } as React.CSSProperties}
              >
                <span className="lp-tile-ico">
                  <I className="h-4 w-4" aria-hidden />
                </span>
                <span className="min-w-0 text-left">
                  <span className="block truncate text-[14px] font-medium text-[#09090b]">{s.name}</span>
                  <span className="block truncate text-[12px] text-[#71717a]">{s.entities.map((e) => e.labelPlural).slice(0, 2).join(' · ')}</span>
                </span>
              </button>
            );
          })}
          {list.length === 0 && (
            <p className="col-span-full rounded-2xl border border-dashed border-black/15 p-6 text-center text-[14px] text-[#52525b]">
              Nessun settore trovato. Scegli quello più vicino al tuo: menu e campi si cambiano dopo.
            </p>
          )}
        </div>
      </div>

      <aside
        className="lp-sheen p-6 sm:p-7 lg:sticky lg:top-28"
        aria-live="polite"
        style={{ '--sx': sector.accent } as React.CSSProperties}
      >
        <div key={sector.id} className="lp-swap">
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[var(--sx)] text-white shadow-[inset_0_-3px_0_rgb(0_0_0/.2),0_10px_24px_-10px_var(--sx)]">
              <SelIcon className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <h3 className="font-display text-[24px] font-semibold tracking-[-0.03em]">{sector.name}</h3>
              <p className="text-[13px] text-[#71717a]">{SECTOR_FAMILIES[sector.family]}</p>
            </div>
          </div>
          <p className="mt-4 text-[15px] leading-relaxed text-[#3f3f46]">{sector.description}</p>

          <p className="mb-2 mt-6 text-[13px] font-medium text-[#52525b]">Nel menu</p>
          <div className="flex flex-wrap gap-1.5">
            {cfg.menu.map((m) => {
              const I = getIcon(m.icon);
              return (
                <span key={m.id} className="lp-panel inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[12.5px] text-[#3f3f46]">
                  <I className="h-3.5 w-3.5 text-[var(--sx)]" aria-hidden />
                  {m.label}
                </span>
              );
            })}
          </div>

          <dl className="mt-6 grid grid-cols-3 gap-2 text-center">
            {[
              [cfg.dashboard.length, 'indicatori'],
              [cfg.documents.length, 'documenti'],
              [cfg.automations.length, 'automazioni'],
            ].map(([n, l]) => (
              <div key={l as string} className="lp-panel flex flex-col-reverse px-2 py-3">
                <dt className="text-[12px] text-[#71717a]">{l}</dt>
                <dd className="font-display text-[26px] font-semibold tracking-[-0.04em] tabular-nums">{n}</dd>
              </div>
            ))}
          </dl>

          <button type="button" className="lp-btn lp-btn-accent mt-7 w-full" onClick={() => onStart(sector.id)}>
            Inizia come {sector.name}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </aside>
    </div>
  );
}
