import React from 'react';
import { AnimatePresence, motion } from 'motion/react';

interface AnusayaLuxuryBagProps {
  visible: boolean;
  bounceTick: number;
  droppedCount: number;
  mouthRef: React.RefObject<HTMLDivElement | null>;
  onOpenBag?: () => void;
  raisedAboveSnackbar?: boolean;
}

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

export const SilkGiftBoxVisual: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <div
    className={`relative flex items-center justify-center ${className}`}
  >
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className="h-full w-full drop-shadow-[0_10px_18px_rgba(62,7,17,0.22)]"
    >
      {/* Box Base */}
      <rect
        x="18"
        y="46"
        width="84"
        height="58"
        rx="4"
        fill="#3E0711"
        stroke="#E4B765"
        strokeWidth="1.5"
      />
      {/* Silk Shading Fold */}
      <rect
        x="18"
        y="46"
        width="22"
        height="58"
        rx="2"
        fill="#2A040B"
        opacity="0.55"
      />
      {/* Box Lid */}
      <rect
        x="13"
        y="34"
        width="94"
        height="16"
        rx="3"
        fill="#4D0A17"
        stroke="#E4B765"
        strokeWidth="1.5"
      />
      {/* Vertical Gold Satin Ribbon */}
      <rect x="53" y="34" width="14" height="70" fill="url(#giftGoldGrad)" />
      {/* Horizontal Gold Satin Ribbon */}
      <rect x="18" y="68" width="84" height="10" fill="url(#giftGoldGrad)" />
      {/* Gold Ribbon Bow Loops */}
      <path
        d="M60 34 C46 18 32 24 42 34 Z"
        fill="#E4B765"
        stroke="#B88428"
        strokeWidth="1"
      />
      <path
        d="M60 34 C74 18 88 24 78 34 Z"
        fill="#F3D998"
        stroke="#B88428"
        strokeWidth="1"
      />
      {/* Center Crest Seal */}
      <circle
        cx="60"
        cy="73"
        r="9"
        fill="#3E0711"
        stroke="#E4B765"
        strokeWidth="1.5"
      />
      <circle cx="60" cy="73" r="4.5" fill="#E4B765" />
      <defs>
        <linearGradient id="giftGoldGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F5DC9B" />
          <stop offset="50%" stopColor="#E4B765" />
          <stop offset="100%" stopColor="#B88428" />
        </linearGradient>
      </defs>
    </svg>
  </div>
);

export const AnusayaLuxuryBag: React.FC<AnusayaLuxuryBagProps> = ({
  visible,
  bounceTick,
  droppedCount,
  mouthRef,
  onOpenBag,
  raisedAboveSnackbar = false,
}) => {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.86 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 28, scale: 0.9 }}
          transition={{ duration: 0.42, ease: LUXURY_EASE }}
          className={`pointer-events-none fixed left-1/2 z-50 -translate-x-1/2 flex flex-col items-center transition-[bottom] duration-300 ${
            raisedAboveSnackbar
              ? 'bottom-20 sm:bottom-24'
              : 'bottom-5 sm:bottom-8'
          }`}
        >
          {/* Bounce Container Triggered on Every Product Landing/Removal */}
          <motion.button
            type="button"
            onClick={onOpenBag}
            aria-label="Open shopping bag drawer"
            key={`bag-bounce-${bounceTick}`}
            initial={bounceTick > 0 ? { y: 0 } : false}
            animate={bounceTick > 0 ? { y: [0, 6, 0] } : { y: 0 }}
            transition={{ duration: 0.36, ease: LUXURY_EASE }}
            className="pointer-events-auto group relative flex flex-col items-center cursor-pointer transition-transform duration-300 hover:-translate-y-1 focus:outline-none"
          >
            {/* Twisted Antique-Gold & Maroon Satin Ribbon Handles */}
            <svg
              viewBox="0 0 120 44"
              fill="none"
              aria-hidden="true"
              className="-mb-3 relative z-10 h-10 w-28"
            >
              {/* Back Handle */}
              <path
                d="M36 42 C36 10 84 10 84 42"
                stroke="#3E0711"
                strokeWidth="4.5"
                strokeLinecap="round"
                opacity="0.72"
              />
              {/* Front Twisted Gold & Maroon Ribbon Handle */}
              <path
                d="M30 42 C30 6 90 6 90 42"
                stroke="#E4B765"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <path
                d="M30 42 C30 6 90 6 90 42"
                stroke="#3E0711"
                strokeWidth="2.2"
                strokeDasharray="4 4"
                strokeLinecap="round"
              />
            </svg>

            {/* Open Bag Mouth (Target Zone for Flying Products) */}
            <div
              ref={mouthRef}
              className="relative z-10 -mb-2.5 h-5 w-[156px] sm:w-[174px] rounded-t-sm border-x border-t border-[#E4B765]/75 bg-gradient-to-b from-[#25040A] via-[#3E0711] to-[#2B040B] shadow-inner"
            >
              {/* Gold Rim Lip */}
              <div className="absolute inset-x-0 bottom-0 h-[2px] bg-[#E4B765]/75" />
            </div>

            {/* Structured Luxury Boutique Bag Body + Maroon Side Gusset */}
            <div className="relative z-30 flex items-stretch">
              {/* Front Cream-Ivory Paper/Silk Face */}
              <div
                className="relative flex w-[148px] sm:w-[166px] flex-col items-center justify-center overflow-hidden border border-[#E4B765]/70 px-3.5 py-4 text-center shadow-[0_22px_45px_-12px_rgba(62,7,17,0.38)]"
                style={{
                  background:
                    'linear-gradient(165deg, #FCF7F2 0%, #F9F1E9 58%, #EDE0D2 100%)',
                }}
              >
                {/* Subtle Paper Fold Crease & Satin Border */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-1.5 border border-[#E4B765]/45"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-[#3E0711]/10 to-transparent"
                />

                {/* Antique-Gold Shimmer Pulse Ring Around Crest on Item Landing */}
                {bounceTick > 0 && (
                  <motion.div
                    key={`crest-pulse-${bounceTick}`}
                    initial={{ opacity: 0.85, scale: 0.7 }}
                    animate={{ opacity: 0, scale: 1.75 }}
                    transition={{ duration: 0.65, ease: LUXURY_EASE }}
                    className="pointer-events-none absolute top-4 h-12 w-12 rounded-full border-2 border-[#E4B765]"
                  />
                )}

                {/* Centered Brand Logo from public/images/anusaya-logo.png */}
                <div className="relative z-10 flex h-11 w-11 items-center justify-center rounded-full border border-[#E4B765]/75 bg-[#3E0711] p-0.5 shadow-sm">
                  <img
                    src="/images/anusaya-logo.png"
                    alt="Anusaya Textile"
                    className="h-full w-full rounded-full object-contain"
                  />
                </div>

                {/* Marathi & English Brand Typography */}
                <span
                  style={{ fontFamily: "'Amita', serif" }}
                  className="relative z-10 mt-2 text-[19px] font-bold leading-none text-[#3E0711]"
                >
                  अनुसया
                </span>

                <div className="relative z-10 my-1 h-px w-14 bg-[#E4B765]" />

                <span className="relative z-10 font-serif text-[9px] font-semibold uppercase tracking-[0.22em] text-[#3E0711]">
                  ANUSAYA TEXTILE
                </span>

                <span
                  style={{ fontFamily: "'Tiro Devanagari Marathi', serif" }}
                  className="relative z-10 mt-0.5 text-[8px] tracking-[0.12em] text-[#7A6356]"
                >
                  सौंदर्याचा पारंपरिक साज
                </span>

                {/* Live Bag Counter Pill */}
                {droppedCount > 0 && (
                  <span className="tabular-price relative z-10 mt-2 rounded-full bg-[#3E0711] px-2.5 py-0.5 font-sans text-[9px] font-semibold uppercase tracking-[0.16em] text-[#E4B765]">
                    {droppedCount} Added
                  </span>
                )}
              </div>

              {/* Deep Royal Maroon Side Gusset with Paper Fold */}
              <div
                aria-hidden="true"
                className="relative w-5 sm:w-6 border-y border-r border-[#E4B765]/60 bg-gradient-to-b from-[#4C0915] via-[#3E0711] to-[#260309]"
              >
                <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-[#230307]/65" />
              </div>
            </div>

            {/* Grounded Soft Floor Shadow Beneath Bag */}
            <div
              aria-hidden="true"
              className="mt-1 h-3.5 w-[170px] rounded-full"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(62,7,17,0.28) 0%, transparent 72%)',
              }}
            />
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
