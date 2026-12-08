import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { bridalEditSarees, formatINR } from '../../data/mockData';
import {
  DamaskCornerFlourish,
  GoldSilkRibbonWave,
  OrnateSectionHeading,
} from '../ui/RoyalOrnaments';
import { SilkImage } from '../ui/SilkImage';

interface BridalEditSectionProps {
  onOpenProduct: (catalogId: string) => void;
}

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

export const BridalEditSection: React.FC<BridalEditSectionProps> = ({
  onOpenProduct,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const total = bridalEditSarees.length;

  const handlePrev = () => setActiveIndex((prev) => (prev - 1 + total) % total);
  const handleNext = () => setActiveIndex((prev) => (prev + 1) % total);

  const getRelativeOffset = (index: number) => {
    let diff = index - activeIndex;
    if (diff > Math.floor(total / 2)) diff -= total;
    if (diff < -Math.floor(total / 2)) diff += total;
    return diff;
  };

  const activeBridal = bridalEditSarees[activeIndex];

  return (
    <section
      id="bridal-edit"
      aria-labelledby="bridal-edit-heading"
      className="bg-velvet-maroon relative w-full overflow-hidden border-y-2 border-[#D8A955]/70 pt-20 pb-24 lg:pt-24 lg:pb-28 text-[#FBF4EC]"
    >
      <DamaskCornerFlourish className="absolute -left-6 top-0 h-52 w-52 opacity-70" />
      <DamaskCornerFlourish className="absolute -right-6 top-0 h-52 w-52 -scale-x-100 opacity-70" />

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
        <div className="flex flex-col items-center gap-6">
          <OrnateSectionHeading
            id="bridal-edit-heading"
            dark
            eyebrow="Trousseau Archive · 01 — 05"
            title="The Bridal Edit"
            subtitle="One-of-a-kind bridal Banarasi, Kanjivaram, and Yeola Paithani weaves reserved for sacred ceremonies."
          />

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous bridal saree"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#D8A955]/70 bg-[#2A0409]/70 text-[#F3D998] transition-colors hover:bg-royal-gold hover:text-[#31050A]"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <span className="tabular-price font-serif text-lg tracking-[0.16em] text-[#F3D998]">
              {activeBridal.indexLabel} / 0{total}
            </span>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next bridal saree"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#D8A955]/70 bg-[#2A0409]/70 text-[#F3D998] transition-colors hover:bg-royal-gold hover:text-[#31050A]"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Interactive 5-Card Center-Focus Coverflow Stage */}
        <div className="relative mt-10 h-[460px] sm:h-[520px] lg:h-[550px] flex items-center justify-center">
          {bridalEditSarees.map((item, idx) => {
            const offset = getRelativeOffset(idx);
            const isCenter = offset === 0;
            const absOffset = Math.abs(offset);

            const translateX =
              offset === 0
                ? '0%'
                : offset === -1
                  ? '-82%'
                  : offset === 1
                    ? '82%'
                    : offset < -1
                      ? '-148%'
                      : '148%';

            const scale = isCenter ? 1 : absOffset === 1 ? 0.82 : 0.68;
            const opacity = isCenter ? 1 : absOffset === 1 ? 0.58 : 0.24;
            const zIndex = 30 - absOffset * 10;

            return (
              <motion.div
                key={item.id}
                animate={{
                  x: translateX,
                  scale,
                  opacity,
                }}
                transition={{ duration: 0.65, ease: LUXURY_EASE }}
                style={{ zIndex }}
                className="absolute w-[258px] sm:w-[318px] lg:w-[350px]"
              >
                <div
                  onClick={() =>
                    isCenter ? onOpenProduct(item.catalogId) : setActiveIndex(idx)
                  }
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      if (isCenter) onOpenProduct(item.catalogId);
                      else setActiveIndex(idx);
                    }
                  }}
                  className={`group cursor-pointer overflow-hidden rounded-2xl border-2 transition-colors duration-300 bg-[#240307] ${
                    isCenter
                      ? 'border-[#E4B765] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.72)]'
                      : 'border-[#D8A955]/35 hover:border-[#D8A955]/75'
                  }`}
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden">
                    <SilkImage
                      src={item.image}
                      alt={item.name}
                      fallbackGradient={item.fallbackGradient}
                      imgClassName={`${item.imageFilterClass || ''} ${
                        isCenter ? 'group-hover:scale-[1.03]' : ''
                      }`}
                      objectPosition="center 15%"
                      className="h-full w-full"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#210206]/92 via-transparent to-[#210206]/25"
                    />
                    <span className="tabular-price absolute top-4 left-4 font-serif text-xl font-semibold tracking-[0.14em] text-[#F3D998]">
                      {item.indexLabel}
                    </span>
                    <span className="bg-royal-gold absolute top-4 right-4 rounded-full px-2.5 py-0.5 text-[10px] font-semibold text-[#31050A]">
                      {item.editionNote}
                    </span>

                    <div className="absolute inset-x-0 bottom-0 p-5">
                      <p className="text-[11px] tracking-[0.12em] text-[#F3D998]">
                        {item.weave}
                      </p>
                      <h3 className="mt-1 font-serif text-2xl font-semibold text-[#FBF4EC]">
                        {item.name}
                      </h3>
                      <div className="mt-3 flex items-center justify-between border-t border-[#D8A955]/35 pt-3">
                        <span className="tabular-price text-sm font-semibold text-[#FBF4EC]">
                          {formatINR(item.priceINR)}
                        </span>
                        <span className="text-xs font-semibold tracking-[0.04em] text-[#F3D998]">
                          {isCenter ? 'Inspect Saree →' : 'Focus'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-7 flex items-center justify-center gap-3">
          {bridalEditSarees.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Select Bridal Edit ${item.indexLabel}`}
              className={`h-[3px] rounded-full transition-all duration-300 ${
                idx === activeIndex ? 'w-12 bg-royal-gold' : 'w-5 bg-[#D8A955]/35 hover:bg-[#D8A955]/65'
              }`}
            />
          ))}
        </div>
      </div>

      <GoldSilkRibbonWave className="absolute inset-x-0 bottom-0 h-12 sm:h-16" />
    </section>
  );
};
