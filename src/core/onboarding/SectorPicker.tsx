'use client';
import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { SECTORS } from '@/config/sectors';
import { SECTOR_FAMILIES, type SectorFamily } from '@/core/types';
import { Input } from '@/components/ui/input';
import { EmptyState } from '@/components/ui/states';
import { cn } from '@/lib/utils';

/** Griglia dei settori, filtrabile per testo e famiglia. */
export function SectorPicker({ value, onChange }: { value: string | null; onChange: (id: string) => void }) {
  const [q, setQ] = useState('');
  const [family, setFamily] = useState<SectorFamily | 'all'>('all');
  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return SECTORS.filter(
      (s) =>
        (family === 'all' || s.family === family) &&
        (!term || `${s.name} ${s.description} ${s.entities.map((e) => e.labelPlural).join(' ')}`.toLowerCase().includes(term)),
    );
  }, [q, family]);

  return (
    <div className="grid gap-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative md:w-72">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" aria-hidden />
          <Input className="pl-9" placeholder="Cerca: pizzeria, cantiere, vaccini…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cerca settore" />
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtra per famiglia">
          {(['all', ...Object.keys(SECTOR_FAMILIES)] as (SectorFamily | 'all')[]).map((f) => (
            <button
              key={f}
              onClick={() => setFamily(f)}
              aria-pressed={family === f}
              className={cn(
                'rounded-full border px-3 py-1 text-xs transition-colors',
                family === f ? 'border-foreground bg-foreground text-background' : 'bg-card hover:bg-muted',
              )}
            >
              {f === 'all' ? `Tutti (${SECTORS.length})` : SECTOR_FAMILIES[f]}
            </button>
          ))}
        </div>
      </div>
      {list.length === 0 ? (
        <EmptyState title="Nessun settore trovato" description="Prova con un'altra parola o togli il filtro." />
      ) : (
        <div role="radiogroup" aria-label="Settore di attività" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((s) => (
            <button
              key={s.id}
              role="radio"
              aria-checked={value === s.id}
              onClick={() => onChange(s.id)}
              className={cn(
                'flex items-start gap-3 rounded-lg border bg-card p-4 text-left transition-colors hover:border-foreground/30',
                value === s.id && 'border-primary ring-2 ring-primary/30',
              )}
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-2xl" style={{ background: `${s.accent}1a` }} aria-hidden>
                {s.emoji}
              </span>
              <span>
                <span className="block font-medium">{s.name}</span>
                <span className="mt-0.5 block text-sm leading-snug text-muted-foreground">{s.description}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
