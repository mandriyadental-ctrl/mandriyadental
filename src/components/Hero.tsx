import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';
import { CLINIC_CONFIG } from '../data/config';
import { IconArrowUpRight } from './PremiumIcons';

gsap.registerPlugin(ScrollTrigger);

interface HeroProps {
  onBookClick: () => void;
  reducedMotion: boolean;
}

export const Hero: React.FC<HeroProps> = ({ onBookClick, reducedMotion }) => {
  const heroSectionRef = useRef<HTMLElement>(null);
  const bgImageRef = useRef<HTMLImageElement>(null);
  const skyOverlayRef = useRef<HTMLDivElement>(null);
  const ghostTextRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: heroSectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.85,
        },
      });

      // Subtle cinematic parallax zoom/drift on the real clinic photograph
      tl.to(
        bgImageRef.current,
        {
          yPercent: 12,
          scale: 1.07,
          ease: 'none',
        },
        0
      )
        .to(
          skyOverlayRef.current,
          {
            opacity: 0.7,
            ease: 'none',
          },
          0.2
        )
        .to(
          ghostTextRef.current,
          {
            yPercent: -16,
            opacity: 0.02,
            ease: 'none',
          },
          0
        );
    }, heroSectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="home"
      ref={heroSectionRef}
      aria-label="Mandriya Dental Hero"
      className="relative w-full px-3 pt-1 pb-6 sm:px-5"
    >
      {/* Full-width rounded Hero card sitting directly below the navbar */}
      <div className="relative min-h-[760px] w-full overflow-hidden rounded-[28px] bg-[#2E4F16] shadow-[0_24px_70px_-24px_rgba(46,79,22,0.42)] sm:min-h-[780px] lg:min-h-[82vh]">
        {/* Real full-bleed dental clinic photograph */}
        <img
          ref={bgImageRef}
          src="/Interior.webp"
          alt="Modern, hygiene-focused dental treatment room at Mandriya Dental Clinic, Sundarapuram, Coimbatore"
          width={1420}
          height={799}
          className="absolute inset-0 h-full w-full object-cover object-center will-change-transform"
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />

        {/* Editorial botanical-green gradient scrim for brand consistency and crisp text legibility */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background:
              'linear-gradient(180deg, rgba(24, 48, 12, 0.68) 0%, rgba(28, 56, 14, 0.52) 50%, rgba(18, 38, 9, 0.74) 100%)',
          }}
        />

        {/* Scroll-linked soft light atmosphere transition */}
        <div
          ref={skyOverlayRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] opacity-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(247,251,243,0.85) 0%, rgba(241,248,233,0.92) 100%)',
          }}
        />

        {/* Giant Faded Ghost Text "Mandriya" (white at 8% opacity) */}
        <div
          ref={ghostTextRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[3] flex select-none items-center justify-center overflow-hidden"
        >
          <span className="font-display text-[20vw] font-extrabold leading-none tracking-[-0.04em] text-white/[0.08] lg:text-[250px]">
            {CLINIC_CONFIG.ghostWord}
          </span>
        </div>

        {/* Main Hero Content */}
        <div className="relative z-10 flex min-h-[760px] flex-col items-center justify-center px-5 py-16 text-center sm:min-h-[780px] sm:px-10 lg:min-h-[82vh] lg:px-14">
          <div className="mx-auto flex max-w-4xl flex-col items-center">
            <motion.h1
              initial={reducedMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
              className="font-display text-[2.45rem] font-semibold leading-[1.08] tracking-[-0.025em] text-white drop-shadow-[0_4px_24px_rgba(18,38,9,0.38)] sm:text-[3.5rem] lg:text-[4.65rem]"
            >
              <span className="sr-only">
                Mandriya Dental Clinic, Dentist in Sundarapuram, Coimbatore —{' '}
              </span>
              Modern{' '}
              <span className="font-serif-italic font-normal text-white">
                Dentistry.
              </span>
              <br />
              Personalized Care.
            </motion.h1>

            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.2 }}
              className="mt-6 flex max-w-xl flex-col items-center"
            >
              <p className="text-sm leading-relaxed text-white/95 drop-shadow-[0_2px_12px_rgba(18,38,9,0.45)] sm:text-base">
                {CLINIC_CONFIG.heroDescription}
              </p>
              <div className="mt-7">
                <motion.button
                  whileHover={{ scale: 1.025 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={onBookClick}
                  className="group inline-flex items-center gap-3 rounded-full bg-white py-2 pl-6 pr-2 text-sm font-semibold text-slate-950 shadow-[0_14px_30px_-10px_rgba(24,48,12,0.5)] transition-shadow hover:shadow-[0_18px_36px_-10px_rgba(24,48,12,0.62)] focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#7CB342]"
                >
                  <span>Book Your Visit</span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#7CB342] text-white transition-transform duration-300 group-hover:rotate-45">
                    <IconArrowUpRight className="h-4 w-4" />
                  </span>
                </motion.button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};
