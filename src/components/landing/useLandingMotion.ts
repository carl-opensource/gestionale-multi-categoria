'use client';
import { useEffect, type RefObject } from 'react';

/**
 * Motion della landing: scroll morbido (Lenis), ingresso del titolo, reveal a cascata,
 * testo che si "inchiostra" riga per riga, contatori. Tutto spento con prefers-reduced-motion
 * (gsap.matchMedia ripristina gli stati finali) e ripulito allo smontaggio.
 */
export function useLandingMotion(scope: RefObject<HTMLElement | null>) {
  useEffect(() => {
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const [{ gsap }, { ScrollTrigger }, { SplitText }, { default: Lenis }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
        import('gsap/SplitText'),
        import('lenis'),
      ]);
      if (disposed || !scope.current) return;
      gsap.registerPlugin(ScrollTrigger, SplitText);
      await document.fonts.ready;
      if (disposed || !scope.current) return;
      const root = scope.current;

      let lenis: InstanceType<typeof Lenis> | null = null;
      let tick: ((t: number) => void) | null = null;
      const mm = gsap.matchMedia();

      mm.add({ motion: '(prefers-reduced-motion: no-preference)' }, (ctx) => {
        if (!ctx.conditions?.motion) return;

        lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
        lenis.on('scroll', ScrollTrigger.update);
        tick = (t: number) => lenis?.raf(t * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);

        const q = gsap.utils.selector(root);

        // 1. Hero: parole del titolo che salgono, poi testi e mockup
        gsap.from(q('[data-hero-title] .w, [data-hero-title] .lp-hpill'), {
          yPercent: 60,
          opacity: 0,
          rotateX: -30,
          transformOrigin: '50% 100%',
          duration: 1.1,
          ease: 'expo.out',
          stagger: 0.06,
          delay: 0.1,
        });
        gsap.from(q('[data-hero-fade]'), { y: 24, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, delay: 0.45 });
        gsap.from(q('[data-hero-mock]'), {
          y: 80,
          rotateX: 14,
          opacity: 0,
          transformPerspective: 1400,
          transformOrigin: '50% 0%',
          duration: 1.4,
          ease: 'power3.out',
          delay: 0.6,
        });

        // 2. Reveal generico: i figli di [data-reveal] salgono in cascata
        q('[data-reveal]').forEach((group: Element) => {
          gsap.from(group.children, {
            y: 40,
            opacity: 0,
            duration: 0.9,
            ease: 'power3.out',
            stagger: 0.08,
            scrollTrigger: { trigger: group, start: 'top 84%' },
          });
        });

        // 3. Titoli di sezione: fade-up (niente maschera per non tagliare gli accenti)
        q('[data-split]').forEach((el: Element) => {
          SplitText.create(el, {
            type: 'lines',
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.lines, {
                y: 28,
                opacity: 0,
                duration: 1,
                ease: 'expo.out',
                stagger: 0.1,
                scrollTrigger: { trigger: el, start: 'top 86%' },
              }),
          });
        });

        // 4. Scroll-fill: UN trigger per blocco, righe strettamente in sequenza
        q('.lp-fill').forEach((el: Element) => {
          SplitText.create(el, {
            type: 'lines',
            linesClass: 'line',
            autoSplit: true,
            onSplit: (self) => {
              const tl = gsap.timeline({
                defaults: { ease: 'none' },
                scrollTrigger: { trigger: el, start: 'top 78%', end: 'bottom 38%', scrub: 0.5 },
              });
              self.lines.forEach((l) => tl.to(l, { backgroundPosition: '0% 0', duration: 1 }));
              return tl;
            },
          });
        });

        // 5. Contatori (il valore finale è già nell'HTML: senza JS o con motion ridotto resta quello)
        const counters = q('[data-count]') as HTMLElement[];
        counters.forEach((el: Element) => {
          const node = el as HTMLElement;
          const end = Number(node.dataset.count);
          const o = { v: 0 };
          node.textContent = '0';
          gsap.to(o, {
            v: end,
            duration: 2,
            ease: 'power2.out',
            scrollTrigger: { trigger: node, start: 'top 88%' },
            onUpdate: () => {
              node.textContent = String(Math.round(o.v));
            },
          });
        });

        // 6. Parallasse del numero gigante
        q('[data-speed]').forEach((el: Element) => {
          gsap.to(el, {
            yPercent: -18 * Number((el as HTMLElement).dataset.speed),
            ease: 'none',
            scrollTrigger: { trigger: el.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true },
          });
        });

        return () => {
          counters.forEach((n) => (n.textContent = n.dataset.count ?? n.textContent));
          if (tick) gsap.ticker.remove(tick);
          lenis?.destroy();
          lenis = null;
        };
      });

      // ricalcola dopo il caricamento completo (font/immagini)
      const refresh = () => ScrollTrigger.refresh();
      window.addEventListener('load', refresh);

      cleanup = () => {
        window.removeEventListener('load', refresh);
        mm.revert();
      };
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, [scope]);
}
