import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from '../lib/gsap';

interface UseLenisOptions {
  disabled?: boolean;
  paused?: boolean;
  onVelocity?: (velocity: number) => void;
}

export function useLenis({
  disabled = false,
  paused = false,
  onVelocity,
}: UseLenisOptions = {}) {
  const lenisRef = useRef<Lenis | null>(null);
  const pausedRef = useRef(paused);
  const onVelocityRef = useRef(onVelocity);

  useEffect(() => {
    onVelocityRef.current = onVelocity;
  }, [onVelocity]);

  useEffect(() => {
    pausedRef.current = paused;
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (paused) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [paused]);

  useEffect(() => {
    if (disabled) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });

    lenisRef.current = lenis;
    if (pausedRef.current) {
      lenis.stop();
    }

    lenis.on('scroll', (e: { velocity: number }) => {
      ScrollTrigger.update();
      onVelocityRef.current?.(e.velocity);
    });

    const tickerFn = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);
    ScrollTrigger.refresh();

    return () => {
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [disabled]);

  return lenisRef;
}
