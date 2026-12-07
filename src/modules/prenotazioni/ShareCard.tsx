'use client';
/** Link pubblico di prenotazione: copia, apri, condividi, codice QR da stampare. */
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Copy, Download, ExternalLink, Link2, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

export function ShareCard({ link, business, color }: { link: string; business: string; color: string }) {
  const [qr, setQr] = useState<string | null>(null);
  const [qrError, setQrError] = useState(false);

  useEffect(() => {
    let alive = true;
    setQrError(false);
    QRCode.toDataURL(link, { width: 720, margin: 1, errorCorrectionLevel: link.length > 1200 ? 'L' : 'M', color: { dark: '#111111', light: '#ffffff' } })
      .then((url) => alive && setQr(url))
      .catch(() => alive && (setQr(null), setQrError(true)));
    return () => {
      alive = false;
    };
  }, [link]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      toast.success('Link copiato');
    } catch {
      toast.error('Non è stato possibile copiare: seleziona il link e copialo a mano');
    }
  };

  const shareText = `Ora puoi prenotare da ${business} anche online, in pochi secondi: ${link}`;

  /** Cartello da stampare: nome, QR grande e istruzioni. */
  const downloadPoster = async () => {
    if (!qr) return;
    const img = new Image();
    img.src = qr;
    await img.decode();
    const W = 1240;
    const H = 1754; // proporzioni A4
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const g = c.getContext('2d')!;
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, W, H);
    g.fillStyle = color || '#0f6b5c';
    g.fillRect(0, 0, W, 28);
    g.textAlign = 'center';
    g.fillStyle = '#111111';
    g.font = '600 46px system-ui, sans-serif';
    g.fillText(business.slice(0, 40), W / 2, 210);
    g.font = '700 92px system-ui, sans-serif';
    g.fillText('Prenota qui', W / 2, 340);
    const size = 820;
    g.drawImage(img, (W - size) / 2, 430, size, size);
    g.font = '400 44px system-ui, sans-serif';
    g.fillStyle = '#444444';
    g.fillText('Inquadra il codice con la fotocamera', W / 2, 1360);
    g.fillText('del telefono e scegli giorno e orario.', W / 2, 1420);
    g.font = '400 34px system-ui, sans-serif';
    g.fillStyle = '#777777';
    g.fillText('Ti rispondiamo per confermare.', W / 2, 1520);
    const a = document.createElement('a');
    a.href = c.toDataURL('image/png');
    a.download = 'prenota-qui.png';
    a.click();
  };

  const downloadQr = () => {
    if (!qr) return;
    const a = document.createElement('a');
    a.href = qr;
    a.download = 'codice-qr-prenotazioni.png';
    a.click();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Link2 className="h-4 w-4 text-primary" /> Il tuo link di prenotazione
        </CardTitle>
        <CardDescription>Mettilo su Instagram, Google, nel sito o mandalo ai clienti. Chi lo apre sceglie servizio, giorno e orario e ti scrive su WhatsApp.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-5 md:grid-cols-[1fr_auto]">
        <div className="grid content-start gap-3">
          <div className="flex gap-2">
            <Input readOnly value={link} onFocus={(e) => e.currentTarget.select()} aria-label="Link di prenotazione" className="font-mono text-xs" />
            <Button onClick={copy} className="shrink-0">
              <Copy /> Copia
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" asChild>
              <a href={link} target="_blank" rel="noopener noreferrer">
                <ExternalLink /> Apri la pagina
              </a>
            </Button>
            <Button variant="outline" asChild>
              <a href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} target="_blank" rel="noopener noreferrer">
                <MessageCircle /> Condividi su WhatsApp
              </a>
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Quando cambi servizi o orari e salvi, il link cambia: ricordati di aggiornarlo dove l’hai pubblicato e di ristampare il codice QR.
          </p>
        </div>
        <div className="flex flex-col items-center gap-2">
          <div className="flex h-44 w-44 items-center justify-center rounded-lg border bg-white p-2">
            {qr ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qr} alt="Codice QR della pagina di prenotazione" className="h-full w-full" />
            ) : (
              <span className="px-2 text-center text-xs text-muted-foreground">{qrError ? 'Link troppo lungo per un codice QR: accorcia il testo di presentazione o togli qualche servizio.' : 'Preparazione…'}</span>
            )}
          </div>
          <div className="flex gap-1">
            <Button size="sm" variant="outline" onClick={downloadPoster} disabled={!qr}>
              <Download /> Cartello da stampare
            </Button>
            <Button size="sm" variant="ghost" onClick={downloadQr} disabled={!qr} aria-label="Scarica solo il codice QR">
              QR
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
