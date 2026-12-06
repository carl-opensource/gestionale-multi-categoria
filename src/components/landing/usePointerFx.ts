'use client';
import { useEffect, type RefObject } from 'react';

const finePointer = () =>
  window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Luce che segue il puntatore sulle card (.lp-sheen, .lp-sheen-dark, .lp-tile):
 * aggiorna --mx/--my sulla card sotto il cursore, il CSS disegna il riflesso.
 */
export function useSpotlight(scope: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = scope.current;
    if (!root || !finePointer()) return;
    const onMove = (e: PointerEvent) => {
      const card = (e.target as Element | null)?.closest<HTMLElement>('.lp-sheen, .lp-sheen-dark, .lp-tile');
      if (!card || !root.contains(card)) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    };
    root.addEventListener('pointermove', onMove, { passive: true });
    return () => root.removeEventListener('pointermove', onMove);
  }, [scope]);
}

/** Leggera inclinazione 3D del mockup verso il puntatore (solo mouse, niente su touch o motion ridotto). */
export function useTilt(target: RefObject<HTMLElement | null>, max = 5) {
  useEffect(() => {
    const el = target.current;
    const zone = el?.parentElement;
    if (!el || !zone || !finePointer()) return;
    let raf = 0;
    let rx = 0;
    let ry = 0;
    let tx = 0;
    let ty = 0;
    const loop = () => {
      rx += (tx - rx) * 0.08;
      ry += (ty - ry) * 0.08;
      el.style.transform = `perspective(1600px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      el.style.setProperty('--gx', `${50 + ry * 6}%`);
      el.style.setProperty('--gy', `${50 - rx * 6}%`);
      raf = Math.abs(tx - rx) + Math.abs(ty - ry) > 0.01 ? requestAnimationFrame(loop) : 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const onMove = (e: PointerEvent) => {
      const r = zone.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      ty = px * max * 2;
      tx = -py * max * 1.4;
      kick();
    };
    const onLeave = () => {
      tx = 0;
      ty = 0;
      kick();
    };
    zone.addEventListener('pointermove', onMove, { passive: true });
    zone.addEventListener('pointerleave', onLeave);
    return () => {
      zone.removeEventListener('pointermove', onMove);
      zone.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(raf);
      el.style.transform = '';
    };
  }, [target, max]);
}
