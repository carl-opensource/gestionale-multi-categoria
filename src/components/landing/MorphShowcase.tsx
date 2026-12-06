'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { getSector } from '@/config/sectors';
import { resolveConfig } from '@/core/config/resolve';
import type { SectorConfig } from '@/core/types';
import { getIcon } from '@/lib/icons';
import { cn } from '@/lib/utils';
import { HeroMock } from './HeroMock';
import { sectorIcon } from './sector-icons';

/** Settori molto diversi tra loro, per far vedere quanto cambia l'interfaccia. */
const SHOWCASE = ['ristorazione', 'dentisti', 'artigiani-edilizia', 'cantine-vinicole', 'consulenza-it', 'stabilimenti-balneari'];

/**
 * Sezione "pinnata": mentre scorri, lo stesso gestionale si trasforma da un settore all'altro.
 * Il progresso è letto dalla posizione della sezione (funziona anche con Lenis e senza animazioni).
 */
export function MorphShowcase({ total }: { total: number }) {
  const sectors = useMemo(
    () => SHOWCASE.map((id) => getSector(id)).filter((s): s is SectorConfig => !!s),
    [],
  );
  const ref = useRef<HTMLElement>(null);
  const [idx, setIdx] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
      setProgress(p);
      setIdx(Math.min(sectors.length - 1, Math.floor(p * sectors.length)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [sectors.length]);

  const active = sectors[idx] ?? sectors[0];
  const cfg = useMemo(() => (active ? resolveConfig(active, {}) : null), [active]);
  if (!active || !cfg) return null;
  const sectorEntities = active.entities.map((e) => e.labelPlural);

  function jump(i: number) {
    const el = ref.current;
    if (!el) return;
    const span = el.offsetHeight - window.innerHeight;
    const top = el.getBoundingClientRect().top + window.scrollY + span * ((i + 0.5) / sectors.length);
    window.scrollTo({ top, behavior: 'smooth' });
  }

  return (
    <section
      ref={ref}
      className="lp-morph"
      style={{ height: `${sectors.length * 85 + 40}vh`, '--sx': active.accent } as React.CSSProperties}
      aria-labelledby="morph-title"
    >
      <div className="lp-morph-stage">
        <span className="lp-morph-glow" aria-hidden />
        <div className="relative mx-auto grid h-full max-w-[1240px] content-center gap-6 px-5 sm:px-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.4fr)] lg:items-center lg:gap-12">
          <div>
            <p className="text-[13px] font-medium text-white/60">Stesso gestionale, {total} forme diverse</p>
            <h2 id="morph-title" className="lp-h2 mt-3 !text-[clamp(32px,3.4vw,50px)] text-white">
              Scorri e guardalo <span className="text-white/45">cambiare mestiere.</span>
            </h2>

            <ol className="mt-6 hidden gap-1 lg:grid">
              {sectors.map((s, i) => {
                const I = getIcon(sectorIcon(s.id));
                const on = i === idx;
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => jump(i)}
                      className={cn('lp-morph-item', on && 'is-on')}
                      aria-current={on ? 'step' : undefined}
                    >
                      <span className="lp-morph-ico">
                        <I className="h-4 w-4" aria-hidden />
                      </span>
                      {s.name}
                    </button>
                  </li>
                );
              })}
            </ol>

            <div className="mt-5 flex gap-1.5 lg:hidden" aria-hidden>
              {sectors.map((s, i) => (
                <span key={s.id} className={cn('h-1.5 flex-1 rounded-full', i <= idx ? 'bg-[var(--sx)]' : 'bg-white/15')} />
              ))}
            </div>

            <div key={active.id} className="lp-swap mt-4 text-[13.5px] leading-relaxed text-white/70 lg:mt-6 lg:text-[14px]">
              <p>
                <span className="font-medium text-white">{active.name}:</span>{' '}
                {sectorEntities.slice(0, 4).join(', ').toLowerCase()}, con {cfg.automations.length} automazioni e{' '}
                {cfg.documents.length} modelli di documento.
              </p>
            </div>
          </div>

          <div className="relative">
            <div className="lp-morph-bar hidden lg:block" aria-hidden>
              <span style={{ transform: `scaleX(${progress})` }} />
            </div>
            <HeroMock sector={active} />
          </div>
        </div>
      </div>
    </section>
  );
}
