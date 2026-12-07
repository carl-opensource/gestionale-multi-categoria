import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, Instrument_Sans } from 'next/font/google';
import { Toaster } from 'sonner';
import { RegisterSW } from '@/components/pwa/RegisterSW';
import './globals.css';

const display = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-display', display: 'swap' });
const sans = Instrument_Sans({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export const metadata: Metadata = {
  title: 'Gestionale Multi-Categoria — il gestionale che si configura sul tuo mestiere',
  description:
    'Scegli il tuo settore tra oltre 40 e il gestionale si configura da solo: moduli, campi, dashboard, documenti e automazioni. Poi si adatta a come lavori davvero.',
  // App installabile: il manifest è un file statico in public/ (URL relativi, funziona con qualsiasi basePath).
  // Non si usa app/manifest.ts perché in Next 14 il <link rel="manifest"> generato ignora il basePath.
  manifest: `${BASE_PATH}/manifest.webmanifest`,
  applicationName: 'Gestionale',
  appleWebApp: { capable: true, title: 'Gestionale', statusBarStyle: 'default' },
  icons: { apple: [{ url: `${BASE_PATH}/icons/apple-touch-icon.png`, sizes: '180x180' }] },
};

export const viewport: Viewport = { themeColor: '#1C2431' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" className={`${display.variable} ${sans.variable}`}>
      <body className="min-h-screen font-sans">
        {children}
        <RegisterSW />
        <Toaster position="bottom-right" richColors closeButton />
      </body>
    </html>
  );
}
