import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, Heart, ShoppingCart } from 'lucide-react';
import { catalogSarees, curatedRailSarees, formatINR } from '../../data/mockData';
import type { CartItem, CatalogSaree, CuratedRailSaree } from '../../types/store';
import { CollectionLineIcon, OrnateSectionHeading } from '../ui/RoyalOrnaments';
import { SilkImage } from '../ui/SilkImage';

interface SignatureRailSectionProps {
  activeCategory: string | null;
  wishlistIds: string[];
  onClearCategory: () => void;
  onSelectCategory: (cat: string | null) => void;
  onOpenProduct: (catalogId: string) => void;
  onToggleWishlist: (catalogId: string) => void;
  onQuickAddToCart: (item: CartItem) => void;
}

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

const COLLECTION_CIRCLES: Array<{
  label: string;
  filter: string;
  icon: 'kanjivaram' | 'banarasi' | 'paithani' | 'organza' | 'softsilk' | 'cotton';
}> = [
  { label: 'Kanjivaram', filter: 'Kanjivaram', icon: 'kanjivaram' },
  { label: 'Banarasi', filter: 'Banarasi', icon: 'banarasi' },
  { label: 'Paithani', filter: 'Paithani', icon: 'paithani' },
  { label: 'Organza', filter: 'Organza', icon: 'organza' },
  { label: 'Soft Silk', filter: 'Soft Silk', icon: 'softsilk' },
  { label: 'Cotton', filter: 'Cotton', icon: 'cotton' },
];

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
  activeCategory,
  wishlistIds,
  onClearCategory,
  onSelectCategory,
  onOpenProduct,
  onToggleWishlist,
  onQuickAddToCart,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHoveringRail, setIsHoveringRail] = useState(false);
  const [addedIds, setAddedIds] = useState<string[]>([]);

  const activeRailSaree = curatedRailSarees[activeIndex];
  const isWishlisted = wishlistIds.includes(activeRailSaree.catalogId);

  const filteredCatalog: CatalogSaree[] =
    !activeCategory || activeCategory === 'All' || activeCategory === 'Our Story'
      ? catalogSarees
      : catalogSarees.filter(
          (item) =>
            item.categoryTag.toLowerCase() === activeCategory.toLowerCase() ||
            item.weaveType.toLowerCase().includes(activeCategory.toLowerCase()) ||
            (activeCategory === 'Bridal' && item.priceINR >= 24999)
        );

  const handleQuickAdd = (saree: CatalogSaree) => {
    onQuickAddToCart({
      id: `${saree.id}-${saree.shadeName}`,
      catalogId: saree.id,
      name: saree.name,
      sku: saree.sku,
      weaveType: saree.weaveType,
      shadeName: saree.shadeName,
      priceINR: saree.priceINR,
      quantity: 1,
      image: saree.image,
      imageFilterClass: saree.imageFilterClass,
      fallbackGradient: saree.fallbackGradient,
    });
    setAddedIds((prev) => [...prev, saree.id]);
    window.setTimeout(() => {
      setAddedIds((prev) => prev.filter((id) => id !== saree.id));
    }, 1500);
  };

  return (
    <section
      id="signature-rail"
      aria-labelledby="our-collections-heading"
      className="bg-cream-royal w-full pt-14 pb-20 lg:pt-18 lg:pb-24"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
        {/* 1. Circular Gold-Rimmed "Our Collections" Strip (Directly Echoes Reference Image) */}
        <div>
          <OrnateSectionHeading
            id="our-collections-heading"
            title="Our Collections"
          />

          <div className="mt-9 grid grid-cols-3 gap-y-6 gap-x-4 sm:grid-cols-6 max-w-4xl mx-auto">
            {COLLECTION_CIRCLES.map((col) => {
              const isSelected = activeCategory === col.filter;
              return (
                <button
                  key={col.label}
                  type="button"
                  onClick={() => {
                    onSelectCategory(isSelected ? null : col.filter);
                    const el = document.getElementById('collection-catalog');
                    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className="group flex flex-col items-center focus:outline-none"
                >
                  <div
                    className={`relative flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-full border-2 p-1.5 transition-all duration-300 ${
                      isSelected
                        ? 'border-[#420810] bg-[#420810]/5 shadow-[0_10px_24px_-10px_rgba(66,8,16,0.35)] -translate-y-1'
                        : 'border-[#C99642] bg-[#FFFDF9] shadow-[0_8px_20px_-14px_rgba(66,8,16,0.25)] group-hover:-translate-y-1 group-hover:border-[#420810]'
                    }`}
                  >
                    <div className="flex h-full w-full items-center justify-center rounded-full border border-[#D8A955]/55 bg-[#FFFDF9]">
                      <CollectionLineIcon kind={col.icon} className="h-10 w-10 sm:h-11 sm:w-11" />
                    </div>
                  </div>
                  <span
                    className={`mt-3 text-xs sm:text-[13.5px] font-medium tracking-[0.02em] transition-colors ${
                      isSelected
                        ? 'text-[#420810] font-semibold'
                        : 'text-[#4F262C] group-hover:text-[#420810]'
                    }`}
                  >
                    {col.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. "New Arrivals / Curated Saree Archive" (Reference Soft-Rounded Cards with Circular Maroon Cart Icon) */}
        <div id="collection-catalog" className="mt-16 pt-14 border-t border-[#D8A955]/35">
          <div className="relative flex flex-col items-center justify-center gap-4 sm:flex-row">
            <OrnateSectionHeading
              title={
                activeCategory && activeCategory !== 'All' && activeCategory !== 'Our Story'
                  ? `${activeCategory} Edit`
                  : 'New Arrivals'
              }
            />

            {activeCategory && activeCategory !== 'All' && activeCategory !== 'Our Story' ? (
              <button
                type="button"
                onClick={onClearCategory}
                className="sm:absolute sm:right-0 rounded-full bg-[#420810] px-5 py-2 text-xs font-medium tracking-[0.04em] text-[#F5DC9B] transition-colors hover:bg-[#5E0E1A] whitespace-nowrap"
              >
                View All Sarees
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('on-the-rail-rack');
                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="sm:absolute sm:right-0 rounded-full bg-[#420810] px-5 py-2 text-xs font-medium tracking-[0.04em] text-[#F5DC9B] transition-colors hover:bg-[#5E0E1A] whitespace-nowrap"
              >
                Explore Rail →
              </button>
            )}
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredCatalog.map((saree) => {
              const saved = wishlistIds.includes(saree.id);
              const isJustAdded = addedIds.includes(saree.id);

              return (
                <article
                  key={saree.id}
                  className="group flex flex-col rounded-2xl border border-[#DFC597]/80 bg-[#FFFDF9] p-3 shadow-[0_12px_28px_-18px_rgba(66,8,16,0.2)] transition-all duration-300 hover:-translate-y-1 hover:border-[#C99642] hover:shadow-[0_18px_36px_-16px_rgba(66,8,16,0.26)]"
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-[#F3E7D8]">
                    <button
                      type="button"
                      onClick={() => onOpenProduct(saree.id)}
                      className="block h-full w-full text-left"
                      aria-label={`View ${saree.name}`}
                    >
                      <SilkImage
                        src={saree.image}
                        alt={saree.name}
                        fallbackGradient={saree.fallbackGradient}
                        imgClassName={`${saree.imageFilterClass || ''} group-hover:scale-[1.04]`}
                        objectPosition="center 15%"
                        className="h-full w-full"
                      />
                    </button>

                    {/* Subtle Burnished Gold Corner Ribbon Tag matching Reference "NEW" */}
                    <span className="bg-royal-gold pointer-events-none absolute top-2.5 left-2.5 rounded px-2 py-0.5 text-[10px] font-semibold tracking-[0.08em] text-[#32050B] shadow-sm">
                      {saree.stockCount === 1 ? 'SINGLE LOOM' : 'NEW'}
                    </span>

                    <button
                      type="button"
                      onClick={() => onToggleWishlist(saree.id)}
                      aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
                      className="absolute top-2.5 right-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#FFFDF9]/92 text-[#420810] border border-[#D8A955]/50 transition-colors hover:bg-[#420810] hover:text-[#F5DC9B]"
                    >
                      <Heart className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  {/* Card Footer matching Reference Layout: Name + Price Left, Circular Maroon Cart Button Right */}
                  <div className="mt-3.5 flex flex-1 flex-col justify-between px-1 pb-1">
                    <div>
                      <p className="text-[11px] text-[#8B5E2A]">
                        {saree.weaveType} · {saree.shadeName}
                      </p>
                      <button
                        type="button"
                        onClick={() => onOpenProduct(saree.id)}
                        className="mt-0.5 text-left font-serif text-lg sm:text-[19px] font-semibold leading-snug text-[#420810] transition-colors hover:text-[#8B5E2A]"
                      >
                        {saree.name}
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between pt-2 border-t border-[#E6D2AE]/60">
                      <span className="tabular-price text-base font-semibold text-[#420810]">
                        {formatINR(saree.priceINR)}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleQuickAdd(saree)}
                        aria-label={`Quick add ${saree.name} to bag`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#420810] text-[#F5DC9B] shadow-sm transition-all duration-200 hover:scale-105 hover:bg-[#5E0E1A]"
                      >
                        {isJustAdded ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          <ShoppingCart className="h-4 w-4 stroke-[1.8]" />
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* 3. Interactive "On the Rail" Signature Brass Rack */}
        <div id="on-the-rail-rack" className="mt-22 pt-16 border-t border-[#D8A955]/35">
          <OrnateSectionHeading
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
