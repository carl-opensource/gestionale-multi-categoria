'use client';
/**
 * Shell dell'app: guardia di sessione, sidebar generata dalla config, topbar,
 * branding del tenant (colore primario) e tracciamento delle aperture modulo.
 */
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { sectorIcon } from '@/components/landing/sector-icons';
import { useEffect, useState } from 'react';
import { LogOut, Menu, X, Building2 } from 'lucide-react';
import { useApp, useConfig, useRole } from '@/core/tenant/store';
import { logout } from '@/core/auth/auth';
import { storage } from '@/core/storage';
import { ROLE_LABELS } from '@/core/permissions';
import type { Role } from '@/core/tenant/model';
import { BrandMark } from '@/components/brand';
import { Button } from '@/components/ui/button';
import { NativeSelect } from '@/components/ui/input';
import { Loading } from '@/components/ui/states';
import { getIcon } from '@/lib/icons';
import { cn, hexToHslVar } from '@/lib/utils';
import { Notifications } from './Notifications';
import { InstallButton } from '@/components/pwa/InstallButton';
import { billingOf, billingPhase, trialDaysLeft } from '@/core/billing/status';

/** Stessa chiave letta da RequestImport (non importato qui per non appesantire lo shell). */
const PENDING_REQUEST_KEY = 'gmc.pendingBookingRequest';

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { ready, user, tenant, hydrate, actingRole, setActingRole, error } = useApp();
  const cfg = useConfig();
  const role = useRole();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (!ready) return;
    // Una richiesta di prenotazione (#r=…) aperta senza essere entrati non va persa nel passaggio dal login.
    try {
      if ((!user || !tenant) && /[#&]r=/.test(window.location.hash)) sessionStorage.setItem(PENDING_REQUEST_KEY, window.location.hash);
    } catch {
      /* sessionStorage non disponibile */
    }
    if (!user) router.replace('/login');
    else if (!tenant) router.replace('/onboarding');
    else {
      let pending = false;
      try {
        pending = !!sessionStorage.getItem(PENDING_REQUEST_KEY);
      } catch {
        /* sessionStorage non disponibile */
      }
      if (pending && !window.location.pathname.includes('/app/prenotazioni')) router.replace('/app/prenotazioni');
    }
  }, [ready, user, tenant, router]);

  const current = pathname.split('/').filter(Boolean)[1] ?? 'dashboard';
  useEffect(() => setMobileOpen(false), [current]);

  // Colore brand del tenant applicato a <html>: vale anche per dialog e toast renderizzati in portal.
  const brand = tenant?.profile.brandColor;
  useEffect(() => {
    const root = document.documentElement;
    if (!brand) return;
    root.style.setProperty('--primary', hexToHslVar(brand));
    root.style.setProperty('--ring', hexToHslVar(brand));
    return () => {
      root.style.removeProperty('--primary');
      root.style.removeProperty('--ring');
    };
  }, [brand]);

  if (!ready || !user || !tenant) return <Loading label="Apertura del gestionale…" className="min-h-screen" />;
  if (!cfg)
    return (
      <div className="container py-20 text-center">
        <p className="font-medium">Il settore «{tenant.sectorId}» non è più disponibile.</p>
        <p className="mt-2 text-sm text-muted-foreground">Scegline un altro creando una nuova azienda.</p>
        <Button className="mt-4" onClick={() => router.push('/onboarding')}>
          Nuova azienda
        </Button>
      </div>
    );

  const tenants = user.tenantIds.map((id) => storage.getTenant(id)).filter(Boolean);
  const SectorIcon = getIcon(sectorIcon(cfg.sector.id));
  const ownRole = tenant.members.find((m) => m.userId === user.id)?.role ?? 'admin';

  const nav = (
    <nav className="flex h-full flex-col gap-6 overflow-y-auto px-3 py-4" aria-label="Menu principale">
      {tenants.length > 1 && (
        <Link
          href="/app/aziende"
          aria-current={pathname?.includes('/app/aziende') ? 'page' : undefined}
          className={cn(
            'flex items-center gap-3 rounded-md border border-white/10 px-3 py-2 text-sm transition-colors',
            pathname?.includes('/app/aziende') ? 'bg-white/15 font-medium text-white' : 'text-white/75 hover:bg-white/10 hover:text-white',
          )}
        >
          <Building2 className="h-4 w-4 shrink-0" aria-hidden />
          <span className="flex-1 truncate">Tutte le aziende</span>
          <span className="rounded-full bg-white/10 px-1.5 text-xs">{tenants.length}</span>
        </Link>
      )}
      <ul className="grid gap-0.5">
        {cfg.menu.map((m) => {
          const Icon = getIcon(m.icon);
          const active = current === m.id;
          return (
            <li key={m.id}>
              <Link
                href={`/app/${m.id}`}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
                  active ? 'bg-white/15 font-medium text-white' : 'text-white/75 hover:bg-white/10 hover:text-white',
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden />
                <span className="truncate">{m.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <div>
        <p className="mb-1 px-3 text-xs text-white/45">Sistema</p>
        <ul className="grid gap-0.5">
          {cfg.system.map((m) => {
            const Icon = getIcon(m.icon);
            const active = current === m.id;
            const pending = m.id === 'adattamenti' ? tenant.adaptations.filter((a) => a.status === 'pending').length : 0;
            return (
              <li key={m.id}>
                <Link
                  href={`/app/${m.id}`}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
                    active ? 'bg-white/15 font-medium text-white' : 'text-white/75 hover:bg-white/10 hover:text-white',
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden />
                  <span className="flex-1 truncate">{m.label}</span>
                  {pending > 0 && <span className="rounded-full bg-[hsl(var(--highlight))] px-1.5 text-xs font-semibold text-[hsl(216_28%_15%)]">{pending}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[248px_1fr]">
      {/* Sidebar desktop */}
      <div className="hidden bg-[hsl(216_28%_15%)] lg:block">
        <aside className="sticky top-0 flex h-screen flex-col">
          <CompanyHeader />
          {nav}
        </aside>
      </div>

      {/* Sidebar mobile */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-[hsl(216_28%_15%)]">
            <div className="flex items-center justify-between pr-2">
              <CompanyHeader />
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/10 hover:text-white" onClick={() => setMobileOpen(false)} aria-label="Chiudi menu">
                <X />
              </Button>
            </div>
            {nav}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background/90 px-4 backdrop-blur lg:px-8">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Apri menu">
            <Menu />
          </Button>
          <span className="hidden items-center gap-1.5 text-sm text-muted-foreground sm:inline-flex">
            <SectorIcon className="h-4 w-4" aria-hidden /> {cfg.sector.name}
          </span>
          <div className="ml-auto flex items-center gap-1.5">
            {tenants.length > 1 && (
              <NativeSelect
                aria-label="Cambia azienda"
                className="hidden h-8 w-40 text-xs md:block"
                value={tenant.id}
                onChange={(e) => {
                  storage.saveSession({ userId: user.id, tenantId: e.target.value });
                  setActingRole(null);
                  hydrate();
                  router.push('/app/dashboard');
                }}
              >
                {tenants.map((t) => (
                  <option key={t!.id} value={t!.id}>
                    {t!.profile.name}
                  </option>
                ))}
              </NativeSelect>
            )}
            {ownRole === 'admin' && (
              <NativeSelect
                aria-label="Vedi l'app come"
                title="Prova i permessi dei ruoli"
                className="hidden h-8 w-44 text-xs md:block"
                value={actingRole ?? 'admin'}
                onChange={(e) => setActingRole(e.target.value === 'admin' ? null : (e.target.value as Role))}
              >
                {(Object.keys(ROLE_LABELS) as Role[]).map((r) => (
                  <option key={r} value={r}>
                    Vedi come: {ROLE_LABELS[r]}
                  </option>
                ))}
              </NativeSelect>
            )}
            <InstallButton />
            <Notifications cfg={cfg} />
            <Button
              variant="ghost"
              size="icon"
              aria-label="Esci"
              title="Esci"
              onClick={() => {
                logout();
                useApp.setState({ user: null, tenant: null, actingRole: null });
                router.push('/');
              }}
            >
              <LogOut />
            </Button>
          </div>
        </header>
        <TrialBanner current={current} />
        {role !== ownRole && (
          <div className="border-b bg-amber-50 px-4 py-2 text-center text-xs text-amber-900 lg:px-8">
            Stai vedendo l&apos;app come <strong>{ROLE_LABELS[role]}</strong>. Le azioni non consentite sono nascoste.
          </div>
        )}
        {error && (
          <div className="border-b bg-destructive/10 px-4 py-2 text-sm text-destructive lg:px-8" role="alert">
            {error}
          </div>
        )}
        <main className="flex-1 px-4 py-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}

/** Fascia con i giorni di prova rimasti; diventa un avviso quando la prova è finita. */
function TrialBanner({ current }: { current: string }) {
  const tenant = useApp((s) => s.tenant);
  if (!tenant || current === 'abbonamento') return null;
  const b = billingOf(tenant);
  const phase = billingPhase(b);
  if (phase === 'attivo') return null;
  const left = trialDaysLeft(b);
  const ended = phase === 'prova-finita';
  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-b px-4 py-2 text-center text-xs lg:px-8',
        ended ? 'bg-red-50 text-red-900' : 'bg-sky-50 text-sky-900',
      )}
      role={ended ? 'alert' : undefined}
    >
      <span>
        {ended
          ? 'La prova gratuita è finita. Scegli un piano per continuare.'
          : `Prova gratuita: ${left === 1 ? 'ultimo giorno' : `ancora ${left} giorni`}. Nessuna carta richiesta.`}
      </span>
      <Link href="/app/abbonamento" className="font-medium underline underline-offset-2">
        {ended ? 'Scegli il piano' : 'Vedi i piani'}
      </Link>
    </div>
  );
}

function CompanyHeader() {
  const profile = useApp((s) => s.tenant?.profile);
  return (
    <Link href="/app/dashboard" className="flex items-center gap-3 px-5 py-5 text-white">
      {profile?.logo ? (
        <img src={profile.logo} alt="" className="h-9 w-9 rounded-md bg-white object-contain p-0.5" />
      ) : (
        <span className="flex h-9 w-9 items-center justify-center rounded-md bg-white/10">
          <BrandMark className="h-6 w-6" />
        </span>
      )}
      <span className="min-w-0">
        <span className="block truncate font-display font-semibold leading-tight">{profile?.name}</span>
        <span className="flex items-center gap-1 text-xs text-white/55">
          <Building2 className="h-3 w-3" aria-hidden /> Gestionale
        </span>
      </span>
    </Link>
  );
}
