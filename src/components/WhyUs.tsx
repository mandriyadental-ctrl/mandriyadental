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
                  { text: 'Why Choose Our' },
                  { text: 'Dentist in Coimbatore', italic: true, className: 'text-[#F1F8E9]' },
                ]}
              />
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-white/90 sm:text-base">
              Patients searching for the best dentist in Coimbatore choose Mandriya The Modern
              Dentistry for calm, hygienic visits and personalized care.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-6">
            {CLINIC_CONFIG.whyChooseUs.map((item, idx) => {
              // Balanced responsive bento:
              // - Mobile (< 640px): single column stack
              // - Tablet (640px–1023px): 2 + 2 + 1 full-width feature card (no orphan gap)
              // - Desktop (>= 1024px): 6-column bento (3 cards x 2 cols, 2 cards x 3 cols)
              const isWide = idx >= 3;
              const isLastCard = idx === CLINIC_CONFIG.whyChooseUs.length - 1;
              const spanClass = isLastCard
                ? 'sm:col-span-2 lg:col-span-3'
                : isWide
                  ? 'lg:col-span-3'
                  : 'lg:col-span-2';
              const textWidthClass = '@[365px]:max-w-[54%] @[480px]:max-w-[46%]';
              const imageWidthClass = '@[365px]:w-[58%] @[480px]:w-[62%]';

              return (
                <article
                  key={item.id}
                  className={`why-card @container group relative isolate flex overflow-hidden rounded-2xl border border-white/85 bg-white text-slate-900 shadow-[0_22px_46px_-12px_rgba(22,50,8,0.34),0_8px_18px_-6px_rgba(36,74,14,0.22),0_0_0_1px_rgba(255,255,255,0.85)] max-lg:transition-all max-lg:duration-500 max-lg:hover:-translate-y-1.5 max-lg:hover:shadow-[0_30px_58px_-12px_rgba(18,44,6,0.42),0_12px_24px_-6px_rgba(32,68,12,0.28)] ${spanClass}`}
                >
                  <div className="relative flex w-full flex-col justify-between @[365px]:min-h-[225px]">
                    {/* Text Content */}
                    <div
                      className={`relative z-10 flex flex-1 flex-col justify-between p-5 pb-3 @[365px]:p-6 @[480px]:p-7 ${textWidthClass}`}
                    >
                      <div>
                        <h3 className="font-display text-[1.15rem] font-semibold leading-snug text-slate-900 sm:text-xl">
                          {item.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                          {item.description}
                        </p>
                      </div>

                      <div className="mt-4 h-1 w-12 rounded-full bg-gradient-to-r from-[#7CB342] to-[#C5E1A5] opacity-80 max-lg:transition-all max-lg:duration-500 max-lg:group-hover:w-20 max-lg:group-hover:opacity-100 @[365px]:mt-6" />
                    </div>

                    {/* Photo Slot: Full-bleed feathered bottom banner on compact cards, side-feathered panel on wide cards */}
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none relative z-0 h-[155px] w-full shrink-0 overflow-hidden bg-[#F1F8E9] @[365px]:absolute @[365px]:inset-y-0 @[365px]:right-0 @[365px]:h-auto ${imageWidthClass}`}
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
                      {/* Soft vertical fade from white text into bottom photo on compact cards */}
                      <div className="absolute inset-x-0 top-0 h-11 bg-gradient-to-b from-white via-white/70 to-transparent @[365px]:hidden" />
                      {/* Soft horizontal fade from white text into right photo on wide cards */}
                      <div
                        className={`absolute inset-y-0 left-0 hidden bg-gradient-to-r from-white via-white/80 to-transparent @[365px]:block ${
                          isWide ? 'w-[34%]' : 'w-[42%]'
                        }`}
                      />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
