import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { gsap } from '../lib/gsap';
import { SERVICES, type DentalService } from '../data/services';
import { IconArrowUpRight } from './PremiumIcons';
import { BotanicalGreenSvgLayers, RevealWords } from './VisualAssets';

interface ServicesProps {
  onSelectService: (serviceTitle: string) => void;
  reducedMotion: boolean;
}

export const Services: React.FC<ServicesProps> = ({
  onSelectService,
  reducedMotion,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const pinWrapRef = useRef<HTMLDivElement>(null);
  const scrollWrapRef = useRef<HTMLDivElement>(null);
  const curvedBgRef = useRef<SVGSVGElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      // Smooth feathered left-to-right wave reveal for curved green backdrop
      if (curvedBgRef.current && scrollWrapRef.current) {
        gsap.fromTo(
          curvedBgRef.current,
          { '--mask-x': '100%' },
          {
            '--mask-x': '0%',
            duration: 1.6,
            ease: 'power2.inOut',
            scrollTrigger: {
              trigger: scrollWrapRef.current,
              start: 'top 82%',
              once: true,
            },
          }
        );
      }

      const mm = gsap.matchMedia();

      // Desktop: Horizontal pinned scroll with 3-degree tilt straightening at center
      mm.add('(min-width: 1024px)', () => {
        const track = trackRef.current;
        const pinWrap = pinWrapRef.current;
        const scrollWrap = scrollWrapRef.current;
        if (!track || !pinWrap || !scrollWrap) return;

        const cards = gsap.utils.toArray<HTMLElement>('.service-card-item', track);
        let centerOffset = window.innerWidth / 2;
        let tiltRange = window.innerWidth * 0.45;
        let trackBaseLeft = 0;
        let cardCenters: number[] = [];
        const prevTransforms = new Array<string>(cards.length).fill('');

        const measureCards = () => {
          centerOffset = window.innerWidth / 2;
          tiltRange = window.innerWidth * 0.45;
          trackBaseLeft = scrollWrap.getBoundingClientRect().left + track.offsetLeft;
          cardCenters = cards.map((card) => card.offsetLeft + card.offsetWidth / 2);
        };

        const getScrollAmount = () => {
          const totalWidth = track.scrollWidth;
          const containerWidth = scrollWrap.clientWidth;
          return Math.max(0, totalWidth - containerWidth);
        };

        const updateCardTilts = () => {
          const trackX = Number(gsap.getProperty(track, 'x')) || 0;
          const baseX = trackBaseLeft + trackX;
          for (let i = 0; i < cards.length; i++) {
            const cardCenter = baseX + cardCenters[i];
            const norm = Math.max(-1, Math.min(1, (cardCenter - centerOffset) / tiltRange));
            // Tilts 3.2deg away from center and straightens to 0deg right at center
            const angle = Math.round(norm * 320) / 100;
            const yOffset = Math.round(Math.abs(norm) * 140) / 10;
            const key = `${angle}|${yOffset}`;
            if (prevTransforms[i] !== key) {
              prevTransforms[i] = key;
              cards[i].style.transform = `translate3d(0, ${yOffset}px, 0) rotate(${angle}deg)`;
            }
          }
        };

        measureCards();
        updateCardTilts();

        const tween = gsap.to(track, {
          x: () => -getScrollAmount(),
          ease: 'none',
          force3D: true,
          onUpdate: updateCardTilts,
          scrollTrigger: {
            trigger: pinWrap,
            start: 'top top',
            end: () => `+=${getScrollAmount()}`,
            pin: true,
            scrub: 0.08,
            anticipatePin: 1,
            fastScrollEnd: true,
            invalidateOnRefresh: true,
            onRefresh: () => {
              measureCards();
              updateCardTilts();
            },
          },
        });

        return () => {
          tween.scrollTrigger?.kill();
          tween.kill();
          cards.forEach((card) => {
            card.style.transform = '';
          });
        };
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const renderCard = (service: DentalService) => {
    const waveGradId = `service-wave-${service.id}`;
    return (
      <article
        key={service.id}
        style={{ contain: 'layout style paint' }}
        className={
          reducedMotion
            ? 'service-card-item relative flex h-[430px] w-full flex-col overflow-hidden rounded-[24px] border border-[#7CB342]/20 bg-white shadow-[0_18px_40px_-16px_rgba(36,74,14,0.2)] sm:h-[450px] lg:h-[460px]'
            : 'service-card-item relative flex h-[430px] w-[300px] shrink-0 snap-center flex-col overflow-hidden rounded-[24px] border border-white/90 bg-white shadow-[0_22px_48px_-12px_rgba(22,50,8,0.36),0_8px_18px_-6px_rgba(36,74,14,0.22)] will-change-transform sm:h-[450px] sm:w-[335px] lg:h-[446px] lg:w-[355px] xl:h-[466px] xl:w-[365px]'
        }
      >
        {/* Top Text Content */}
        <div className="relative z-10 min-h-[134px] px-6 pt-5 pb-2 sm:min-h-[142px]">
          <span className="font-display text-sm font-semibold tracking-wider text-[#558B2F]">
            {service.number}
          </span>

          <h3 className="mt-1 font-display text-[1.32rem] font-semibold leading-snug tracking-tight text-slate-900 sm:text-2xl lg:text-[1.35rem] xl:text-2xl">
            {service.title}
          </h3>
          <p className="mt-1.5 text-[13px] leading-[1.48] text-slate-600 sm:text-[13.5px]">
            {service.description}
          </p>
        </div>

        {/* Full-Bleed Service Photo with Feathered Top Fade & Signature Green Wave */}
        <div className="relative mt-1 min-h-0 w-full flex-1 overflow-hidden bg-white">
          <img
            src={service.image}
            alt={`${service.title} at Mandriya Dental Clinic, Sundarapuram, Coimbatore`}
            width={900}
            height={507}
            className={`h-full w-full object-cover ${
              service.imagePosition ?? 'object-center'
            }`}
            loading="lazy"
            decoding="async"
          />

          {/* Soft feathered blend from the white text area into the photo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-9 bg-gradient-to-b from-white via-white/65 to-transparent"
          />

          {/* Flowing botanical green ribbon wave + crisp white mask into CTA bar */}
          <svg
            viewBox="0 0 360 38"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 -bottom-px z-10 h-8 w-full"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={waveGradId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#AED581" />
                <stop offset="55%" stopColor="#8BC34A" />
                <stop offset="100%" stopColor="#7CB342" />
              </linearGradient>
            </defs>
            <path
              d="M0,12 C100,31 230,30 360,6 L360,38 L0,38 Z"
              fill={`url(#${waveGradId})`}
            />
            <path
              d="M0,17 C100,36 230,35 360,12 L360,38 L0,38 Z"
              fill="#FFFFFF"
            />
          </svg>
        </div>

        {/* Bottom CTA Row */}
        <div className="relative z-10 mt-auto flex items-center bg-white px-5 pt-2 pb-4 sm:px-6 sm:pt-2.5 sm:pb-5">
          <motion.button
            whileHover={reducedMotion ? undefined : { scale: 1.02 }}
            whileTap={reducedMotion ? undefined : { scale: 0.98 }}
            type="button"
            aria-label={`Book Appointment for ${service.title}`}
            onClick={() => onSelectService(service.title)}
            className="group relative isolate flex w-full items-center justify-between gap-2.5 overflow-hidden rounded-full bg-[#F1F8E9] py-1.5 pl-5 pr-1.5 text-sm font-semibold text-[#3E6B1C] shadow-none transition-[color,box-shadow] duration-300 hover:text-white hover:shadow-[0_8px_20px_-6px_rgba(124,179,66,0.55)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7CB342] focus-visible:ring-offset-2 sm:py-2 sm:pl-6 sm:pr-2"
          >
            <span
              aria-hidden="true"
              className="absolute inset-0 -z-10 origin-left scale-x-0 rounded-full bg-[#7CB342] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
            />
            <span>Book Appointment</span>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#7CB342] text-white transition-all duration-300 group-hover:rotate-45 group-hover:bg-white group-hover:text-[#7CB342] sm:h-8 sm:w-8">
              <IconArrowUpRight className="h-4 w-4" />
            </span>
          </motion.button>
        </div>
      </article>
    );
  };

  return (
    <section
      id="services"
      ref={sectionRef}
      aria-labelledby="services-heading"
      className={reducedMotion ? 'relative py-14 sm:py-20' : 'relative pt-8 pb-16 lg:py-0'}
    >
      <div
        ref={pinWrapRef}
        className={
          reducedMotion
            ? 'flex flex-col'
            : 'flex flex-col justify-center lg:min-h-screen lg:justify-start lg:overflow-hidden lg:pt-24 lg:pb-6'
        }
      >
        {/* Section Header */}
        <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h2
                id="services-heading"
                data-reveal-heading
                className="font-display text-3xl font-semibold leading-[1.1] tracking-tight text-slate-900 sm:text-4xl xl:text-5xl"
              >
                <RevealWords
                  segments={[
                    { text: 'Comprehensive' },
                    { text: 'Dental Care', italic: true, className: 'text-[#7CB342]' },
                    { text: 'for Every Smile' },
                  ]}
                />
              </h2>
            </div>

            <p className="max-w-md text-sm leading-relaxed text-slate-600 sm:text-base">
              Explore our full range of treatments planned with clarity, comfort, and
              attention to your oral health.
            </p>
          </div>
        </div>

        {/* Reduced-motion: responsive multi-column grid keeping all 17 services visible & accessible */}
        {reducedMotion ? (
          <div
            data-services-reduced-grid
            className="mx-auto mt-10 grid w-full max-w-[1320px] grid-cols-1 gap-6 px-5 sm:grid-cols-2 sm:px-8 lg:grid-cols-3"
          >
            {SERVICES.map(renderCard)}
          </div>
        ) : (
          <>
            {/* Cards Track: Curved arch green backdrop following the tilted cards arc */}
            <div
              ref={scrollWrapRef}
              className="relative mt-6 w-full overflow-hidden py-14 sm:py-16 lg:mt-5 lg:py-12 xl:mt-8 xl:py-16"
            >
              <svg
                ref={curvedBgRef}
                viewBox="0 0 1440 520"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full"
                style={{
                  WebkitMaskImage:
                    'linear-gradient(90deg, #000 0%, #000 40%, transparent 58%, transparent 100%)',
                  maskImage:
                    'linear-gradient(90deg, #000 0%, #000 40%, transparent 58%, transparent 100%)',
                  WebkitMaskSize: '250% 100%',
                  maskSize: '250% 100%',
                  WebkitMaskRepeat: 'no-repeat',
                  maskRepeat: 'no-repeat',
                  WebkitMaskPosition: 'var(--mask-x, 0%) 0%',
                  maskPosition: 'var(--mask-x, 0%) 0%',
                }}
                aria-hidden="true"
              >
                <BotanicalGreenSvgLayers
                  height={520}
                  clipPathD="M0,44 Q720,-22 1440,44 L1440,504 Q720,438 0,504 Z"
                />
              </svg>

              <div
                ref={trackRef}
                className="no-scrollbar relative z-10 flex gap-5 overflow-x-auto px-5 pb-4 snap-x snap-mandatory sm:px-8 lg:w-max lg:overflow-visible lg:px-12 lg:pb-4 will-change-transform"
              >
                {SERVICES.map(renderCard)}
              </div>
            </div>

            <p className="relative z-10 px-5 pt-2 pb-2 text-center text-xs font-medium text-[#3E6B1C] sm:px-8 lg:hidden">
              Swipe sideways to explore all {SERVICES.length} services →
            </p>
          </>
        )}
      </div>
    </section>
  );
};
