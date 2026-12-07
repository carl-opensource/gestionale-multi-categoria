import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Prenota un appuntamento',
  description: 'Scegli servizio, giorno e orario e invia la tua richiesta.',
  robots: { index: false, follow: false },
};

export default function PrenotaLayout({ children }: { children: React.ReactNode }) {
  return children;
}
