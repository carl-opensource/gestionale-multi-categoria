'use client';
import { useMemo } from 'react';
import type { SectorConfig } from '@/core/types';
import { resolveConfig } from '@/core/config/resolve';
import { getIcon } from '@/lib/icons';
import { cn } from '@/lib/utils';

/** Anteprima della configurazione generata per un settore (menu, dashboard, documenti, automazioni). */
export function SectorPreview({ sector, compact, className }: { sector: SectorConfig; compact?: boolean; className?: string }) {
  const cfg = useMemo(() => resolveConfig(sector, {}), [sector]);
  return (
    <div className={cn('grid gap-4', compact ? '' : 'md:grid-cols-[220px_1fr]', className)}>
      <div className="rounded-md border bg-[hsl(216_28%_15%)] p-3 text-white">
        <p className="mb-2 px-2 text-xs text-white/60">Menu</p>
        <ul className="grid gap-0.5">
          {cfg.menu.map((m) => {
            const Icon = getIcon(m.icon);
            return (
              <li key={m.id} className="flex items-center gap-2 rounded px-2 py-1.5 text-sm text-white/90">
                <Icon className="h-4 w-4 text-white/60" aria-hidden /> {m.label}
              </li>
            );
          })}
        </ul>
      </div>
      {!compact && (
        <div className="grid content-start gap-4">
          <div>
            <p className="mb-2 text-sm font-medium">Dashboard</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {cfg.dashboard.map((w) => (
                <div key={w.id} className={cn('rounded-md border bg-card px-3 py-2 text-xs', (w.span ?? 1) > 1 && 'col-span-2')}>
                  <span className="text-muted-foreground">{w.type === 'kpi' ? 'Indicatore' : w.type === 'list' ? 'Elenco' : w.type === 'progress' ? 'Avanzamento' : 'Grafico'}</span>
                  <p className="font-medium leading-snug">{w.title}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-sm font-medium">Documenti pronti</p>
              <ul className="grid gap-1 text-sm text-muted-foreground">
                {cfg.documents.map((d) => (
                  <li key={d.id}>{d.name}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="mb-2 text-sm font-medium">Automazioni</p>
              <ul className="grid gap-1 text-sm text-muted-foreground">
                {cfg.automations.map((a) => (
                  <li key={a.id} className="flex items-start gap-2">
                    <span className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full', a.enabled ? 'bg-primary' : 'bg-border')} aria-hidden />
                    <span>
                      {a.name}
                      {!a.enabled && ' (disattivata)'}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
