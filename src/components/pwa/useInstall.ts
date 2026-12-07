'use client';
import { useCallback, useEffect, useState } from 'react';

export type InstallPlatform = 'ios' | 'android' | 'desktop';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

/*
 * L'evento beforeinstallprompt può arrivare prima che il componente sia montato:
 * lo catturiamo a livello di modulo e lo condividiamo tra tutti gli hook.
 */
let deferred: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e as BeforeInstallPromptEvent;
    notify();
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    notify();
  });
}

export function detectPlatform(): InstallPlatform {
  if (typeof navigator === 'undefined') return 'desktop';
  const ua = navigator.userAgent || '';
  // iPadOS 13+ si presenta come Mac: lo riconosciamo dal touch
  const iPadOS = /Macintosh/.test(ua) && typeof navigator.maxTouchPoints === 'number' && navigator.maxTouchPoints > 1;
  if (/iPhone|iPad|iPod/i.test(ua) || iPadOS) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  return 'desktop';
}

function isStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.matchMedia?.('(display-mode: window-controls-overlay)').matches ||
    nav.standalone === true ||
    document.referrer.startsWith('android-app://') // avvio dall'app Play Store (TWA)
  );
}

/** Stato dell'installazione come app su questo dispositivo. */
export function useInstall() {
  const [, force] = useState(0);
  const [installed, setInstalled] = useState(false);
  const [platform, setPlatform] = useState<InstallPlatform>('desktop');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setPlatform(detectPlatform());
    setInstalled(isStandalone());
    setReady(true);
    const rerender = () => force((n) => n + 1);
    const onInstalled = () => setInstalled(true);
    listeners.add(rerender);
    window.addEventListener('appinstalled', onInstalled);
    const mq = window.matchMedia?.('(display-mode: standalone)');
    const onMq = () => setInstalled(isStandalone());
    mq?.addEventListener?.('change', onMq);
    return () => {
      listeners.delete(rerender);
      window.removeEventListener('appinstalled', onInstalled);
      mq?.removeEventListener?.('change', onMq);
    };
  }, []);

  const install = useCallback(async (): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
    const ev = deferred;
    if (!ev) return 'unavailable';
    await ev.prompt();
    const { outcome } = await ev.userChoice;
    deferred = null;
    notify();
    if (outcome === 'accepted') setInstalled(true);
    return outcome;
  }, []);

  return {
    /** false finché non siamo nel browser (evita differenze col pre-render) */
    ready,
    /** il browser offre l'installazione diretta con un clic */
    canInstall: ready && !installed && deferred !== null,
    install,
    installed,
    platform,
  };
}
