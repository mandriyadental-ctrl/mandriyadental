import { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from '../lib/gsap';

const DESKTOP_MEDIA_QUERY = '(min-width: 1024px)';

interface UseLenisOptions {
  disabled?: boolean;
  paused?: boolean;
  onVelocity?: (velocity: number) => void;
}

function getIsDesktopViewport(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return true;
  }
  return window.matchMedia(DESKTOP_MEDIA_QUERY).matches;
}

export function useLenis({
  disabled = false,
  paused = false,
  onVelocity,
}: UseLenisOptions = {}) {
  const lenisRef = useRef<Lenis | null>(null);
  const pausedRef = useRef(paused);
  const onVelocityRef = useRef(onVelocity);
  const [isDesktop, setIsDesktop] = useState(getIsDesktopViewport);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia(DESKTOP_MEDIA_QUERY);
    const onChange = (event: MediaQueryListEvent) => {
      setIsDesktop(event.matches);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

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

  const shouldEnableLenis = !disabled && isDesktop;

  useEffect(() => {
    if (!shouldEnableLenis) {
      onVelocityRef.current?.(0);
      ScrollTrigger.refresh();
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: false,
      respectReducedMotion: true,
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

    // Prioritize Lenis RAF before GSAP tween rendering to eliminate 1-frame scroll-vs-pin lag
    gsap.ticker.add(tickerFn, false, true);
    gsap.ticker.lagSmoothing(0);
    ScrollTrigger.refresh();

    return () => {
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
      lenisRef.current = null;
      onVelocityRef.current?.(0);
    };
  }, [shouldEnableLenis]);

  return lenisRef;
}
