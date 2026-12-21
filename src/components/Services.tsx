import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { SERVICES, type DentalService } from '../data/services';
import {
  computeActiveServiceIndex,
  computeCardTilt,
  computePinnedScrollDistance,
  formatServiceCounter,
} from '../utils/servicesScroll';
import { IconArrowUpRight } from './PremiumIcons';
import { BotanicalGreenSvgLayers, RevealWords } from './VisualAssets';

interface ServicesProps {
  onSelectService: (serviceTitle: string) => void;
  reducedMotion: boolean;
}

const INITIAL_COUNTER_LABEL = formatServiceCounter(1, SERVICES.length);

export const Services: React.FC<ServicesProps> = ({
  onSelectService,
  reducedMotion,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const pinWrapRef = useRef<HTMLDivElement>(null);
  const scrollWrapRef = useRef<HTMLDivElement>(null);
  const curvedBgRef = useRef<SVGSVGElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const [eagerImages, setEagerImages] = useState(false);

  // Warm service card images once the section nears the viewport so horizontal scrubbing never flashes blank cards
  useEffect(() => {
    if (eagerImages) return;
    const section = sectionRef.current;
    if (!section) return;
    if (typeof IntersectionObserver === 'undefined') {
      const id = window.requestAnimationFrame(() => setEagerImages(true));
      return () => window.cancelAnimationFrame(id);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setEagerImages(true);
          observer.disconnect();
        }
      },
      { rootMargin: '400px 0px' }
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, [eagerImages]);

  useEffect(() => {
    if (reducedMotion) return;

    let isActive = true;

    const ctx = gsap.context(() => {
      // Smooth feathered left-to-right wave reveal for curved green backdrop
      if (curvedBgRef.current && scrollWrapRef.current) {
        const curvedBg = curvedBgRef.current;
        gsap.fromTo(
          curvedBg,
          { '--mask-x': '100%' },
          {
            '--mask-x': '0%',
            duration: 1.6,
            ease: 'power2.inOut',
            onComplete: () => {
              // Drop alpha mask once fully revealed to avoid per-frame mobile GPU mask compositing
              curvedBg.style.webkitMaskImage = 'none';
              curvedBg.style.maskImage = 'none';
            },
            scrollTrigger: {
              trigger: scrollWrapRef.current,
              start: 'top 82%',
              once: true,
            },
          }
        );
      }

      const mm = gsap.matchMedia();

      // Pinned horizontal scroll with 3.2-degree tilt straightening at center
      // across desktop and mobile/tablet (with graceful fallback on ultra-short landscape phones)
      mm.add(
        {
          isDesktop: '(min-width: 1024px)',
          isCompactPinned: '(max-width: 1023.98px) and (min-height: 540px)',
        },
        (context) => {
          const { isDesktop = false, isCompactPinned = false } =
            context.conditions ?? {};
          if (!isDesktop && !isCompactPinned) return;

          const track = trackRef.current;
          const pinWrap = pinWrapRef.current;
          const scrollWrap = scrollWrapRef.current;
          if (!track || !pinWrap || !scrollWrap) return;

          const cards = gsap.utils.toArray<HTMLElement>('.service-card-item', track);
          let wrapWidth = scrollWrap.clientWidth || window.innerWidth;
          let centerOffset = wrapWidth / 2;
          let tiltRange = isDesktop
            ? wrapWidth * 0.45
            : Math.max(wrapWidth * 0.65, 260);
          let cullRadius = wrapWidth / 2 + 320;
          const maxAngle = 3.2;
          const maxYOffset = isDesktop ? 14 : 11;
          let trackBaseLeft = 0;
          let cardCenters: number[] = [];
          const prevTransforms = new Array<string>(cards.length).fill('');
          let prevActiveIndex = -1;

          const measureCards = () => {
            const wrapRect = scrollWrap.getBoundingClientRect();
            wrapWidth = scrollWrap.clientWidth || wrapRect.width || window.innerWidth;
            centerOffset = wrapRect.left + wrapWidth / 2;
            tiltRange = isDesktop
              ? wrapWidth * 0.45
              : Math.max(wrapWidth * 0.65, 260);
            cullRadius = wrapWidth / 2 + 320;
            trackBaseLeft = wrapRect.left + track.offsetLeft;
            cardCenters = cards.map((card) => card.offsetLeft + card.offsetWidth / 2);
          };

          const getScrollAmount = () => {
            const totalWidth = track.scrollWidth;
            const containerWidth = scrollWrap.clientWidth;
            return Math.max(0, totalWidth - containerWidth);
          };

          const updateProgressUi = (progress: number) => {
            const clamped = Math.max(0, Math.min(1, progress));
            if (progressFillRef.current) {
              const minScale = 1 / Math.max(1, cards.length);
              const scale = minScale + clamped * (1 - minScale);
              progressFillRef.current.style.transform = `scaleX(${scale.toFixed(4)})`;
            }
            const activeIndex = computeActiveServiceIndex(clamped, cards.length);
            if (counterRef.current && activeIndex !== prevActiveIndex) {
              prevActiveIndex = activeIndex;
              counterRef.current.textContent = formatServiceCounter(
                activeIndex,
                cards.length
              );
            }
          };

          const updateCardTilts = () => {
            const trackX = Number(gsap.getProperty(track, 'x')) || 0;
            const baseX = trackBaseLeft + trackX;
            for (let i = 0; i < cards.length; i++) {
              const cardCenter = baseX + cardCenters[i];
              // Release GPU layer on cards far outside the viewport
              if (Math.abs(cardCenter - centerOffset) > cullRadius) {
                if (prevTransforms[i] !== 'off') {
                  prevTransforms[i] = 'off';
                  cards[i].style.transform = '';
                }
                continue;
              }
              const { angle, yOffset } = computeCardTilt(
                cardCenter,
                centerOffset,
                tiltRange,
                maxAngle,
                maxYOffset
              );
              const key = `${angle}|${yOffset}`;
              if (prevTransforms[i] !== key) {
                prevTransforms[i] = key;
                cards[i].style.transform = `translate3d(0, ${yOffset}px, 0) rotate(${angle}deg)`;
              }
            }
          };

          measureCards();
          updateCardTilts();
          updateProgressUi(0);

          const tween = gsap.to(track, {
            x: () => -getScrollAmount(),
            ease: 'none',
            force3D: true,
            onUpdate(this: gsap.core.Tween) {
              updateCardTilts();
              updateProgressUi(this.progress());
            },
            scrollTrigger: {
              trigger: pinWrap,
              start: 'top top',
              end: () =>
                `+=${computePinnedScrollDistance(getScrollAmount(), isDesktop)}`,
              pin: true,
              scrub: isDesktop ? 0.08 : 0.55,
              anticipatePin: 1,
              fastScrollEnd: true,
              invalidateOnRefresh: true,
              onRefresh: (self) => {
                measureCards();
                updateCardTilts();
                updateProgressUi(self.progress);
              },
            },
          });

          const scrollTrigger = tween.scrollTrigger ?? null;

          // Keep keyboard-focused cards scrolled into view while pinned
          const onTrackFocusIn = (event: FocusEvent) => {
            const target = event.target;
            if (!(target instanceof HTMLElement)) return;
            try {
              if (!target.matches(':focus-visible')) return;
            } catch {
              return;
            }

            const card = target.closest<HTMLElement>('.service-card-item');
            if (!card || !scrollTrigger) return;
            const index = cards.indexOf(card);
            if (index < 0) return;

            const scrollAmount = getScrollAmount();
            if (scrollAmount <= 0) return;

            const desiredTrackX = Math.max(
              0,
              Math.min(scrollAmount, trackBaseLeft + cardCenters[index] - centerOffset)
            );
            const progress = desiredTrackX / scrollAmount;
            const targetScrollY =
              scrollTrigger.start + progress * (scrollTrigger.end - scrollTrigger.start);
            window.scrollTo({ top: targetScrollY, behavior: 'auto' });
          };

          track.addEventListener('focusin', onTrackFocusIn);

          return () => {
            track.removeEventListener('focusin', onTrackFocusIn);
            tween.scrollTrigger?.kill();
            tween.kill();
            gsap.set(track, { clearProps: 'transform' });
            cards.forEach((card) => {
              card.style.transform = '';
            });
            if (progressFillRef.current) {
              progressFillRef.current.style.transform = '';
            }
          };
        }
      );
    }, sectionRef);

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (isActive) {
          ScrollTrigger.refresh();
        }
      });
    }

    return () => {
      isActive = false;
      ctx.revert();
    };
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
            : 'service-card-item relative flex h-[clamp(344px,47svh,412px)] w-[min(296px,calc(100cqw-40px))] shrink-0 snap-center flex-col overflow-hidden rounded-[24px] border border-white/90 bg-white shadow-[0_18px_36px_-12px_rgba(22,50,8,0.34),0_6px_14px_-6px_rgba(36,74,14,0.2)] sm:h-[450px] sm:w-[335px] sm:shadow-[0_22px_48px_-12px_rgba(22,50,8,0.36),0_8px_18px_-6px_rgba(36,74,14,0.22)] lg:h-[clamp(390px,54svh,446px)] lg:w-[355px] xl:h-[clamp(410px,55svh,462px)] xl:w-[365px]'
        }
      >
        {/* Top Text Content */}
        <div className="relative z-10 min-h-[124px] px-5 pt-4 pb-1.5 sm:min-h-[142px] sm:px-6 sm:pt-5 sm:pb-2">
          <span className="font-display text-xs font-semibold tracking-wider text-[#558B2F] sm:text-sm">
            {service.number}
          </span>

          <h3 className="mt-0.5 font-display text-[1.2rem] font-semibold leading-snug tracking-tight text-slate-900 sm:mt-1 sm:text-2xl lg:text-[1.35rem] xl:text-2xl">
            {service.title}
          </h3>
          <p className="mt-1 text-[12.5px] leading-[1.44] text-slate-600 sm:mt-1.5 sm:text-[13.5px] sm:leading-[1.48]">
            {service.description}
          </p>
        </div>

        {/* Full-Bleed Service Photo with Feathered Top Fade & Signature Green Wave */}
        <div className="relative mt-1 min-h-0 w-full flex-1 overflow-hidden bg-[#F1F8E9]">
          <img
            src={service.image}
            alt={`${service.title} at Mandriya Dental Clinic, Sundarapuram, Coimbatore`}
            width={900}
            height={507}
            className={`h-full w-full object-cover ${
              service.imagePosition ?? 'object-center'
            }`}
            loading={eagerImages ? 'eager' : 'lazy'}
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
        <div className="relative z-10 mt-auto flex items-center bg-white px-5 pt-2 pb-3.5 sm:px-6 sm:pt-2.5 sm:pb-5">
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
      className={reducedMotion ? 'relative py-14 sm:py-20' : 'relative py-0'}
    >
      <div
        ref={pinWrapRef}
        className={
          reducedMotion
            ? 'flex flex-col'
            : 'services-pin-wrap flex min-h-[100svh] flex-col justify-center overflow-hidden pt-[84px] pb-3 sm:pt-24 sm:pb-6 lg:min-h-screen lg:justify-center lg:pt-24 lg:pb-5'
        }
      >
        {/* Section Header */}
        <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-2 sm:gap-4 md:flex-row md:items-end">
            <div>
              <h2
                id="services-heading"
                data-reveal-heading
                className="font-display text-[1.7rem] font-semibold leading-[1.08] tracking-tight text-slate-900 sm:text-4xl xl:text-5xl"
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

            <p className="max-w-md text-[13px] leading-relaxed text-slate-600 sm:text-base">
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
              className="@container relative mt-1 w-full overflow-x-clip pt-9 pb-14 min-[390px]:mt-2 min-[390px]:pt-10 min-[390px]:pb-16 sm:mt-5 sm:pt-14 sm:pb-16 lg:mt-3 lg:pt-10 lg:pb-12 xl:mt-5 xl:pt-12 xl:pb-14"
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
                  clipPathD="M0,42 Q720,-20 1440,42 L1440,512 Q720,456 0,512 Z"
                />
              </svg>

              <div
                ref={trackRef}
                data-lenis-prevent-horizontal
                className="services-track no-scrollbar relative z-10 flex w-max gap-4 overflow-visible px-[max(20px,calc(50cqw-148px))] pb-0 will-change-transform sm:gap-5 sm:px-[max(32px,calc(50cqw-167.5px))] lg:px-12"
              >
                {SERVICES.map(renderCard)}
              </div>
            </div>

            {/* Live Scroll Progress Cue across all screen sizes */}
            <div className="relative z-10 mx-auto w-full max-w-[360px] px-5 pt-1 pb-1 sm:max-w-[440px] sm:px-8 lg:max-w-[520px] lg:pt-2">
              <div className="services-cue-scroll flex flex-col items-center gap-1.5">
                <div className="flex w-full items-center justify-between text-xs font-medium text-[#3E6B1C] lg:text-[13px]">
                  <span>Scroll to explore all {SERVICES.length} services</span>
                  <span
                    ref={counterRef}
                    className="font-display font-semibold tabular-nums text-[#558B2F]"
                  >
                    {INITIAL_COUNTER_LABEL}
                  </span>
                </div>
                <div
                  aria-hidden="true"
                  className="h-1 w-full overflow-hidden rounded-full bg-[#7CB342]/20 lg:h-1.5"
                >
                  <div
                    ref={progressFillRef}
                    style={{ transform: `scaleX(${(1 / SERVICES.length).toFixed(4)})` }}
                    className="h-full w-full origin-left rounded-full bg-[#7CB342] will-change-transform"
                  />
                </div>
              </div>

              <p className="services-cue-swipe hidden text-center text-xs font-medium text-[#3E6B1C]">
                Swipe sideways to explore all {SERVICES.length} services →
              </p>
            </div>
          </>
        )}
      </div>
    </section>
  );
};
