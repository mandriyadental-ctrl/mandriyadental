import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

export type PreloaderPhase = 'counting' | 'bar-in' | 'flying' | 'landed' | 'done';

interface PreloaderProps {
  phase: PreloaderPhase;
  onPhaseChange: (phase: PreloaderPhase) => void;
  reducedMotion: boolean;
}

interface FlightTarget {
  dx: number;
  dy: number;
  scale: number;
}

const LOGO_HOLD_MS = 650;
const BAR_IN_AT_MS = LOGO_HOLD_MS;
const FLIGHT_START_AT_MS = BAR_IN_AT_MS + 80;
const FLIGHT_DURATION_MS = 720;
const BACKDROP_FADE_AT_MS = FLIGHT_START_AT_MS + 600;
const LANDED_AT_MS = FLIGHT_START_AT_MS + FLIGHT_DURATION_MS;
const DONE_AT_MS = LANDED_AT_MS + 460;

export const Preloader: React.FC<PreloaderProps> = ({
  phase,
  onPhaseChange,
  reducedMotion,
}) => {
  const [backdropFading, setBackdropFading] = useState(false);
  const [flightTarget, setFlightTarget] = useState<FlightTarget | null>(null);
  const logoWrapRef = useRef<HTMLDivElement>(null);
  const onPhaseChangeRef = useRef(onPhaseChange);
  const initialReducedMotionRef = useRef(reducedMotion);
  const isScrollLocked = phase !== 'done';

  useEffect(() => {
    onPhaseChangeRef.current = onPhaseChange;
  }, [onPhaseChange]);

  // Lock page scroll while preloader is active (runs once until preloader completes)
  useEffect(() => {
    if (!isScrollLocked) return;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    window.scrollTo(0, 0);

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [isScrollLocked]);

  // Master choreography timeline matching the measured reference spec
  useEffect(() => {
    const timers: number[] = [];

    if (initialReducedMotionRef.current) {
      timers.push(
        window.setTimeout(() => {
          setBackdropFading(true);
          onPhaseChangeRef.current('landed');
        }, 280)
      );
      timers.push(
        window.setTimeout(() => {
          onPhaseChangeRef.current('done');
        }, 520)
      );
      return () => timers.forEach((id) => window.clearTimeout(id));
    }

    const measureNavbarLogoTarget = (): FlightTarget => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const logoEl = document.querySelector<HTMLImageElement>('[data-navbar-logo]');
      const currentHeight = logoWrapRef.current?.getBoundingClientRect().height || 104;

      if (!logoEl) {
        return {
          dx: -vw * 0.36,
          dy: -vh * 0.44,
          scale: 44 / currentHeight,
        };
      }

      const logoRect = logoEl.getBoundingClientRect();
      // Compensate for the navbar's current translateY while it is sliding down
      const navEl = logoEl.closest('nav');
      let navTranslateY = 0;
      if (navEl) {
        const tf = window.getComputedStyle(navEl).transform;
        if (tf && tf !== 'none') {
          try {
            navTranslateY = new DOMMatrixReadOnly(tf).m42;
          } catch {
            navTranslateY = 0;
          }
        }
      }

      const settledTop = logoRect.top - navTranslateY;
      const targetCx = logoRect.left + logoRect.width / 2;
      const targetCy = settledTop + logoRect.height / 2;

      return {
        dx: targetCx - vw / 2,
        dy: targetCy - vh / 2,
        scale: logoRect.height / currentHeight,
      };
    };

    // 1. Empty white navbar pill drops down from top
    timers.push(
      window.setTimeout(() => {
        onPhaseChangeRef.current('bar-in');
      }, BAR_IN_AT_MS)
    );

    // 2. Entire Mandriya logo flies diagonally up-left and scales down onto the navbar logo
    timers.push(
      window.setTimeout(() => {
        setFlightTarget(measureNavbarLogoTarget());
        onPhaseChangeRef.current('flying');
      }, FLIGHT_START_AT_MS)
    );

    // 3. Backdrop fades out smoothly as logo glides into its final deceleration
    timers.push(
      window.setTimeout(() => {
        setBackdropFading(true);
      }, BACKDROP_FADE_AT_MS)
    );

    // 4. Logo lands -> navbar wordmark & links reveal cleanly
    timers.push(
      window.setTimeout(() => {
        onPhaseChangeRef.current('landed');
      }, LANDED_AT_MS)
    );

    // 5. Unmount preloader
    timers.push(
      window.setTimeout(() => {
        onPhaseChangeRef.current('done');
      }, DONE_AT_MS)
    );

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  if (phase === 'done') return null;

  const isFlying = (phase === 'flying' || phase === 'landed') && flightTarget !== null;

  return (
    <>
      {/* Full-screen light backdrop matching the site background (#F1F8E9) — root z-[90], below navbar z-[100] */}
      <motion.div
        data-preloader-backdrop
        aria-busy={phase !== 'landed'}
        aria-label="Loading Mandriya Dental"
        initial={{ opacity: 1 }}
        animate={{ opacity: backdropFading ? 0 : 1 }}
        transition={{
          duration: reducedMotion ? 0.22 : 0.4,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="fixed inset-0 z-[90] bg-[#F1F8E9]"
      />

      {/* Flying full Mandriya Dental logo — root z-[110], ABOVE elevated navbar z-[100] */}
      <div className="pointer-events-none fixed inset-0 z-[110] flex items-center justify-center">
        <motion.div
          ref={logoWrapRef}
          data-preloader-logo
          initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
          animate={
            reducedMotion
              ? { opacity: backdropFading ? 0 : 1 }
              : isFlying
                ? {
                    x: flightTarget.dx,
                    y: flightTarget.dy,
                    scale: flightTarget.scale,
                    opacity: phase === 'landed' ? 0 : 1,
                  }
                : { x: 0, y: 0, scale: 1, opacity: 1 }
          }
          transition={
            reducedMotion
              ? { duration: 0.22, ease: 'easeOut' }
              : {
                  x: { duration: FLIGHT_DURATION_MS / 1000, ease: [0.645, 0.045, 0.355, 1] },
                  y: { duration: FLIGHT_DURATION_MS / 1000, ease: [0.645, 0.045, 0.355, 1] },
                  scale: { duration: FLIGHT_DURATION_MS / 1000, ease: [0.645, 0.045, 0.355, 1] },
                  opacity: {
                    duration: 0.08,
                    delay: phase === 'landed' ? 0.04 : 0,
                    ease: 'linear',
                  },
                }
          }
          className="relative flex h-[76px] w-auto items-center justify-center will-change-transform sm:h-[96px]"
        >
          <img
            src="/Mandriya-logo.webp"
            alt="Mandriya Dental — The Modern Dentistry"
            width={600}
            height={200}
            className="h-full w-auto object-contain select-none"
            loading="eager"
            fetchPriority="high"
            decoding="sync"
          />
        </motion.div>
      </div>
    </>
  );
};
