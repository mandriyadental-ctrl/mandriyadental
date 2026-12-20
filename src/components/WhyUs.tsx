import React, { useEffect, useRef } from 'react';
import { gsap } from '../lib/gsap';
import { CLINIC_CONFIG } from '../data/config';
import { BotanicalGreenBackdrop, RevealWords } from './VisualAssets';

interface WhyUsProps {
  reducedMotion: boolean;
}

export const WhyUs: React.FC<WhyUsProps> = ({ reducedMotion }) => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;

    const mm = gsap.matchMedia();

    // Only animate cards on mobile/tablet (< 1024px); keep desktop cards static
    mm.add('(max-width: 1023.98px)', () => {
      const cards = gsap.utils.toArray<HTMLElement>('.why-card', sectionRef.current);
      if (!cards.length) return;

      if (reducedMotion) {
        gsap.fromTo(
          cards,
          { opacity: 0 },
          {
            opacity: 1,
            duration: 0.45,
            stagger: 0.06,
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 80%',
              once: true,
            },
          }
        );
        return;
      }

      gsap.fromTo(
        cards,
        {
          y: 48,
          opacity: 0,
          scale: 0.94,
          rotateX: -12,
          transformPerspective: 900,
        },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          rotateX: 0,
          duration: 0.9,
          stagger: 0.12,
          ease: 'back.out(1.4)',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 76%',
            once: true,
          },
        }
      );
    });

    return () => mm.revert();
  }, [reducedMotion]);

  return (
    <section
      id="why-us"
      ref={sectionRef}
      aria-labelledby="why-us-heading"
      className="relative w-full px-3 pt-4 pb-3 sm:px-5"
    >
      <div className="relative w-full overflow-hidden rounded-[28px] bg-[#6EA336] px-6 py-14 text-white shadow-[0_24px_64px_-16px_rgba(72,121,30,0.38),0_0_44px_-8px_rgba(156,204,101,0.38)] ring-1 ring-[#AED581]/35 sm:px-10 sm:py-16 lg:px-10 lg:py-20 xl:px-14">
        <BotanicalGreenBackdrop />

        <div className="relative z-10 mx-auto max-w-[1240px]">
          <div className="max-w-2xl">
            <h2
              id="why-us-heading"
              data-reveal-heading
              className="font-display text-3xl font-semibold leading-[1.08] tracking-[-0.02em] text-white sm:text-5xl"
            >
              <RevealWords
                segments={[
                  { text: 'Thoughtful Care,' },
                  { text: 'Every Visit', italic: true, className: 'text-[#F1F8E9]' },
                ]}
              />
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-white/90 sm:text-base">
              From your first consultation to follow-up care, we keep every visit calm,
              hygienic, and easy to schedule.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-6">
            {CLINIC_CONFIG.whyChooseUs.map((item, idx) => {
              // Balanced 6-column bento: first 3 span 2 cols each; last 2 span 3 cols each on desktop
              const isWide = idx >= 3;
              const spanClass = isWide ? 'lg:col-span-3' : 'lg:col-span-2';
              const textWidthClass = isWide
                ? 'max-w-[50%] lg:max-w-[42%]'
                : 'max-w-[50%]';
              const imageWidthClass = isWide
                ? 'w-[62%] lg:w-[64%]'
                : 'w-[62%]';
              const fadeMask = isWide
                ? 'linear-gradient(to right, transparent 0%, transparent 12%, rgba(0, 0, 0, 0.55) 20%, #000 28%)'
                : 'linear-gradient(to right, transparent 0%, transparent 18%, rgba(0, 0, 0, 0.55) 30%, #000 42%)';

              return (
                <div
                  key={item.id}
                  className={`why-card group relative isolate flex min-h-[215px] flex-col justify-between overflow-hidden rounded-2xl border border-white/85 bg-white p-6 text-slate-900 shadow-[0_22px_46px_-12px_rgba(22,50,8,0.34),0_8px_18px_-6px_rgba(36,74,14,0.22),0_0_0_1px_rgba(255,255,255,0.85)] max-lg:transition-all max-lg:duration-500 max-lg:hover:-translate-y-1.5 max-lg:hover:shadow-[0_30px_58px_-12px_rgba(18,44,6,0.42),0_12px_24px_-6px_rgba(32,68,12,0.28)] sm:min-h-[225px] sm:p-7 ${spanClass}`}
                >
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-y-0 right-0 z-0 overflow-hidden ${imageWidthClass}`}
                    style={{
                      WebkitMaskImage: fadeMask,
                      maskImage: fadeMask,
                    }}
                  >
                    <img
                      src={item.image}
                      alt=""
                      width={960}
                      height={540}
                      loading="lazy"
                      decoding="async"
                      className={`h-full w-full object-cover max-lg:transition-transform max-lg:duration-700 max-lg:ease-out max-lg:group-hover:scale-105 ${item.imagePosition}`}
                    />
                  </div>

                  <div className={`relative z-10 ${textWidthClass}`}>
                    <h3 className="font-display text-lg font-semibold leading-snug text-slate-900 sm:text-xl">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                      {item.description}
                    </p>
                  </div>

                  <div className="relative z-10 mt-6 h-1 w-12 rounded-full bg-gradient-to-r from-[#7CB342] to-[#C5E1A5] opacity-80 max-lg:transition-all max-lg:duration-500 max-lg:group-hover:w-20 max-lg:group-hover:opacity-100" />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
