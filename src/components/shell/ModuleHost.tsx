'use client';
import '@/modules/register';
import Link from 'next/link';
import { useEffect } from 'react';
import { PackageX } from 'lucide-react';
import { resolveModule } from '@/core/modules/registry';
import { useApp, useConfig } from '@/core/tenant/store';
import { Button } from '@/components/ui/button';
import { EmptyState, Loading } from '@/components/ui/states';

/** Carica il modulo registrato per l'id di route, rispettando le feature flag del tenant. */
export function ModuleHost({ id }: { id: string }) {
  const cfg = useConfig();
  const track = useApp((s) => s.track);
  const runAdaptive = useApp((s) => s.runAdaptive);

  useEffect(() => {
    if (!cfg) return;
    track('module.open', id);
    runAdaptive();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, !!cfg]);

  if (!cfg) return <Loading />;
  const isSystem = cfg.system.some((m) => m.id === id);
  const mod = cfg.modules.find((m) => m.id === id);
  const def = resolveModule(id, cfg);

  if (!def || (!isSystem && !mod))
    return (
      <EmptyState
        icon={<PackageX />}
        title="Modulo non disponibile per il tuo settore"
        description="Questa sezione non fa parte della configurazione della tua azienda."
        action={
          <Button asChild variant="outline">
            <Link href="/app/dashboard">Torna alla dashboard</Link>
          </Button>
        }
      />
    );
  if (mod && !mod.enabled)
    return (
      <EmptyState
        icon={<PackageX />}
        title={`Il modulo ${mod.label} è disattivato`}
        description="Puoi riattivarlo da «La mia configurazione»."
        action={
          <Button asChild>
            <Link href="/app/configurazione">Apri la configurazione</Link>
          </Button>
        }
      />
    );

  const Component = def.component;
  return <Component moduleId={id} cfg={cfg} />;
}
