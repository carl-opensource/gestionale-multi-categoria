import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, Instrument_Sans } from 'next/font/google';
import { Toaster } from 'sonner';
import './globals.css';

const display = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-display', display: 'swap' });
const sans = Instrument_Sans({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });

export const metadata: Metadata = {
  title: 'Gestionale Multi-Categoria — il gestionale che si configura sul tuo mestiere',
  description:
    'Scegli il tuo settore tra oltre 40 e il gestionale si configura da solo: moduli, campi, dashboard, documenti e automazioni. Poi si adatta a come lavori davvero.',
};

export const viewport: Viewport = { themeColor: '#0F6B5C' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" className={`${display.variable} ${sans.variable}`}>
      <body className="min-h-screen font-sans">
        {children}
        <Toaster position="bottom-right" richColors closeButton />
      </body>
    </html>
  );
}
