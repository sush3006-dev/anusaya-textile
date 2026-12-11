import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Heart } from 'lucide-react';
import { curatedRailSarees, formatINR } from '../../data/mockData';
import type { CuratedRailSaree } from '../../types/store';
import { OrnateSectionHeading } from '../ui/RoyalOrnaments';
import { SilkImage } from '../ui/SilkImage';

interface SignatureRailSectionProps {
  wishlistIds: string[];
  onOpenProduct: (catalogId: string) => void;
  onToggleWishlist: (catalogId: string) => void;
}

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

const HangingSareeSwatch: React.FC<{
  saree: CuratedRailSaree;
  isActive: boolean;
  isDimmed: boolean;
  onSelect: () => void;
}> = ({ saree, isActive, isDimmed, onSelect }) => {
  return (
    <motion.button
      type="button"
      onMouseEnter={onSelect}
      onFocus={onSelect}
      onClick={onSelect}
      aria-label={`Inspect ${saree.name} on the rail`}
      animate={{
        y: isActive ? -14 : 0,
        scale: isActive ? 1.04 : 0.98,
        opacity: isDimmed ? 0.65 : 1,
      }}
      transition={{ type: 'spring', stiffness: 260, damping: 24 }}
      className="group relative flex flex-col items-center snap-center shrink-0 w-[92px] sm:w-[100px] lg:w-full focus:outline-none"
    >
      {/* Antique Brass Hanger Clasp */}
      <div
        className={`relative z-20 h-3.5 w-8 rounded-t-md border-x border-t transition-colors duration-300 ${
          isActive
            ? 'border-[#D8A955] bg-[#420810]'
            : 'border-[#B68C3F]/70 bg-[#5C4332]'
        }`}
      />

      {/* Folded & Draped Silk Fabric Panel */}
      <div
        className={`relative w-full h-[265px] sm:h-[305px] lg:h-[345px] overflow-hidden rounded-b-lg border transition-all duration-300 ${
          isActive
            ? 'border-[#D8A955] shadow-[0_20px_38px_-14px_rgba(66,8,16,0.34)]'
            : 'border-[#420810]/15 shadow-sm'
        }`}
        style={{
          background: `linear-gradient(100deg, ${saree.fabricDeepHex} 0%, ${saree.fabricHex} 34%, ${saree.fabricHex} 66%, ${saree.fabricDeepHex} 100%)`,
        }}
      >
        {/* Vertical silk drape pleat highlights */}
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-45"
          style={{
            backgroundImage:
              'linear-gradient(90deg, rgba(255,255,255,0.02) 0%, rgba(255,255,255,0.18) 18%, rgba(0,0,0,0.18) 38%, rgba(255,255,255,0.12) 60%, rgba(0,0,0,0.22) 82%, rgba(255,255,255,0.06) 100%)',
          }}
        />

        {/* Delicate woven motif pattern across body */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-6 bottom-20 opacity-30"
          style={{
            backgroundImage:
              saree.motifStyle === 'stripes'
                ? `repeating-linear-gradient(180deg, ${saree.zariHex} 0px, ${saree.zariHex} 1px, transparent 1px, transparent 14px)`
                : saree.motifStyle === 'checks'
                  ? `repeating-linear-gradient(0deg, ${saree.zariHex} 0px, ${saree.zariHex} 1px, transparent 1px, transparent 18px), repeating-linear-gradient(90deg, ${saree.zariHex} 0px, ${saree.zariHex} 1px, transparent 1px, transparent 18px)`
                  : `radial-gradient(${saree.zariHex} 1.3px, transparent 1.3px)`,
            backgroundSize:
              saree.motifStyle === 'jaal' || saree.motifStyle === 'floral'
                ? '14px 14px'
                : '18px 22px',
          }}
        />

        {/* Woven Zari Selvedge Border on Right Edge */}
        <div
          aria-hidden="true"
          className="absolute inset-y-0 right-1.5 w-2.5 border-x opacity-85"
          style={{
            borderColor: saree.zariHex,
            background: `repeating-linear-gradient(0deg, ${saree.zariHex} 0px, ${saree.zariHex} 2px, transparent 2px, transparent 5px)`,
          }}
        />

        {/* Rich Woven Zari Pallu Band at Hem */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-20 border-t-2"
          style={{
            borderColor: saree.zariHex,
            background: `linear-gradient(180deg, ${saree.zariHex}44 0%, ${saree.fabricDeepHex}DD 32%, ${saree.zariHex}88 68%, ${saree.zariHex}CC 100%)`,
          }}
        >
          <div
            className="h-full w-full opacity-55"
            style={{
              backgroundImage: `repeating-linear-gradient(135deg, ${saree.zariHex} 0px, ${saree.zariHex} 1px, transparent 1px, transparent 6px)`,
            }}
          />
        </div>

        {/* Top Fold Shadow beneath the Rail */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-7 bg-gradient-to-b from-black/40 to-transparent"
        />
      </div>

      {/* Hand-knotted silk tassels below hem */}
      <div aria-hidden="true" className="flex w-[86%] justify-between px-1 pt-0.5">
        {[0, 1, 2, 3, 4, 5].map((t) => (
          <span
            key={t}
            className="h-2.5 w-[1.5px] opacity-65"
            style={{ backgroundColor: saree.zariHex }}
          />
        ))}
      </div>

      <span
        className={`mt-2 text-[11px] tracking-[0.03em] transition-colors whitespace-nowrap truncate max-w-full ${
          isActive ? 'font-semibold text-[#420810]' : 'text-[#6E4E52]'
        }`}
      >
        {saree.shadeName.split(' ')[0]}
      </span>
    </motion.button>
  );
};

export const SignatureRailSection: React.FC<SignatureRailSectionProps> = ({
  wishlistIds,
  onOpenProduct,
  onToggleWishlist,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHoveringRail, setIsHoveringRail] = useState(false);

  const activeRailSaree = curatedRailSarees[activeIndex];
  const isWishlisted = wishlistIds.includes(activeRailSaree.catalogId);

  return (
    <section
      id="signature-rail"
      aria-labelledby="on-the-brass-rail-heading"
      className="bg-cream-royal w-full pt-14 pb-20 lg:pt-18 lg:pb-24 border-t border-[#E5D9D0]"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
        {/* Interactive "On the Rail" Signature Brass Rack */}
        <div id="on-the-rail-rack">
          <OrnateSectionHeading
            id="on-the-brass-rail-heading"
            eyebrow="Atelier Selection · 08 Signature Looms"
            title="On the Brass Rail"
            subtitle="Glide across our curated antique-brass garment rail to lift each handwoven saree and inspect its loom origin, silk lustre, and edition count."
          />

          <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            {/* Left 8 Columns: Antique Brass Garment Rail */}
            <div
              className="relative lg:col-span-8 pt-6"
              onMouseEnter={() => setIsHoveringRail(true)}
              onMouseLeave={() => setIsHoveringRail(false)}
            >
              <div className="relative mb-1">
                <div className="flex items-center justify-between">
                  <div className="h-5 w-3.5 rounded-sm bg-[#2D050A] border border-[#D8A955]/80" />
                  <div
                    className="h-2.5 flex-1"
                    style={{
                      background:
                        'linear-gradient(180deg, #F6E0A2 0%, #D8A955 48%, #966A22 100%)',
                      boxShadow: '0 4px 14px rgba(66,8,16,0.22)',
                    }}
                  />
                  <div className="h-5 w-3.5 rounded-sm bg-[#2D050A] border border-[#D8A955]/80" />
                </div>
              </div>

              <div className="no-scrollbar flex lg:grid lg:grid-cols-8 gap-3 sm:gap-3.5 overflow-x-auto lg:overflow-visible snap-x snap-mandatory px-2 pt-3 pb-4 -mt-2">
                {curatedRailSarees.map((saree, idx) => (
                  <HangingSareeSwatch
                    key={saree.id}
                    saree={saree}
                    isActive={idx === activeIndex}
                    isDimmed={isHoveringRail && idx !== activeIndex}
                    onSelect={() => setActiveIndex(idx)}
                  />
                ))}
              </div>

              <div className="mt-2 flex items-center justify-between text-xs text-[#6E4E52]">
                <span className="hidden lg:inline">
                  Glide cursor along the brass rail to preview each handloom drape
                </span>
                <span className="lg:hidden">Swipe and tap any saree on the rail</span>
                <span className="tabular-price font-semibold text-[#420810]">
                  0{activeIndex + 1} / 0{curatedRailSarees.length}
                </span>
              </div>
            </div>

            {/* Right 4 Columns: Rounded Warm Cream Preview Card Bordered in Burnished Gold */}
            <div className="lg:col-span-4">
              <div className="rounded-2xl border border-[#D8A955]/85 bg-[#FFFDF9] p-5 sm:p-6 shadow-[0_18px_40px_-20px_rgba(66,8,16,0.22)]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeRailSaree.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.35, ease: LUXURY_EASE }}
                  >
                    <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl border border-[#D8A955]/40">
                      <SilkImage
                        src={activeRailSaree.image}
                        alt={activeRailSaree.name}
                        fallbackGradient={activeRailSaree.fallbackGradient}
                        imgClassName={activeRailSaree.imageFilterClass}
                        objectPosition="center 18%"
                        className="h-full w-full"
                      />
                      <button
                        type="button"
                        onClick={() => onToggleWishlist(activeRailSaree.catalogId)}
                        aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                        className="absolute top-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#FFFDF9]/92 text-[#420810] border border-[#D8A955]/60 transition-colors hover:bg-[#420810] hover:text-[#F5DC9B]"
                      >
                        <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
                      </button>
                    </div>

                    <div className="mt-5">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#8B5E2A]">
                        <span>{activeRailSaree.weaveOrigin}</span>
                        <span className="font-semibold text-[#420810]">
                          {activeRailSaree.stockNote}
                        </span>
                      </div>

                      <h3 className="mt-1.5 font-serif text-2xl font-semibold leading-tight text-[#420810]">
                        {activeRailSaree.name}
                      </h3>

                      <p className="mt-1 text-xs leading-relaxed text-[#6E4E52]">
                        {activeRailSaree.shortNote}
                      </p>

                      <div className="mt-5 flex items-center justify-between border-t border-[#E6D2AE] pt-4">
                        <div>
                          <span className="block text-[11px] text-[#6E4E52]">Inclusive of taxes</span>
                          <span className="tabular-price text-lg font-semibold text-[#420810]">
                            {formatINR(activeRailSaree.priceINR)}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => onOpenProduct(activeRailSaree.catalogId)}
                          className="inline-flex items-center gap-2 rounded-full bg-[#420810] px-5 py-2.5 text-xs font-medium tracking-[0.04em] text-[#F5DC9B] whitespace-nowrap shrink-0 transition-colors hover:bg-[#5E0E1A]"
                        >
                          <span>View Saree</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
