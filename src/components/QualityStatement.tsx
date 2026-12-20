import React, { useEffect, useId, useRef, useState } from 'react';
import { motion, MotionConfig, useInView } from 'framer-motion';
import { useReducedMotion } from '../hooks/useReducedMotion';
import BlurText from './BlurText';
import { IconStar } from './PremiumIcons';
import { SlidingNumber } from './ui/sliding-number';

interface StatBadgeItem {
  id: string;
  target?: number;
  suffix?: string;
  stars?: number;
  label: string;
  srText: string;
}

const STAT_ITEMS: readonly StatBadgeItem[] = [
  {
    id: 'patients',
    target: 3000,
    suffix: '+',
    label: 'Patients Attended',
    srText: '3000+ Patients Attended',
  },
  {
    id: 'rating',
    stars: 5,
    label: 'Star Rating',
    srText: '5 Star Rating',
  },
  {
    id: 'satisfaction',
    target: 100,
    suffix: '%',
    label: 'Dental Satisfaction',
    srText: '100% Dental Satisfaction',
  },
];

interface CurvedSvgProps {
  widthUnits: number;
  mirrored: boolean;
  className: string;
}

const CurvedSvg: React.FC<CurvedSvgProps> = ({
  widthUnits,
  mirrored,
  className,
}) => {
  const uid = useId().replace(/:/g, '');
  const curveGradId = `qs-curve-${uid}`;
  const midX = widthUnits / 2;
  const endX = widthUnits - 12;
  const pathD = mirrored
    ? `M12 26 Q${midX} -2 ${endX} 26`
    : `M12 6 Q${midX} 34 ${endX} 6`;

  return (
    <svg
      viewBox={`0 0 ${widthUnits} 32`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={curveGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#9CCC65" stopOpacity="0.15" />
          <stop offset="20%" stopColor="#7CB342" stopOpacity="0.92" />
          <stop offset="50%" stopColor="#689F38" stopOpacity="1" />
          <stop offset="80%" stopColor="#7CB342" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#9CCC65" stopOpacity="0.15" />
        </linearGradient>
      </defs>
      <motion.path
        d={pathD}
        stroke={`url(#${curveGradId})`}
        strokeWidth={2.5}
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.9, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  );
};

interface CurvedAccentLineProps {
  mirrored?: boolean;
  className?: string;
}

const CurvedAccentLine: React.FC<CurvedAccentLineProps> = ({
  mirrored = false,
  className = '',
}) => (
  <MotionConfig reducedMotion="user">
    <CurvedSvg
      widthUnits={360}
      mirrored={mirrored}
      className={`h-6 w-56 sm:w-80 md:hidden ${className}`}
    />
    <CurvedSvg
      widthUnits={860}
      mirrored={mirrored}
      className={`hidden h-8 w-[580px] md:block lg:w-[860px] ${className}`}
    />
  </MotionConfig>
);

/**
 * Isolated animated stats strip so the 1.25s count-up rAF updates do not
 * re-render the surrounding BlurText headings or CurvedAccentLine SVGs.
 */
const ClinicStatsBar: React.FC = () => {
  const statRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(statRef, { once: true, amount: 0.35 });
  const reducedMotion = useReducedMotion();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!isInView || reducedMotion) return;

    const duration = 1250;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const linear = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - linear, 3);
      setProgress(eased);
      if (linear < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isInView, reducedMotion]);

  const effectiveProgress = reducedMotion ? 1 : progress;

  return (
    <div
      ref={statRef}
      className="mt-3 grid w-full max-w-[300px] grid-cols-1 gap-2.5 sm:mt-3.5 sm:max-w-[320px] lg:max-w-[920px] lg:grid-cols-3 lg:gap-3.5"
    >
      {STAT_ITEMS.map((stat, idx) => {
        const currentValue =
          stat.target !== undefined ? Math.round(stat.target * effectiveProgress) : null;

        return (
          <motion.div
            key={stat.id}
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={
              reducedMotion || isInView
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 12 }
            }
            transition={{
              duration: reducedMotion ? 0 : 0.6,
              delay: reducedMotion ? 0 : 0.35 + idx * 0.08,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="flex w-full items-center justify-center gap-3 whitespace-nowrap rounded-full border border-[#7CB342]/25 bg-white/85 px-5 py-2.5 shadow-[0_12px_30px_-14px_rgba(62,107,28,0.25)] backdrop-blur-sm sm:px-6"
          >
            <span className="sr-only">{stat.srText}</span>
            <span
              aria-hidden="true"
              className="inline-flex h-7 items-center font-display text-xl font-bold tracking-tight text-slate-900 tabular-nums sm:h-8 sm:text-2xl"
            >
              {currentValue !== null && <SlidingNumber value={currentValue} />}
              {stat.suffix && (
                <span className="ml-0.5 text-[#7CB342]">{stat.suffix}</span>
              )}
              {stat.stars && (
                <span
                  className={`${
                    currentValue !== null ? 'ml-1.5 ' : ''
                  }inline-flex items-center gap-0.5 text-amber-400`}
                >
                  {Array.from({ length: stat.stars }).map((_, starIdx) => (
                    <IconStar key={starIdx} className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
                  ))}
                </span>
              )}
            </span>
            <span className="h-4 w-px bg-[#7CB342]/25" aria-hidden="true" />
            <span
              aria-hidden="true"
              className="font-sans text-sm font-medium text-slate-700 sm:text-base"
            >
              {stat.label}
            </span>
          </motion.div>
        );
      })}
    </div>
  );
};

/**
 * Open editorial promise section directly beneath the Hero section,
 * rendered in Playfair Display italic on the page backdrop with BlurText animations
 * and animated clinic trust stats (3000+ patients attended, 5 star rating, 100% dental satisfaction).
 */
export const QualityStatement: React.FC = () => {
  return (
    <section
      aria-label="Clinic Quality Promise"
      className="relative w-full px-5 pt-10 pb-6 text-center sm:px-8 sm:pt-14 sm:pb-6 lg:pt-14 lg:pb-2"
    >
      <div className="mx-auto flex max-w-[1240px] flex-col items-center">
        <BlurText
          text="We Don’t Compromise on Quality,"
          effect="blur"
          animateBy="words"
          direction="top"
          staggerFrom="start"
          trigger="view"
          delay={110}
          stepDuration={0.35}
          blur={10}
          distance={36}
          threshold={0.25}
          className="justify-center text-center font-serif-italic font-normal text-3xl leading-[1.15] text-slate-900 sm:text-4xl lg:text-5xl"
        />
        <BlurText
          text="Because You Don’t Compromise on Your Smile."
          effect="blur"
          animateBy="words"
          direction="top"
          staggerFrom="start"
          trigger="view"
          delay={130}
          stepDuration={0.38}
          blur={10}
          distance={36}
          threshold={0.25}
          className="mt-2 justify-center text-center font-serif-italic font-normal text-3xl leading-[1.15] text-[#7CB342] sm:mt-3 sm:text-4xl lg:text-5xl"
        />

        <CurvedAccentLine className="mt-4 sm:mt-5" />

        <ClinicStatsBar />

        <CurvedAccentLine mirrored className="mt-3 sm:mt-3.5" />
      </div>
    </section>
  );
};
