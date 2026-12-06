'use client';
/**
 * Onboarding multi-step:
 *  1 Account → 2 Settore → 3 Anteprima configurazione → 4 Azienda e branding → 5 Creazione tenant + seed → redirect dashboard
 */
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Loader2 } from 'lucide-react';
import { getSector } from '@/config/sectors';
import { register, attachTenant, currentUser, AuthError } from '@/core/auth/auth';
import { createTenant } from '@/core/tenant/create';
import { storage, type UserAccount } from '@/core/storage';
import { SectorPreview } from '@/components/sector-preview';
import { BrandLink } from '@/components/brand';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { cn, uid } from '@/lib/utils';
import { SectorPicker } from './SectorPicker';
import { EMPTY_DRAFT, ONBOARDING_STEPS, type OnboardingDraft } from './steps';

const BRAND_PRESETS = ['#0F6B5C', '#1D4ED8', '#7C3AED', '#BE185D', '#C2410C', '#15803D', '#0E7490', '#1B2330'];

export function OnboardingWizard() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<OnboardingDraft>(EMPTY_DRAFT);
  const [user, setUser] = useState<UserAccount | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);

  const set = <K extends keyof OnboardingDraft>(k: K, v: OnboardingDraft[K]) => setDraft((d) => ({ ...d, [k]: v }));
  const sector = getSector(draft.sectorId);

  useEffect(() => {
    const u = currentUser();
    setUser(u);
    const pre = sessionStorage.getItem('gmc:preselect');
    if (pre && getSector(pre)) {
      setDraft((d) => ({ ...d, sectorId: pre, brandColor: getSector(pre)!.accent }));
      sessionStorage.removeItem('gmc:preselect');
    }
    if (u) setStep(1);
  }, []);

  async function submitAccount(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!draft.companyName.trim()) return setError('Inserisci il nome della tua azienda.');
    setBusy(true);
    try {
      setUser(await register(draft.email, draft.password, draft.name));
      setStep(1);
    } catch (err) {
      setError(err instanceof AuthError ? err.message : 'Registrazione non riuscita. Riprova.');
    } finally {
      setBusy(false);
    }
  }

  async function demoAccount() {
    setBusy(true);
    setError(null);
    try {
      const u = await register(`demo-${uid()}@demo.local`, uid('pw'), 'Utente demo');
      setUser(u);
      if (!draft.companyName) set('companyName', 'Azienda Demo');
      setStep(1);
    } finally {
      setBusy(false);
    }
  }

  function onLogo(file: File | undefined) {
    if (!file) return;
    if (file.size > 300_000) return setError('Il logo deve pesare meno di 300 KB.');
    if (!file.type.startsWith('image/')) return setError('Carica un file immagine (PNG, JPG o SVG).');
    setError(null);
    const reader = new FileReader();
    reader.onload = () => set('logo', String(reader.result));
    reader.readAsDataURL(file);
  }

  async function generate() {
    if (!user || !sector) return;
    setStep(4);
    setError(null);
    try {
      // Sequenza visibile: ogni passo è reale, le pause servono solo a renderlo leggibile.
      const tick = (n: number) => new Promise<void>((r) => setTimeout(() => (setProgress(n), r()), 450));
      await tick(1);
      const tenant = createTenant({
        owner: user,
        sectorId: sector.id,
        withDemo: draft.withDemo,
        profile: {
          name: draft.companyName.trim() || 'La mia azienda',
          brandColor: draft.brandColor,
          logo: draft.logo,
          vat: draft.vat,
          fiscalCode: draft.fiscalCode,
          address: draft.address,
          city: draft.city,
          email: draft.companyEmail || user.email,
          phone: draft.phone,
        },
      });
      await tick(2);
      storage.saveTenant(tenant);
      await tick(3);
      attachTenant(user.id, tenant.id);
      await tick(4);
      router.push('/app/dashboard');
    } catch (err) {
      setError((err as Error).message || 'Creazione non riuscita.');
      setStep(3);
    }
  }

  const canNext = step === 1 ? !!draft.sectorId : true;

  return (
    <div className="min-h-screen">
      <header className="container flex h-16 items-center justify-between">
        <BrandLink />
        {user && <span className="text-sm text-muted-foreground">{user.email.endsWith('@demo.local') ? 'Account demo' : user.email}</span>}
      </header>

      <main className="container max-w-5xl pb-16">
        <ol className="mb-8 mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm" aria-label="Passaggi">
          {ONBOARDING_STEPS.map((s, i) => (
            <li key={s.id} className={cn('flex items-center gap-2', i === step ? 'font-medium text-foreground' : 'text-muted-foreground')} aria-current={i === step ? 'step' : undefined}>
              <span
                className={cn(
                  'flex h-6 w-6 items-center justify-center rounded-full border text-xs',
                  i < step && 'border-primary bg-primary text-primary-foreground',
                  i === step && 'border-foreground',
                )}
              >
                {i < step ? <Check className="h-3.5 w-3.5" /> : i + 1}
              </span>
              {s.title}
            </li>
          ))}
        </ol>

        {error && (
          <p className="mb-4 rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive" role="alert">
            {error}
          </p>
        )}

        {step === 0 && (
          <section className="grid gap-10 md:grid-cols-2">
            <div>
              <h1 className="font-display text-3xl font-semibold tracking-tight">Crea la tua azienda</h1>
              <p className="mt-2 text-muted-foreground">Ti servono un minuto e tre dati. Poi scegli il settore e il gestionale si configura.</p>
              <form onSubmit={submitAccount} className="mt-6 grid gap-4">
                <div className="grid gap-1.5">
                  <Label htmlFor="name">Il tuo nome</Label>
                  <Input id="name" autoComplete="name" value={draft.name} onChange={(e) => set('name', e.target.value)} />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="company">Nome dell&apos;azienda *</Label>
                  <Input id="company" required value={draft.companyName} onChange={(e) => set('companyName', e.target.value)} />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="email">Email *</Label>
                  <Input id="email" type="email" autoComplete="email" required value={draft.email} onChange={(e) => set('email', e.target.value)} />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="pw">Password * (almeno 6 caratteri)</Label>
                  <Input id="pw" type="password" autoComplete="new-password" required minLength={6} value={draft.password} onChange={(e) => set('password', e.target.value)} />
                </div>
                <Button type="submit" disabled={busy}>
                  {busy ? 'Creazione account…' : 'Continua'}
                </Button>
              </form>
            </div>
            <div className="flex flex-col justify-center rounded-lg border bg-card p-6">
              <h2 className="font-display text-xl font-semibold">Vuoi solo dare un&apos;occhiata?</h2>
              <p className="mt-2 text-sm text-muted-foreground">Entra con un account demo senza email né password. Tutto resta in questo browser.</p>
              <Button variant="outline" className="mt-4 self-start" onClick={demoAccount} disabled={busy}>
                Prova senza registrarti
              </Button>
            </div>
          </section>
        )}

        {step === 1 && (
          <section>
            <h1 className="font-display text-3xl font-semibold tracking-tight">Che lavoro fai?</h1>
            <p className="mb-6 mt-2 text-muted-foreground">Scegli il settore più vicino al tuo. Potrai cambiarlo in seguito dalle impostazioni.</p>
            <SectorPicker value={draft.sectorId} onChange={(id) => setDraft((d) => ({ ...d, sectorId: id, brandColor: getSector(id)?.accent ?? d.brandColor }))} />
          </section>
        )}

        {step === 2 && sector && (
          <section>
            <h1 className="font-display text-3xl font-semibold tracking-tight">
              {sector.emoji} Ecco il tuo gestionale da {sector.name}
            </h1>
            <p className="mb-6 mt-2 text-muted-foreground">
              Questa è la configurazione che verrà creata. Moduli, campi e automazioni si possono cambiare in ogni momento.
            </p>
            <div className="rounded-lg border bg-card p-5">
              <SectorPreview sector={sector} />
            </div>
          </section>
        )}

        {step === 3 && sector && (
          <section className="grid gap-8 md:grid-cols-[1fr_280px]">
            <div>
              <h1 className="font-display text-3xl font-semibold tracking-tight">Personalizza</h1>
              <p className="mb-6 mt-2 text-muted-foreground">Logo, colore e dati fiscali compaiono su documenti e intestazioni. Sono tutti facoltativi.</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-1.5 sm:col-span-2">
                  <Label htmlFor="cn">Nome dell&apos;azienda</Label>
                  <Input id="cn" value={draft.companyName} onChange={(e) => set('companyName', e.target.value)} />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="vat">Partita IVA</Label>
                  <Input id="vat" value={draft.vat} onChange={(e) => set('vat', e.target.value)} />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="cf">Codice fiscale</Label>
                  <Input id="cf" value={draft.fiscalCode} onChange={(e) => set('fiscalCode', e.target.value)} />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="addr">Indirizzo</Label>
                  <Input id="addr" value={draft.address} onChange={(e) => set('address', e.target.value)} />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="city">Città</Label>
                  <Input id="city" value={draft.city} onChange={(e) => set('city', e.target.value)} />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="cemail">Email aziendale</Label>
                  <Input id="cemail" type="email" value={draft.companyEmail} onChange={(e) => set('companyEmail', e.target.value)} />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="phone">Telefono</Label>
                  <Input id="phone" type="tel" value={draft.phone} onChange={(e) => set('phone', e.target.value)} />
                </div>
                <label className="flex items-start gap-3 rounded-md border bg-card p-3 text-sm sm:col-span-2">
                  <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[hsl(var(--primary))]" checked={draft.withDemo} onChange={(e) => set('withDemo', e.target.checked)} />
                  <span>
                    <span className="font-medium">Carica dati di esempio del settore</span>
                    <span className="block text-muted-foreground">Clienti, documenti e record realistici per provare subito. Potrai cancellarli.</span>
                  </span>
                </label>
              </div>
            </div>
            <aside className="grid content-start gap-5">
              <div className="grid gap-2">
                <Label>Logo</Label>
                <div className="flex items-center gap-3">
                  <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-md border bg-card">
                    {draft.logo ? <img src={draft.logo} alt="Anteprima logo" className="h-full w-full object-contain" /> : <span className="text-2xl">{sector.emoji}</span>}
                  </div>
                  <Input type="file" accept="image/*" aria-label="Carica logo" onChange={(e) => onLogo(e.target.files?.[0])} className="text-xs" />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="color">Colore del brand</Label>
                <div className="flex flex-wrap gap-2">
                  {[sector.accent, ...BRAND_PRESETS.filter((c) => c.toLowerCase() !== sector.accent.toLowerCase())].map((c) => (
                    <button
                      key={c}
                      type="button"
                      aria-label={`Colore ${c}`}
                      aria-pressed={draft.brandColor === c}
                      onClick={() => set('brandColor', c)}
                      className={cn('h-8 w-8 rounded-full border-2', draft.brandColor === c ? 'border-foreground' : 'border-transparent')}
                      style={{ background: c }}
                    />
                  ))}
                  <input id="color" type="color" value={draft.brandColor} onChange={(e) => set('brandColor', e.target.value)} className="h-8 w-8 cursor-pointer rounded-full border bg-transparent" />
                </div>
              </div>
              <div className="rounded-md border p-3 text-sm" style={{ borderColor: draft.brandColor }}>
                <p className="font-medium" style={{ color: draft.brandColor }}>
                  {draft.companyName || 'La tua azienda'}
                </p>
                <p className="text-muted-foreground">{[draft.address, draft.city].filter(Boolean).join(', ') || 'Intestazione dei documenti'}</p>
              </div>
            </aside>
          </section>
        )}

        {step === 4 && (
          <section className="mx-auto max-w-md py-10">
            <h1 className="font-display text-3xl font-semibold tracking-tight">Sto preparando il tuo gestionale</h1>
            <ul className="mt-6 grid gap-3">
              {['Creo lo spazio dell’azienda', 'Applico la configurazione di settore', draft.withDemo ? 'Carico i dati di esempio' : 'Preparo gli archivi vuoti', 'Attivo le automazioni'].map((label, i) => (
                <li key={label} className={cn('flex items-center gap-3 transition-opacity', progress >= i ? 'opacity-100' : 'opacity-40')}>
                  {progress > i ? <Check className="h-5 w-5 text-primary" /> : <Loader2 className={cn('h-5 w-5', progress === i && 'animate-spin')} />}
                  {label}
                </li>
              ))}
            </ul>
          </section>
        )}

        {step >= 1 && step <= 3 && (
          <div className="mt-8 flex justify-between border-t pt-6">
            <Button variant="outline" onClick={() => setStep((s) => Math.max(user ? 1 : 0, s - 1))} disabled={step === 1 && !!user}>
              Indietro
            </Button>
            {step < 3 ? (
              <Button onClick={() => setStep((s) => s + 1)} disabled={!canNext}>
                {step === 1 ? (sector ? `Continua con ${sector.name}` : 'Scegli un settore') : 'Va bene così'}
              </Button>
            ) : (
              <Button onClick={generate}>Crea il gestionale</Button>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
