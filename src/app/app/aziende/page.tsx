'use client';
import { useRouter } from 'next/navigation';
import { useMemo } from 'react';
import { ArrowRight, Building2, Plus } from 'lucide-react';
import { getSector } from '@/config/sectors';
import { SECTOR_FAMILIES } from '@/core/types';
import { resolveConfig } from '@/core/config/resolve';
import { storage } from '@/core/storage';
import { useApp } from '@/core/tenant/store';
import { getIcon } from '@/lib/icons';
import { sectorIcon } from '@/components/landing/sector-icons';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/states';
import { cn } from '@/lib/utils';

/** Elenco delle aziende dell'utente: con l'account demo, una per ogni settore. */
export default function AziendePage() {
  const router = useRouter();
  const user = useApp((s) => s.user);
  const current = useApp((s) => s.tenant?.id);
  const hydrate = useApp((s) => s.hydrate);
  const setActingRole = useApp((s) => s.setActingRole);

  const items = useMemo(
    () =>
      (user?.tenantIds ?? [])
        .map((id) => storage.getTenant(id))
        .filter((t): t is NonNullable<typeof t> => !!t)
        .map((t) => {
          const sector = getSector(t.sectorId);
          const cfg = sector ? resolveConfig(sector, t.overrides) : null;
          const records = Object.values(t.records).reduce((n, rows) => n + rows.length, 0);
          return { t, sector, cfg, records };
        }),
    [user],
  );

  function open(id: string) {
    if (!user) return;
    storage.saveSession({ userId: user.id, tenantId: id });
    setActingRole(null);
    hydrate();
    router.push('/app/dashboard');
  }

  return (
    <div>
      <PageHeader
        icon={<Building2 />}
        title="Le tue aziende"
        description={
          items.length > 1
            ? `Hai ${items.length} aziende. Aprine una per vedere come si presenta il gestionale per quel settore.`
            : 'Qui trovi tutte le aziende collegate al tuo account.'
        }
        actions={
          <Button variant="outline" onClick={() => router.push('/onboarding')}>
            <Plus /> Nuova azienda
          </Button>
        }
      />

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map(({ t, sector, cfg, records }) => {
          const Icon = getIcon(sectorIcon(t.sectorId));
          const active = t.id === current;
          return (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => open(t.id)}
                className={cn(
                  'group flex h-full w-full flex-col rounded-xl border bg-card p-5 text-left shadow-sm transition-[box-shadow,border-color] hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  active && 'border-primary/60 ring-1 ring-primary/30',
                )}
              >
                <div className="flex items-start gap-3">
                  <span
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-lg text-white"
                    style={{ background: t.profile.brandColor }}
                  >
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-display text-lg font-semibold leading-tight">{t.profile.name}</span>
                    <span className="block truncate text-sm text-muted-foreground">
                      {sector?.name ?? t.sectorId}
                      {sector ? ` · ${SECTOR_FAMILIES[sector.family]}` : ''}
                    </span>
                  </span>
                  {active && <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">Aperta</span>}
                </div>

                {cfg && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {cfg.menu.slice(1, 6).map((m) => (
                      <span key={m.id} className="rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">
                        {m.label}
                      </span>
                    ))}
                    {cfg.menu.length > 6 && (
                      <span className="rounded-md px-1 py-1 text-xs text-muted-foreground">+{cfg.menu.length - 6}</span>
                    )}
                  </div>
                )}

                <div className="mt-auto flex items-center justify-between pt-5 text-sm">
                  <span className="text-muted-foreground">{records} elementi salvati</span>
                  <span className="inline-flex items-center gap-1 font-medium text-primary">
                    Apri <ArrowRight className="h-4 w-4" aria-hidden />
                  </span>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
