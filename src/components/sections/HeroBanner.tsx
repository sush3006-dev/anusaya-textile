import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Play } from 'lucide-react';
import { IMAGES } from '../../data/mockData';
import {
  DamaskCornerFlourish,
  GoldSilkRibbonWave,
  RoyalCrownFlourish,
} from '../ui/RoyalOrnaments';
import { SilkImage } from '../ui/SilkImage';

interface HeroBannerProps {
  onExploreClick: () => void;
  onWatchDrapeClick: () => void;
}

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

export const HeroBanner: React.FC<HeroBannerProps> = ({
  onExploreClick,
  onWatchDrapeClick,
}) => {
  return (
    <section
      aria-label="Anusaya Textile Heritage Campaign"
      className="bg-velvet-maroon relative w-full overflow-hidden border-b-2 border-[#D8A955]/70"
    >
      {/* Ornate Damask Floral Corner Scrollwork matching reference banner */}
      <DamaskCornerFlourish className="absolute -left-6 top-0 h-56 w-56 sm:h-72 sm:w-72 opacity-80" />
      <DamaskCornerFlourish className="absolute -right-6 top-4 h-56 w-56 sm:h-72 sm:w-72 -scale-x-100 opacity-80" />

      {/* Subtle Ambient Gold Radial Glow behind Editorial Portrait */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[8%] top-1/2 -translate-y-1/2 h-[420px] w-[420px] rounded-full bg-[#D8A955]/14 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 pt-12 pb-20 sm:px-8 lg:px-12 lg:pt-14 lg:pb-24">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Left Column (7 cols): Ornate Gold Flourish + Metallic Gold Serif Display + Burnished Gold CTA */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: LUXURY_EASE }}
            className="lg:col-span-7 flex flex-col items-center text-center lg:items-start lg:text-left"
          >
            <RoyalCrownFlourish className="mb-4 h-7 w-44 sm:w-52" />

            <h1 className="royal-gold-text font-serif text-4xl sm:text-6xl lg:text-[66px] font-semibold leading-[1.06] tracking-[-0.01em] drop-shadow-[0_4px_18px_rgba(0,0,0,0.35)]">
              Woven in Heritage.
              <br />
              <span className="italic font-medium">Draped for Now.</span>
            </h1>

            {/* Subtitle with Signature Gold Dot Separators */}
            <p className="mt-5 flex flex-wrap items-center justify-center lg:justify-start gap-x-3 gap-y-1 text-sm sm:text-[15px] font-normal tracking-[0.03em] text-[#FBF4EC]/92">
              <span>Pure Mulberry Silk</span>
              <span aria-hidden="true" className="text-[#E8C06C]">•</span>
              <span>Single-Loom Editions</span>
              <span aria-hidden="true" className="text-[#E8C06C]">•</span>
              <span>Silk Mark Certified</span>
            </p>

            <p className="mt-3 max-w-lg text-xs sm:text-sm leading-relaxed text-[#FBF4EC]/75">
              Heirloom Kanjivaram, Banarasi Kadwa, and Yeola Paithani drapes handwoven in antique zari for weddings and timeless celebrations.
            </p>

            {/* Primary Metallic Gold Pill CTA + Secondary Outlined Gold Pill CTA */}
            <div className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-4">
              <button
                type="button"
                onClick={onExploreClick}
                className="bg-royal-gold inline-flex items-center gap-3 rounded-full px-7 py-3.5 text-sm font-semibold tracking-[0.04em] text-[#31050A] shadow-[0_12px_28px_-10px_rgba(0,0,0,0.6)] whitespace-nowrap shrink-0 transition-transform duration-300 hover:-translate-y-0.5"
              >
                <span>Explore Collection</span>
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#3E0710] text-[#F5DC9B]">
                  <ArrowRight className="h-3.5 w-3.5 stroke-[2]" />
                </span>
              </button>

              <button
                type="button"
                onClick={onWatchDrapeClick}
                className="inline-flex items-center gap-2.5 rounded-full border border-[#E4B765]/75 bg-[#2A0409]/55 px-6 py-3.5 text-sm font-medium tracking-[0.03em] text-[#F6E2AE] whitespace-nowrap shrink-0 backdrop-blur-[2px] transition-colors duration-300 hover:border-[#F5DC9B] hover:bg-[#420810]"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Watch Drape</span>
              </button>
            </div>
          </motion.div>

          {/* Right Column (5 cols): Regal Saree Editorial Portrait Framed with Gold Arch & Vignette */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: LUXURY_EASE }}
            className="lg:col-span-5 flex justify-center lg:justify-end"
          >
            <div className="relative w-full max-w-[390px] lg:max-w-[440px]">
              {/* Double Ornamental Gold Arch Frame */}
              <div className="relative overflow-hidden rounded-t-[180px] rounded-b-2xl border border-[#E4B765]/75 bg-[#240307] p-2 shadow-[0_28px_60px_-20px_rgba(0,0,0,0.75)]">
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-t-[170px] rounded-b-xl">
                  <SilkImage
                    src={IMAGES.crimsonBanarasi}
                    alt="Indian heritage luxury maroon and gold zari Banarasi silk saree"
                    fallbackGradient="linear-gradient(155deg, #6E131E 0%, #3E0710 60%, #1F0206 100%)"
                    loading="eager"
                    objectPosition="center 12%"
                    imgClassName="brightness-[0.96] contrast-[1.04]"
                    className="h-full w-full"
                  />
                  {/* Soft Velvet Maroon Bottom Vignette */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#240307]/85 via-transparent to-transparent"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-center">
                    <span className="block text-[11px] tracking-[0.18em] text-[#F3D998]">
                      FEATURED BRIDAL HEIRLOOM
                    </span>
                    <span className="mt-0.5 block font-serif text-xl font-medium text-[#FBF4EC]">
                      Kashi Kadwa Jaal Banarasi
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Sweeping Curved Gold Silk Ribbon Wave at Bottom of Hero (Reference Signature Motif) */}
      <GoldSilkRibbonWave className="absolute inset-x-0 bottom-0 h-14 sm:h-20 lg:h-24" />
    </section>
  );
};
