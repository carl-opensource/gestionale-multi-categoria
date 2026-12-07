'use client';
import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { SECTORS } from '@/config/sectors';
import {
  ANNUAL_MONTHS_PAID,
  EXTRA_USER_MONTHLY,
  PLAN_ORDER,
  PLANS,
  TRIAL_DAYS,
  euro,
  monthlyPrice,
  recommendedPlan,
  yearlyTotal,
  type BillingCycle,
} from '@/core/billing/plans';
import { cn } from '@/lib/utils';

const SORTED = [...SECTORS].sort((a, b) => a.name.localeCompare(b.name, 'it'));

/** Prezzi: tre piani, il settore scelto evidenzia quello consigliato. */
export function Pricing({ onStart, initialSector }: { onStart: (id?: string) => void; initialSector?: string }) {
  const [cycle, setCycle] = useState<BillingCycle>('mensile');
  const [sectorId, setSectorId] = useState(initialSector ?? 'parrucchieri');
  const sector = SECTORS.find((s) => s.id === sectorId);
  const rec = recommendedPlan(sectorId);

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <label className="flex flex-wrap items-center gap-2 text-[14px] text-[#52525b]">
          Il tuo settore
          <select
            className="lp-select"
            value={sectorId}
            onChange={(e) => setSectorId(e.target.value)}
          >
            {SORTED.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        <div className="flex gap-1 self-start rounded-full bg-black/[0.04] p-1 sm:self-auto" role="group" aria-label="Frequenza di pagamento">
          <button type="button" className="lp-tab" aria-pressed={cycle === 'mensile'} onClick={() => setCycle('mensile')}>
            Mensile
          </button>
          <button type="button" className="lp-tab" aria-pressed={cycle === 'annuale'} onClick={() => setCycle('annuale')}>
            Annuale
            <span className="lp-save">{12 - ANNUAL_MONTHS_PAID} mesi gratis</span>
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3 lg:items-stretch">
        {PLAN_ORDER.map((id) => {
          const p = PLANS[id];
          const on = id === rec;
          return (
            <article
              key={id}
              className={cn('lp-price flex flex-col p-7', on ? 'lp-sheen-dark is-rec' : 'lp-sheen')}
              style={on && sector ? ({ '--sx': sector.accent } as React.CSSProperties) : undefined}
            >
              <div className="flex min-h-[26px] items-center justify-between gap-2">
                <h3 className="font-display text-[20px] font-semibold tracking-[-0.02em]">{p.name}</h3>
                {on && sector && <span className="lp-rec-badge">Consigliato per {sector.name}</span>}
              </div>
              <p className={cn('mt-1 text-[14px]', on ? 'text-white/65' : 'text-[#52525b]')}>{p.tagline}</p>

              <p className="mt-6 flex items-baseline gap-1.5">
                <span className="font-display text-[44px] font-semibold leading-none tracking-[-0.04em] tabular-nums">
                  {euro(monthlyPrice(id, cycle))}
                </span>
                <span className={cn('text-[14px]', on ? 'text-white/60' : 'text-[#71717a]')}>/mese + IVA</span>
              </p>
              <p className={cn('mt-2 text-[13px]', on ? 'text-white/60' : 'text-[#71717a]')}>
                {cycle === 'annuale' ? `${euro(yearlyTotal(id))} all'anno` : 'Pagamento mensile, disdici quando vuoi'} · {p.users} utenti inclusi
              </p>

              <ul className="mt-6 grid gap-2.5 text-[14.5px]">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2.5">
                    <Check className={cn('mt-0.5 h-4 w-4 shrink-0', on ? 'text-[var(--sx,#14907b)]' : 'text-[var(--accent)]')} aria-hidden />
                    <span className={on ? 'text-white/85' : 'text-[#3f3f46]'}>{f}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                className={cn('lp-btn mt-8 w-full', on ? 'lp-btn-accent' : 'lp-btn-dark')}
                onClick={() => onStart(sectorId)}
              >
                Prova {TRIAL_DAYS} giorni gratis
                {on && <ArrowRight className="h-4 w-4" aria-hidden />}
              </button>
            </article>
          );
        })}
      </div>

      <p className="mt-6 text-center text-[14px] text-[#52525b]">
        Nessuna carta per la prova. Utenti in più: {euro(EXTRA_USER_MONTHLY)} al mese ciascuno. Tutti i prezzi sono IVA esclusa.
      </p>
    </div>
  );
}
