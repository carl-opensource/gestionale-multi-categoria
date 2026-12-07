'use client';
/**
 * Prenotazioni online (lato titolare): imposta la pagina pubblica, ottieni link e QR,
 * importa in agenda le richieste arrivate su WhatsApp. Nessun server: i dati della
 * pagina viaggiano nel link, le richieste tornano come link all'app.
 */
import { useMemo, useState } from 'react';
import { CalendarPlus, Info, Save } from 'lucide-react';
import { toast } from 'sonner';
import type { ModuleProps } from '@/core/modules/registry';
import type { BookingSettings } from '@/core/tenant/model';
import { useApp, useRole } from '@/core/tenant/store';
import { can } from '@/core/permissions';
import { bookingUrl, normalizePhone, parseRange, publicFromSettings } from '@/core/booking/link';
import { defaultBooking, defaultServices } from '@/core/booking/defaults';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { PageHeader } from '@/components/ui/states';
import { ShareCard } from './ShareCard';
import { RequestImport } from './RequestImport';
import { SettingsForm } from './SettingsForm';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export default function PrenotazioniModule({ cfg }: ModuleProps) {
  const tenant = useApp((s) => s.tenant)!;
  const mutate = useApp((s) => s.mutate);
  const role = useRole();
  const canEdit = can(role, 'manageSettings');
  const canCreate = can(role, 'create');

  const initial = useMemo<BookingSettings>(
    () =>
      tenant.booking ??
      defaultBooking({ entities: cfg.entities, records: tenant.records, sector: cfg.sector, phone: tenant.profile.phone, email: tenant.profile.email }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tenant.booking, cfg.sector.id],
  );
  const [draft, setDraft] = useState<BookingSettings>(initial);
  const [base, setBase] = useState(initial);
  // se le impostazioni salvate cambiano (altra scheda, cambio settore) e non ci sono modifiche in corso, riallinea
  if (base !== initial && JSON.stringify(draft) === JSON.stringify(base)) {
    setBase(initial);
    setDraft(initial);
  }
  const dirty = JSON.stringify(draft) !== JSON.stringify(base);

  const saved = tenant.booking;
  const link = useMemo(() => {
    if (!saved?.enabled || typeof window === 'undefined') return null;
    if (!saved.whatsapp && !saved.email) return null;
    return bookingUrl(window.location.origin, BASE, publicFromSettings(saved, tenant.profile));
  }, [saved, tenant.profile]);

  const save = (next = draft) => {
    const clean: BookingSettings = {
      ...next,
      whatsapp: normalizePhone(next.whatsapp),
      email: next.email?.trim() || undefined,
      intro: next.intro?.trim() || undefined,
      services: next.services
        .map((s) => ({ ...s, name: s.name.trim(), duration: Math.max(5, Math.round(s.duration || 30)) }))
        .filter((s) => s.name),
      hours: next.hours.map((h) => ({ ...h, slots: h.slots.filter((r) => parseRange(r)) })).map((h) => ({ ...h, open: h.open && h.slots.length > 0 })),
      reminderText: next.reminderText?.trim() || undefined,
    };
    if (clean.enabled) {
      if (!clean.whatsapp && !clean.email) return toast.error('Scrivi il numero WhatsApp (o un’email) dove ricevere le richieste');
      if (!clean.services.length) return toast.error('Aggiungi almeno un servizio');
      if (!clean.hours.some((h) => h.open)) return toast.error('Indica almeno un giorno con un orario di apertura');
    }
    mutate((d) => {
      d.booking = clean;
    });
    setDraft(clean);
    setBase(clean);
    toast.success(clean.enabled ? 'Pagina di prenotazione aggiornata' : 'Impostazioni salvate');
  };

  return (
    <div>
      <PageHeader
        icon={<CalendarPlus />}
        title="Prenotazioni online"
        description="Una pagina dove i tuoi clienti scelgono servizio, giorno e orario. La richiesta ti arriva su WhatsApp e la metti in agenda con un tocco."
      />

      <div className="grid gap-6">
        <Card>
          <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
            <label className="flex items-center gap-3">
              <Switch
                checked={draft.enabled}
                disabled={!canEdit}
                onCheckedChange={(enabled) => {
                  const next = { ...draft, enabled };
                  setDraft(next);
                  save(next);
                }}
                aria-label="Prenotazioni online attive"
              />
              <span>
                <span className="block font-medium">{draft.enabled ? 'Prenotazioni online attive' : 'Prenotazioni online spente'}</span>
                <span className="block text-sm text-muted-foreground">
                  {draft.enabled ? 'Il link funziona: chi lo apre può mandarti una richiesta.' : 'Accendile per ottenere il link e il codice QR da stampare.'}
                </span>
              </span>
            </label>
          </CardContent>
        </Card>

        {link && <ShareCard link={link} business={tenant.profile.name} color={tenant.profile.brandColor} />}
        {saved?.enabled && !link && (
          <p className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            <Info className="h-4 w-4" /> Manca il numero WhatsApp o l’email dove ricevere le richieste.
          </p>
        )}

        <RequestImport business={tenant.profile.name} canCreate={canCreate} />

        <div className="flex items-start gap-2 rounded-lg bg-muted/50 p-3 text-sm text-muted-foreground">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            Come funziona: il cliente sceglie e ti scrive su WhatsApp. Gli orari proposti seguono le tue aperture ma non sanno chi hai già in agenda, quindi sei sempre tu a confermare
            rispondendo al cliente.
          </p>
        </div>

        {!canEdit && <p className="text-sm text-muted-foreground">Solo l’amministratore può modificare queste impostazioni.</p>}
        <SettingsForm
          value={draft}
          onChange={setDraft}
          disabled={!canEdit}
          business={tenant.profile.name}
          onResetServices={() => setDraft({ ...draft, services: defaultServices({ entities: cfg.entities, records: tenant.records, sector: cfg.sector }).map((s) => ({ ...s })) })}
        />
      </div>

      {canEdit && dirty && (
        <div className="sticky bottom-0 z-20 -mx-1 mt-4 rounded-t-lg border bg-card/95 shadow-lg backdrop-blur">
          <div className="flex items-center justify-end gap-3 px-4 py-3">
            <span className="mr-auto text-sm text-muted-foreground">Hai modifiche non salvate</span>
            <Button variant="ghost" onClick={() => setDraft(base)}>
              Annulla
            </Button>
            <Button onClick={() => save()}>
              <Save /> Salva
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
