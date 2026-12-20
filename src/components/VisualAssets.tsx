import React, { useId } from 'react';

interface RevealWordsProps {
  segments: Array<{ text: string; italic?: boolean; className?: string }>;
}

/**
 * Splits heading text into masked word spans for ScrollTrigger word reveals,
 * while preserving mixed sans + Playfair Display italic accent typography.
 */
export const RevealWords: React.FC<RevealWordsProps> = ({ segments }) => {
  return (
    <>
      {segments.map((seg, segIdx) => {
        const words = seg.text.split(' ');
        return words.map((word, wordIdx) => {
          const isLastWordOfSeg = wordIdx === words.length - 1;
          const isLastSeg = segIdx === segments.length - 1;
          return (
            <React.Fragment key={`${segIdx}-${wordIdx}`}>
              <span className="reveal-word-wrap">
                <span
                  className={`reveal-word ${
                    seg.italic ? 'font-serif-italic font-normal' : ''
                  } ${seg.className ?? ''}`}
                >
                  {word}
                </span>
              </span>
              {!(isLastWordOfSeg && isLastSeg) && ' '}
            </React.Fragment>
          );
        });
      })}
    </>
  );
};

/**
 * Shared SVG gradient definitions and layered botanical wave paths.
 * Supports optional height scaling and an SVG clipPath for curved sections.
 */
export const BotanicalGreenSvgLayers: React.FC<{
  height?: number;
  clipPathD?: string;
}> = ({ height = 720, clipPathD }) => {
  const uid = useId().replace(/:/g, '');
  const clipId = `bg-clip-${uid}`;
  const baseGrad = `bg-base-${uid}`;
  const glowTop = `bg-glow-top-${uid}`;
  const glowMid = `bg-glow-mid-${uid}`;
  const shadowLeft = `bg-shadow-left-${uid}`;
  const waveLeft = `bg-wave-left-${uid}`;
  const waveRightA = `bg-wave-right-a-${uid}`;
  const waveRightB = `bg-wave-right-b-${uid}`;
  const waveBottom = `bg-wave-bottom-${uid}`;
  const scaleY = height / 720;

  const layers = (
    <>
      <rect width="1440" height="720" fill={`url(#${baseGrad})`} />
      <rect width="1440" height="720" fill={`url(#${glowTop})`} />
      <rect width="1440" height="720" fill={`url(#${glowMid})`} />
      <rect width="1440" height="720" fill={`url(#${shadowLeft})`} />
      <path
        d="M-60,-20 C90,150 40,390 190,590 C270,695 420,730 560,740 L-60,740 Z"
        fill={`url(#${waveLeft})`}
      />
      <path
        d="M1480,-20 L1480,740 L840,740 C940,560 1160,500 1245,320 C1310,185 1190,65 1030,-20 Z"
        fill={`url(#${waveRightA})`}
      />
      <path
        d="M1480,140 L1480,740 L690,740 C860,645 1055,585 1195,435 C1315,305 1375,205 1480,140 Z"
        fill={`url(#${waveRightB})`}
      />
      <path
        d="M-40,595 C240,655 520,560 810,605 C1060,644 1280,560 1480,505 L1480,740 L-40,740 Z"
        fill={`url(#${waveBottom})`}
      />
    </>
  );

  return (
    <>
      <defs>
        {clipPathD && (
          <clipPath id={clipId}>
            <path d={clipPathD} />
          </clipPath>
        )}
        <linearGradient id={baseGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#528625" />
          <stop offset="42%" stopColor="#72AA3B" />
          <stop offset="76%" stopColor="#7FB843" />
          <stop offset="100%" stopColor="#4F8223" />
        </linearGradient>

        <radialGradient id={glowTop} cx="46%" cy="22%" r="54%">
          <stop offset="0%" stopColor="#A9DC64" stopOpacity="0.58" />
          <stop offset="48%" stopColor="#8BC34A" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#7CB342" stopOpacity="0" />
        </radialGradient>

        <radialGradient id={glowMid} cx="72%" cy="54%" r="46%">
          <stop offset="0%" stopColor="#B8E574" stopOpacity="0.34" />
          <stop offset="55%" stopColor="#8BC34A" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#7CB342" stopOpacity="0" />
        </radialGradient>

        <radialGradient id={shadowLeft} cx="10%" cy="86%" r="52%">
          <stop offset="0%" stopColor="#3B6618" stopOpacity="0.52" />
          <stop offset="55%" stopColor="#4A7A20" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#558B2F" stopOpacity="0" />
        </radialGradient>

        <linearGradient id={waveLeft} x1="0%" y1="15%" x2="45%" y2="95%">
          <stop offset="0%" stopColor="#3E6B1A" stopOpacity="0.48" />
          <stop offset="55%" stopColor="#5C922B" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#7CB342" stopOpacity="0" />
        </linearGradient>

        <linearGradient id={waveRightA} x1="65%" y1="0%" x2="95%" y2="100%">
          <stop offset="0%" stopColor="#C5E887" stopOpacity="0.42" />
          <stop offset="50%" stopColor="#9CCC65" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#6EA336" stopOpacity="0.04" />
        </linearGradient>

        <linearGradient id={waveRightB} x1="48%" y1="30%" x2="100%" y2="92%">
          <stop offset="0%" stopColor="#AED581" stopOpacity="0.24" />
          <stop offset="52%" stopColor="#8BC34A" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#3D6919" stopOpacity="0.38" />
        </linearGradient>

        <linearGradient id={waveBottom} x1="15%" y1="100%" x2="85%" y2="55%">
          <stop offset="0%" stopColor="#9CCC65" stopOpacity="0.2" />
          <stop offset="55%" stopColor="#7CB342" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#4B7B20" stopOpacity="0.25" />
        </linearGradient>
      </defs>

      <g clipPath={clipPathD ? `url(#${clipId})` : undefined}>
        {scaleY === 1 ? layers : <g transform={`scale(1 ${scaleY})`}>{layers}</g>}
      </g>
    </>
  );
};

/**
 * Rich layered botanical-green backdrop with deep ambient corner shadows,
 * gentle radial lighting, and smooth layered gradient waves.
 */
export const BotanicalGreenBackdrop: React.FC<{ className?: string }> = ({
  className = '',
}) => {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <svg
        viewBox="0 0 1440 720"
        preserveAspectRatio="none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
      >
        <BotanicalGreenSvgLayers />
      </svg>

      <div
        className="absolute inset-0 rounded-[inherit]"
        style={{
          boxShadow:
            'inset 0 1px 0 rgba(255, 255, 255, 0.28), inset 0 -18px 40px -22px rgba(42, 74, 15, 0.45)',
        }}
      />
    </div>
  );
};

/**
 * Soft pale-sage and silk-white layered wave backdrop for the Doctor section.
 */
export const DoctorWaveBackdrop: React.FC<{ className?: string }> = ({
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const canvasGrad = `doc-canvas-${uid}`;
  const glowLeft = `doc-glow-left-${uid}`;
  const glowRight = `doc-glow-right-${uid}`;
  const topLeftWave = `doc-tl-wave-${uid}`;
  const topLeftFold = `doc-tl-fold-${uid}`;
  const leftSweep = `doc-left-sweep-${uid}`;
  const bottomLeftFold = `doc-bl-fold-${uid}`;
  const topRightWave = `doc-tr-wave-${uid}`;
  const bottomRightA = `doc-br-a-${uid}`;
  const bottomRightB = `doc-br-b-${uid}`;
  const crestStroke = `doc-crest-${uid}`;
  const softBlur = `doc-blur-${uid}`;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <svg
        viewBox="0 0 1440 760"
        preserveAspectRatio="none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
      >
        <defs>
          <linearGradient id={canvasGrad} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F5F9EF" />
            <stop offset="45%" stopColor="#FAFBF7" />
            <stop offset="100%" stopColor="#F4F9EC" />
          </linearGradient>

          <radialGradient id={glowLeft} cx="12%" cy="22%" r="45%">
            <stop offset="0%" stopColor="#DDF0C6" stopOpacity="0.62" />
            <stop offset="55%" stopColor="#EEF7E3" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#FAFBF7" stopOpacity="0" />
          </radialGradient>

          <radialGradient id={glowRight} cx="88%" cy="65%" r="48%">
            <stop offset="0%" stopColor="#D6ECB9" stopOpacity="0.65" />
            <stop offset="52%" stopColor="#EAF5DC" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#FAFBF7" stopOpacity="0" />
          </radialGradient>

          <linearGradient id={topLeftWave} x1="0%" y1="0%" x2="78%" y2="85%">
            <stop offset="0%" stopColor="#CFE7B1" stopOpacity="0.52" />
            <stop offset="52%" stopColor="#EBF5DF" stopOpacity="0.68" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          <linearGradient id={topLeftFold} x1="0%" y1="5%" x2="85%" y2="85%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
            <stop offset="55%" stopColor="#E8F4D9" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#C5E1A5" stopOpacity="0.25" />
          </linearGradient>

          <linearGradient id={leftSweep} x1="0%" y1="35%" x2="85%" y2="90%">
            <stop offset="0%" stopColor="#DFEFCC" stopOpacity="0.55" />
            <stop offset="58%" stopColor="#F3F9EC" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#FAFBF7" stopOpacity="0" />
          </linearGradient>

          <linearGradient id={bottomLeftFold} x1="0%" y1="75%" x2="80%" y2="100%">
            <stop offset="0%" stopColor="#D2E8B8" stopOpacity="0.45" />
            <stop offset="65%" stopColor="#EFF7E5" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#FAFBF7" stopOpacity="0" />
          </linearGradient>

          <linearGradient id={topRightWave} x1="85%" y1="0%" x2="35%" y2="85%">
            <stop offset="0%" stopColor="#D6ECBA" stopOpacity="0.55" />
            <stop offset="55%" stopColor="#EDF6E1" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          <linearGradient id={bottomRightA} x1="35%" y1="90%" x2="98%" y2="25%">
            <stop offset="0%" stopColor="#F8FCF3" stopOpacity="0.15" />
            <stop offset="45%" stopColor="#E6F3D5" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#C9E3AA" stopOpacity="0.62" />
          </linearGradient>

          <linearGradient id={bottomRightB} x1="30%" y1="95%" x2="100%" y2="35%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#ECF6DF" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#CBE4AD" stopOpacity="0.52" />
          </linearGradient>

          <linearGradient id={crestStroke} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.1" />
            <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.35" />
          </linearGradient>

          <filter id={softBlur} x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
        </defs>

        <rect width="1440" height="760" fill={`url(#${canvasGrad})`} />
        <rect width="1440" height="760" fill={`url(#${glowLeft})`} />
        <rect width="1440" height="760" fill={`url(#${glowRight})`} />

        <path
          d="M-40,-20 L510,-20 C380,105 265,145 160,225 C70,295 25,365 -40,435 Z"
          fill={`url(#${topLeftWave})`}
        />
        <path
          d="M-40,145 C85,118 190,55 305,-20 L435,-20 C320,98 205,190 95,252 C32,288 -8,312 -40,340 Z"
          fill={`url(#${topLeftFold})`}
        />
        <path
          d="M-40,145 C85,118 190,55 305,-20"
          stroke={`url(#${crestStroke})`}
          strokeWidth="3"
          fill="none"
        />

        <path
          d="M-40,295 C80,360 125,480 230,600 C310,692 455,750 640,780 L-40,780 Z"
          fill={`url(#${leftSweep})`}
        />
        <path
          d="M-40,515 C115,570 215,658 380,780 L-40,780 Z"
          fill={`url(#${bottomLeftFold})`}
        />

        <path
          d="M1040,-20 L1480,-20 L1480,520 C1380,430 1285,350 1235,230 C1190,122 1135,38 1040,-20 Z"
          fill={`url(#${topRightWave})`}
        />

        <path
          d="M610,780 C820,705 985,595 1170,512 C1310,450 1405,388 1480,320 L1480,780 Z"
          fill={`url(#${bottomRightA})`}
        />
        <path
          d="M610,780 C820,705 985,595 1170,512 C1310,450 1405,388 1480,320"
          stroke={`url(#${crestStroke})`}
          strokeWidth="3.5"
          fill="none"
        />

        <path
          d="M875,780 C1040,695 1185,632 1320,570 C1395,535 1445,495 1480,455"
          stroke="#9CCC65"
          strokeOpacity="0.22"
          strokeWidth="16"
          filter={`url(#${softBlur})`}
          fill="none"
        />
        <path
          d="M875,780 C1040,695 1185,632 1320,570 C1395,535 1445,495 1480,455 L1480,780 Z"
          fill={`url(#${bottomRightB})`}
        />
        <path
          d="M875,780 C1040,695 1185,632 1320,570 C1395,535 1445,495 1480,455"
          stroke={`url(#${crestStroke})`}
          strokeWidth="2.5"
          fill="none"
        />
      </svg>

      <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#F7FBF3]/85 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#F7FBF3]/85 to-transparent" />
    </div>
  );
};
