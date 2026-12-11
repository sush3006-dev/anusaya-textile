import React from 'react';

/**
 * Exact Ornamental "Our Collections" / "<Weave> Edit" Header
 * 44px #D4AF6A hairline + curved petal + small #C9963B diamond flanking 38px #2B080E serif title
 */
export const OrnamentalCollectionTitle: React.FC<{
  title: string;
  id?: string;
  italicSuffix?: string;
  prefix?: string;
}> = ({ title, id, prefix, italicSuffix }) => (
  <div className="flex items-center justify-center gap-[18px]">
    {/* Left Ornament */}
    <svg
      aria-hidden="true"
      viewBox="0 0 74 18"
      className="h-[18px] w-[62px] sm:w-[74px] shrink-0"
      fill="none"
    >
      <rect x="0" y="8.5" width="44" height="1" fill="#D4AF6A" />
      <path
        d="M47 9C50.5 4.2 56.5 3 61.5 6.8C58 8.3 55.5 9 52 9C55.5 9 58 9.7 61.5 11.2C56.5 15 50.5 13.8 47 9Z"
        fill="#C9963B"
      />
      <path d="M64.5 9L69 4.5L73.5 9L69 13.5L64.5 9Z" fill="#C9963B" />
    </svg>

    <h2
      id={id}
      className="font-serif text-[30px] sm:text-[38px] font-normal tracking-[-0.01em] leading-tight text-[#2B080E] text-center"
    >
      {prefix && italicSuffix ? (
        <>
          {prefix} <em className="italic font-normal">{italicSuffix}</em>
        </>
      ) : (
        title
      )}
    </h2>

    {/* Right Ornament (Mirrored) */}
    <svg
      aria-hidden="true"
      viewBox="0 0 74 18"
      className="h-[18px] w-[62px] sm:w-[74px] shrink-0 -scale-x-100"
      fill="none"
    >
      <rect x="0" y="8.5" width="44" height="1" fill="#D4AF6A" />
      <path
        d="M47 9C50.5 4.2 56.5 3 61.5 6.8C58 8.3 55.5 9 52 9C55.5 9 58 9.7 61.5 11.2C56.5 15 50.5 13.8 47 9Z"
        fill="#C9963B"
      />
      <path d="M64.5 9L69 4.5L73.5 9L69 13.5L64.5 9Z" fill="#C9963B" />
    </svg>
  </div>
);

/**
 * Ornamental Burnished-Gold Section Heading Divider
 * Mirrors the classic lotus/diamond filigree flanking centered titles in the reference theme.
 */
export const OrnateSectionHeading: React.FC<{
  title: string;
  eyebrow?: string;
  subtitle?: string;
  dark?: boolean;
  align?: 'center' | 'left';
  id?: string;
}> = ({ title, eyebrow, subtitle, dark = false, align = 'center', id }) => {
  const lineColor = dark ? '#E4B765' : '#C89643';
  const titleColor = dark ? 'text-[#F6E2AE]' : 'text-[#420810]';
  const eyebrowColor = dark ? 'text-[#E4B765]' : 'text-[#8B5E2A]';
  const subtitleColor = dark ? 'text-[#FBF4EC]/80' : 'text-[#6E4E52]';

  if (align === 'left') {
    return (
      <div>
        {eyebrow && (
          <p className={`text-xs font-medium tracking-[0.2em] ${eyebrowColor}`}>
            {eyebrow}
          </p>
        )}
        <div className="mt-1.5 flex items-center gap-3">
          <h2
            id={id}
            className={`font-serif text-3xl sm:text-4xl lg:text-[44px] font-semibold leading-tight ${titleColor}`}
          >
            {title}
          </h2>
          <svg
            aria-hidden="true"
            viewBox="0 0 64 16"
            className="hidden sm:block h-4 w-16 shrink-0"
            fill="none"
          >
            <path d="M2 8h40" stroke={lineColor} strokeWidth="1" strokeOpacity="0.7" />
            <path d="M46 8l6-5 6 5-6 5-6-5Z" stroke={lineColor} strokeWidth="1.1" fill={lineColor} fillOpacity="0.25" />
            <circle cx="52" cy="8" r="1.5" fill={lineColor} />
          </svg>
        </div>
        {subtitle && (
          <p className={`mt-2.5 max-w-xl text-sm leading-relaxed ${subtitleColor}`}>
            {subtitle}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl text-center">
      {eyebrow && (
        <p className={`mb-2 text-xs font-medium tracking-[0.22em] ${eyebrowColor}`}>
          {eyebrow}
        </p>
      )}
      <div className="flex items-center justify-center gap-3 sm:gap-5">
        {/* Left Gold Filigree Flourish */}
        <svg
          aria-hidden="true"
          viewBox="0 0 72 20"
          className="h-4 w-12 sm:h-5 sm:w-18 shrink-0"
          fill="none"
        >
          <path d="M2 10h36" stroke={lineColor} strokeWidth="1" strokeOpacity="0.55" />
          <path
            d="M42 10c4-5 10-7 16-3-4 2-6 3-10 3 4 0 6 1 10 3-6 4-12 2-16-3Z"
            fill={lineColor}
            fillOpacity="0.85"
          />
          <path d="M62 10l4-4 4 4-4 4-4-4Z" fill={lineColor} />
        </svg>

        <h2
          id={id}
          className={`font-serif text-3xl sm:text-4xl lg:text-[44px] font-semibold leading-tight ${titleColor}`}
        >
          {title}
        </h2>

        {/* Right Gold Filigree Flourish */}
        <svg
          aria-hidden="true"
          viewBox="0 0 72 20"
          className="h-4 w-12 sm:h-5 sm:w-18 shrink-0 -scale-x-100"
          fill="none"
        >
          <path d="M2 10h36" stroke={lineColor} strokeWidth="1" strokeOpacity="0.55" />
          <path
            d="M42 10c4-5 10-7 16-3-4 2-6 3-10 3 4 0 6 1 10 3-6 4-12 2-16-3Z"
            fill={lineColor}
            fillOpacity="0.85"
          />
          <path d="M62 10l4-4 4 4-4 4-4-4Z" fill={lineColor} />
        </svg>
      </div>
      {subtitle && (
        <p className={`mt-3 text-sm leading-relaxed ${subtitleColor}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
};

/**
 * Ornate Gold Crown/Flourish Motif above Hero Headlines
 */
export const RoyalCrownFlourish: React.FC<{ className?: string }> = ({
  className = 'w-44 h-7',
}) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 200 32"
    fill="none"
    className={className}
  >
    <path
      d="M8 16H74M126 16H192"
      stroke="url(#royalGoldStroke)"
      strokeWidth="1"
      strokeOpacity="0.7"
    />
    <path
      d="M78 16C84 9 92 7 100 3C108 7 116 9 122 16C116 23 108 25 100 29C92 25 84 23 78 16Z"
      stroke="url(#royalGoldStroke)"
      strokeWidth="1.2"
      fill="url(#royalGoldStroke)"
      fillOpacity="0.16"
    />
    <path
      d="M92 16L100 10L108 16L100 22L92 16Z"
      fill="url(#royalGoldStroke)"
    />
    <circle cx="66" cy="16" r="2" fill="#E9C26D" />
    <circle cx="134" cy="16" r="2" fill="#E9C26D" />
    <defs>
      <linearGradient id="royalGoldStroke" x1="8" y1="3" x2="192" y2="29" gradientUnits="userSpaceOnUse">
        <stop stopColor="#B88535" />
        <stop offset="0.5" stopColor="#F5DE9E" />
        <stop offset="1" stopColor="#B88535" />
      </linearGradient>
    </defs>
  </svg>
);

/**
 * Delicate Damask Floral Corner Scrollwork for Dark Velvet Maroon Banners
 */
export const DamaskCornerFlourish: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 220 220"
    fill="none"
    className={`pointer-events-none select-none ${className}`}
  >
    <path
      d="M12 206C28 154 62 110 112 86C148 68 182 54 206 18"
      stroke="#E4B765"
      strokeWidth="1.2"
      strokeOpacity="0.32"
    />
    <path
      d="M36 206C46 164 78 128 124 106C154 92 184 74 206 46"
      stroke="#E4B765"
      strokeWidth="0.9"
      strokeOpacity="0.24"
    />
    <path
      d="M92 98C80 76 86 50 106 38C118 56 112 82 92 98Z"
      stroke="#E4B765"
      strokeWidth="1"
      strokeOpacity="0.34"
      fill="#E4B765"
      fillOpacity="0.08"
    />
    <path
      d="M66 136C44 128 32 104 42 84C64 92 74 114 66 136Z"
      stroke="#E4B765"
      strokeWidth="1"
      strokeOpacity="0.3"
      fill="#E4B765"
      fillOpacity="0.06"
    />
    <path
      d="M138 78C136 54 152 34 174 32C176 54 160 74 138 78Z"
      stroke="#E4B765"
      strokeWidth="1"
      strokeOpacity="0.3"
      fill="#E4B765"
      fillOpacity="0.07"
    />
    <circle cx="112" cy="86" r="3" fill="#E4B765" fillOpacity="0.35" />
    <circle cx="78" cy="118" r="2.2" fill="#E4B765" fillOpacity="0.28" />
    <circle cx="152" cy="64" r="2.2" fill="#E4B765" fillOpacity="0.28" />
  </svg>
);

/**
 * Sweeping Gold Silk Ribbon Wave along the Bottom of Dark Velvet Maroon Banners
 */
export const GoldSilkRibbonWave: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 1440 110"
    preserveAspectRatio="none"
    fill="none"
    className={`pointer-events-none select-none w-full ${className}`}
  >
    <path
      d="M0 54C240 12 480 96 760 66C1040 36 1250 18 1440 58V110H0V54Z"
      fill="url(#silkWaveFill)"
      fillOpacity="0.22"
    />
    <path
      d="M0 44C260 4 500 92 780 58C1050 26 1260 12 1440 48"
      stroke="url(#silkWaveStroke)"
      strokeWidth="2.5"
    />
    <path
      d="M0 64C250 26 510 104 790 74C1070 44 1270 30 1440 68"
      stroke="url(#silkWaveStroke)"
      strokeWidth="1.2"
      strokeOpacity="0.65"
    />
    <defs>
      <linearGradient id="silkWaveStroke" x1="0" y1="50" x2="1440" y2="50" gradientUnits="userSpaceOnUse">
        <stop stopColor="#9A6D24" />
        <stop offset="0.3" stopColor="#F3DA99" />
        <stop offset="0.65" stopColor="#D6A44B" />
        <stop offset="1" stopColor="#F3DA99" />
      </linearGradient>
      <linearGradient id="silkWaveFill" x1="0" y1="20" x2="1440" y2="110" gradientUnits="userSpaceOnUse">
        <stop stopColor="#D6A44B" />
        <stop offset="0.5" stopColor="#F5DE9E" />
        <stop offset="1" stopColor="#8F631F" />
      </linearGradient>
    </defs>
  </svg>
);

/**
 * Brand Lotus & Paisley Crest Lockup for Anusaya Textile
 */
export const AnusayaBrandLockup: React.FC<{
  dark?: boolean;
  compact?: boolean;
}> = ({ dark = false, compact = false }) => {
  return (
    <div className="inline-flex items-center gap-2.5 sm:gap-3 shrink-0">
      <div
        className={`relative flex items-center justify-center rounded-full border ${
          compact ? 'h-9 w-9' : 'h-11 w-11'
        } ${
          dark
            ? 'border-[#E4B765]/75 bg-[#2A0409]'
            : 'border-[#C99742]/80 bg-[#420810]'
        }`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 36 36"
          fill="none"
          className={compact ? 'h-5 w-5' : 'h-6 w-6'}
        >
          <path
            d="M18 6C21 11 23 15 18 22C13 15 15 11 18 6Z"
            stroke="#F3D998"
            strokeWidth="1.3"
            fill="#E4B765"
            fillOpacity="0.22"
          />
          <path
            d="M18 22C12 20 8 15 9 10C13 12 16 16 18 22Z"
            stroke="#E4B765"
            strokeWidth="1.2"
          />
          <path
            d="M18 22C24 20 28 15 27 10C23 12 20 16 18 22Z"
            stroke="#E4B765"
            strokeWidth="1.2"
          />
          <path d="M10 26C14 29 22 29 26 26" stroke="#F3D998" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      </div>

      <div className="text-left leading-none">
        <span
          className={`block font-serif font-semibold tracking-[0.14em] whitespace-nowrap ${
            compact ? 'text-lg sm:text-xl' : 'text-xl sm:text-2xl'
          } ${dark ? 'royal-gold-text' : 'text-[#420810]'}`}
        >
          ANUSAYA TEXTILE
        </span>
        <span
          className={`mt-0.5 block text-[10px] tracking-[0.18em] whitespace-nowrap ${
            dark ? 'text-[#F3D998]/80' : 'text-[#8B5E2A]'
          }`}
        >
          HERITAGE HANDLOOM HOUSE
        </span>
      </div>
    </div>
  );
};

/**
 * Fine-Line Gold Category Icons for the Circular Collection Strip
 */
export const CollectionLineIcon: React.FC<{
  kind: 'kanjivaram' | 'banarasi' | 'paithani' | 'organza' | 'softsilk' | 'cotton';
  className?: string;
}> = ({ kind, className = 'h-10 w-10' }) => {
  const stroke = '#C29545';
  switch (kind) {
    case 'kanjivaram':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M16 8h16l4 32H12l4-32Z" stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M16 14l16 8M15 20l18 9M14 27l20 10" stroke={stroke} strokeWidth="1.2" strokeOpacity="0.85" />
          <path d="M12 36h24M14 40l2-2 2 2 2-2 2 2 2-2 2 2 2-2 2 2 2-2 2 2" stroke={stroke} strokeWidth="1.3" />
        </svg>
      );
    case 'banarasi':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M24 8c5 6 8 11 8 17a8 8 0 1 1-16 0c0-6 3-11 8-17Z" stroke={stroke} strokeWidth="1.5" />
          <path d="M24 14c3 4 4 7 4 11a4 4 0 1 1-8 0c0-4 1-7 4-11Z" stroke={stroke} strokeWidth="1.2" />
          <path d="M12 36h24M16 40h16" stroke={stroke} strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case 'paithani':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M24 10c7 0 13 6 13 13 0 8-7 14-13 16-6-2-13-8-13-16 0-7 6-13 13-13Z" stroke={stroke} strokeWidth="1.5" />
          <circle cx="24" cy="22" r="4" stroke={stroke} strokeWidth="1.4" />
          <path d="M24 10v8M16 14l5 5M32 14l-5 5M13 24h7M35 24h-7" stroke={stroke} strokeWidth="1.15" />
        </svg>
      );
    case 'organza':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M12 12c6-4 18-4 24 0v24c-6 4-18 4-24 0V12Z" stroke={stroke} strokeWidth="1.5" />
          <path d="M12 20c6 4 18 4 24 0M12 28c6 4 18 4 24 0" stroke={stroke} strokeWidth="1.2" strokeDasharray="2 3" />
          <circle cx="20" cy="17" r="1.3" fill={stroke} />
          <circle cx="28" cy="24" r="1.3" fill={stroke} />
          <circle cx="21" cy="31" r="1.3" fill={stroke} />
        </svg>
      );
    case 'softsilk':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M14 10c8 3 12-3 20 0v28c-8-3-12 3-20 0V10Z" stroke={stroke} strokeWidth="1.5" />
          <path d="M18 11v27M24 10v28M30 11v27" stroke={stroke} strokeWidth="1.2" strokeOpacity="0.8" />
        </svg>
      );
    case 'cotton':
    default:
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M24 8l4 10 10 4-10 4-4 10-4-10-10-4 10-4 4-10Z" stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="24" cy="22" r="3" stroke={stroke} strokeWidth="1.3" />
          <path d="M14 12l4 4M34 12l-4 4M14 32l4-4M34 32l-4-4" stroke={stroke} strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
  }
};
