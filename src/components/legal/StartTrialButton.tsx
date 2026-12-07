'use client';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';

/**
 * Bottone "Prova gratis": se riceve un settore lo preseleziona per l'onboarding
 * (stessa chiave usata dalla home), poi apre /onboarding.
 */
export function StartTrialButton({
  sectorId,
  className = 'lp-btn lp-btn-dark',
  children = 'Prova 7 giorni gratis',
  arrow = true,
}: {
  sectorId?: string;
  className?: string;
  children?: React.ReactNode;
  arrow?: boolean;
}) {
  const router = useRouter();
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        try {
          if (sectorId) sessionStorage.setItem('gmc:preselect', sectorId);
        } catch {
          /* memoria di sessione non disponibile: si parte senza preselezione */
        }
        router.push('/onboarding');
      }}
    >
      {children}
      {arrow && <ArrowRight className="h-4 w-4" aria-hidden />}
    </button>
  );
}
