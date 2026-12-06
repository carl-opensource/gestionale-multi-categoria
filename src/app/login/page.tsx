'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { login, AuthError } from '@/core/auth/auth';
import { DEMO_ADMIN, isDemoAdminEmail, loginDemoAdmin } from '@/core/demo/admin';
import { LayoutGrid } from 'lucide-react';
import { SECTORS } from '@/config/sectors';
import { BrandLink } from '@/components/brand';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (isDemoAdminEmail(email) && password === DEMO_ADMIN.password) {
        await loginDemoAdmin();
        router.push('/app/aziende');
        return;
      }
      const user = await login(email, password);
      router.push(user.tenantIds.length ? '/app/dashboard' : '/onboarding');
    } catch (err) {
      setError(err instanceof AuthError ? err.message : 'Accesso non riuscito. Riprova.');
      setLoading(false);
    }
  }

  async function demo() {
    setLoading(true);
    setError(null);
    try {
      await loginDemoAdmin();
      router.push('/app/aziende');
    } catch {
      setError('Non è stato possibile preparare la demo. Libera spazio nel browser e riprova.');
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="container flex h-16 items-center">
        <BrandLink />
      </header>
      <main className="container flex flex-1 flex-col items-center gap-6 pb-12 pt-12 md:flex-row md:items-start md:justify-center md:gap-0">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle className="font-display text-2xl">Accedi</CardTitle>
            <CardDescription>Gli account della demo sono salvati in questo browser.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="grid gap-4">
              <div className="grid gap-1.5">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
              <Button type="submit" disabled={loading}>
                {loading ? 'Accesso in corso…' : 'Accedi'}
              </Button>
              <p className="text-center text-sm text-muted-foreground">
                Non hai un account?{' '}
                <Link href="/onboarding" className="font-medium text-primary underline-offset-4 hover:underline">
                  Crea la tua azienda
                </Link>
              </p>
            </form>
          </CardContent>
        </Card>
        <Card className="w-full max-w-sm border-primary/30 bg-primary/[0.04] md:ml-6 md:mt-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-display text-xl">
              <LayoutGrid className="h-5 w-5 text-primary" aria-hidden /> Prova tutti i settori
            </CardTitle>
            <CardDescription>
              Entra come amministratore: trovi {SECTORS.length} aziende di esempio già pronte, una per ogni settore, con dati demo.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 rounded-md border bg-card px-3 py-2 text-sm">
              <dt className="text-muted-foreground">Email</dt>
              <dd className="font-medium">{DEMO_ADMIN.email}</dd>
              <dt className="text-muted-foreground">Password</dt>
              <dd className="font-medium">{DEMO_ADMIN.password}</dd>
            </dl>
            <Button type="button" onClick={demo} disabled={loading}>
              Entra come amministratore demo
            </Button>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
