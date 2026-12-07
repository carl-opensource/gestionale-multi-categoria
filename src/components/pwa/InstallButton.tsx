'use client';
import { useState } from 'react';
import { Download } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { InstallSteps } from './InstallSteps';
import { useInstall } from './useInstall';

/** Pulsante compatto per la barra in alto: installa il gestionale come app su questo dispositivo. */
export function InstallButton({ className }: { className?: string }) {
  const { ready, installed, canInstall, install, platform } = useInstall();
  const [open, setOpen] = useState(false);

  if (!ready || installed) return null;

  async function onClick() {
    if (canInstall) {
      const outcome = await install();
      if (outcome === 'accepted') toast.success('App installata: la trovi tra le tue app.');
      if (outcome !== 'unavailable') return;
    }
    setOpen(true);
  }

  return (
    <>
      <Button variant="outline" size="sm" onClick={onClick} className={cn('gap-1.5', className)}>
        <Download />
        <span className="hidden sm:inline">Installa l&apos;app</span>
        <span className="sm:hidden">Installa</span>
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Installa l&apos;app</DialogTitle>
            <DialogDescription>
              Metti il gestionale tra le tue app: si apre con un tocco, a schermo intero.
            </DialogDescription>
          </DialogHeader>
          <InstallSteps platform={platform} />
        </DialogContent>
      </Dialog>
    </>
  );
}
