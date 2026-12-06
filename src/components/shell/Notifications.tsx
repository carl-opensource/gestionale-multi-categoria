'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Bell, TriangleAlert, Info, CircleCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';
import type { ResolvedConfig } from '@/core/config/resolve';
import { computeAlerts } from '@/core/automations/engine';
import { useApp } from '@/core/tenant/store';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const LEVEL_ICON = { warning: TriangleAlert, info: Info, success: CircleCheck };

/** Campanella: avvisi calcolati dalle automazioni + notifiche registrate. */
export function Notifications({ cfg }: { cfg: ResolvedConfig }) {
  const router = useRouter();
  const tenant = useApp((s) => s.tenant);
  const markRead = useApp((s) => s.markNotificationsRead);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const alerts = useMemo(() => (tenant ? computeAlerts(cfg.automations, tenant.records, cfg.entities) : []), [tenant, cfg]);
  const notifications = tenant?.notifications.slice(0, 15) ?? [];
  const unread = notifications.filter((n) => !n.read).length + alerts.length;

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <Button variant="ghost" size="icon" aria-label={`Notifiche (${unread})`} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <Bell />
        {unread > 0 && (
          <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-white">
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </Button>
      {open && (
        <div className="absolute right-0 z-40 mt-2 w-[min(92vw,380px)] rounded-lg border bg-card shadow-xl">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <p className="font-medium">Notifiche</p>
            {notifications.some((n) => !n.read) && (
              <button className="text-xs text-primary hover:underline" onClick={markRead}>
                Segna come lette
              </button>
            )}
          </div>
          <div className="max-h-[60vh] overflow-y-auto">
            {alerts.length > 0 && (
              <div className="border-b">
                <p className="px-4 pt-3 text-xs text-muted-foreground">Da controllare ({alerts.length})</p>
                <ul>
                  {alerts.slice(0, 12).map((a) => (
                    <li key={a.id}>
                      <button
                        className="flex w-full items-start gap-2 px-4 py-2 text-left text-sm hover:bg-muted"
                        onClick={() => {
                          setOpen(false);
                          router.push(`/app/${a.entity}`);
                        }}
                      >
                        <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden />
                        {a.message}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {notifications.length === 0 && alerts.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-muted-foreground">Nessuna notifica. Le automazioni attive ti avviseranno qui.</p>
            ) : (
              <ul>
                {notifications.map((n) => {
                  const Icon = LEVEL_ICON[n.level];
                  return (
                    <li key={n.id} className={cn('flex items-start gap-2 px-4 py-2 text-sm', !n.read && 'bg-primary/5')}>
                      <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', n.level === 'warning' ? 'text-amber-600' : n.level === 'success' ? 'text-primary' : 'text-sky-600')} aria-hidden />
                      <span className="flex-1">
                        {n.message}
                        <span className="block text-xs text-muted-foreground">{new Date(n.t).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' })}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
