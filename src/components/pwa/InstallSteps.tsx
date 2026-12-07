import { MoreVertical, PlusSquare, Share } from 'lucide-react';
import type { InstallPlatform } from './useInstall';

const STEPS: Record<InstallPlatform, { title: string; steps: React.ReactNode[] }> = {
  ios: {
    title: 'iPhone e iPad',
    steps: [
      <>Apri questa pagina con <strong>Safari</strong>.</>,
      <>
        Tocca <Share className="inline h-4 w-4 align-text-bottom" aria-label="Condividi" /> <strong>Condividi</strong> (in basso
        su iPhone, in alto su iPad).
      </>,
      <>
        Scorri e scegli <PlusSquare className="inline h-4 w-4 align-text-bottom" aria-hidden />{' '}
        <strong>Aggiungi alla schermata Home</strong>, poi <strong>Aggiungi</strong>.
      </>,
      <>Trovi l&apos;icona del gestionale tra le tue app.</>,
    ],
  },
  android: {
    title: 'Telefono o tablet Android',
    steps: [
      <>Apri questa pagina con <strong>Chrome</strong>.</>,
      <>
        Tocca il menu <MoreVertical className="inline h-4 w-4 align-text-bottom" aria-label="menu" /> in alto a destra.
      </>,
      <>
        Scegli <strong>Installa app</strong> (o <strong>Aggiungi a schermata Home</strong>) e conferma.
      </>,
      <>L&apos;icona compare tra le app, come le altre.</>,
    ],
  },
  desktop: {
    title: 'Computer',
    steps: [
      <>Apri questa pagina con <strong>Chrome</strong> o <strong>Edge</strong>.</>,
      <>
        Clicca l&apos;icona di installazione a destra della barra degli indirizzi, oppure apri il menu{' '}
        <MoreVertical className="inline h-4 w-4 align-text-bottom" aria-label="menu" /> e scegli <strong>Installa</strong>.
      </>,
      <>Il gestionale si apre nella sua finestra e lo trovi tra i programmi.</>,
    ],
  },
};

/** Passaggi per aggiungere il gestionale come app, per tipo di dispositivo. */
export function InstallSteps({ platform, showTitle = false }: { platform: InstallPlatform; showTitle?: boolean }) {
  const s = STEPS[platform];
  return (
    <div>
      {showTitle && <p className="mb-2 text-sm font-semibold">{s.title}</p>}
      <ol className="space-y-2 text-sm">
        {s.steps.map((step, i) => (
          <li key={i} className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
              {i + 1}
            </span>
            <span className="pt-0.5 leading-relaxed">{step}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
