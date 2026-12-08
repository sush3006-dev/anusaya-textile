import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Check, ShoppingBag, X, ZoomIn, ZoomOut } from 'lucide-react';
import { catalogSarees, formatINR, styledLooks } from '../../data/mockData';
import type { CartItem, LookBreakdownItem, StyledLook } from '../../types/store';
import { OrnateSectionHeading } from '../ui/RoyalOrnaments';
import { SilkImage } from '../ui/SilkImage';

interface TryTheLookSectionProps {
  onAddToCart: (item: CartItem) => void;
  onOpenProduct: (catalogId: string) => void;
}

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

export const TryTheLookSection: React.FC<TryTheLookSectionProps> = ({
  onAddToCart,
  onOpenProduct,
}) => {
  const [selectedLook, setSelectedLook] = useState<StyledLook | null>(null);
  const [isZoomed, setIsZoomed] = useState(false);
  const [addedItemIds, setAddedItemIds] = useState<string[]>([]);

  const handleClose = () => {
    setSelectedLook(null);
    setIsZoomed(false);
  };

  const handleQuickAddItem = (look: StyledLook, item: LookBreakdownItem) => {
    if (!item.priceINR) return;
    const baseSaree =
      catalogSarees.find((s) => s.id === (item.catalogId || look.primaryCatalogId)) ||
      catalogSarees[0];

    onAddToCart({
      id: `${item.id}-${baseSaree.shadeName}`,
      catalogId: baseSaree.id,
      name: item.title,
      sku: item.sku || baseSaree.sku,
      weaveType:
        item.role === 'Unstitched Blouse Fabric'
          ? 'Unstitched Blouse Fabric'
          : baseSaree.weaveType,
      shadeName: baseSaree.shadeName,
      priceINR: item.priceINR,
      quantity: 1,
      image: look.image,
      imageFilterClass: look.imageFilterClass,
      fallbackGradient: look.fallbackGradient,
      isBlouseAddon: item.role === 'Unstitched Blouse Fabric',
    });

    setAddedItemIds((prev) => [...prev, item.id]);
    window.setTimeout(() => {
      setAddedItemIds((prev) => prev.filter((id) => id !== item.id));
    }, 1800);
  };

  return (
    <section
      aria-labelledby="try-look-heading"
      className="w-full bg-[#F4E9DC] py-20 lg:py-24 border-t border-[#D8A955]/45"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
        <OrnateSectionHeading
          id="try-look-heading"
          eyebrow="Curated Festive Lookbook"
          title="Try the Look"
          subtitle="Select any styled festive portrait to inspect the saree weave, unstitched blouse yardage, and our stylist’s drape guide."
        />

        <div className="mt-11 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {styledLooks.map((look) => (
            <button
              key={look.id}
              type="button"
              onClick={() => {
                setSelectedLook(look);
                setIsZoomed(false);
              }}
              className="group relative flex flex-col text-left rounded-2xl border border-[#DFC597] bg-[#FFFDF9] p-3 shadow-[0_12px_28px_-18px_rgba(66,8,16,0.2)] transition-all duration-300 hover:-translate-y-1 hover:border-[#C99642]"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl">
                <SilkImage
                  src={look.image}
                  alt={look.title}
                  fallbackGradient={look.fallbackGradient}
                  imgClassName={`${look.imageFilterClass || ''} group-hover:scale-[1.04]`}
                  objectPosition="center 15%"
                  className="h-full w-full"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#240307]/85 via-transparent to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 p-4 text-[#FBF4EC]">
                  <span className="text-[11px] tracking-[0.14em] text-[#F3D998]">
                    {look.occasion}
                  </span>
                  <h3 className="mt-1 font-serif text-2xl font-semibold leading-tight">
                    {look.title}
                  </h3>
                </div>
              </div>

              <div className="flex items-center justify-between px-1.5 pt-3.5 pb-1 text-xs">
                <span className="text-[#6E4E52]">{look.regionNote}</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#420810] whitespace-nowrap">
                  <span>Inspect Look</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Split-Screen "Try the Look" Modal */}
      <AnimatePresence>
        {selectedLook && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            onClick={handleClose}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#230307]/72 p-3 sm:p-6 backdrop-blur-[3px]"
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.4, ease: LUXURY_EASE }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={`Styled look breakdown for ${selectedLook.title}`}
              className="relative grid max-h-[92vh] w-full max-w-5xl grid-cols-1 overflow-y-auto lg:overflow-hidden rounded-2xl border-2 border-[#D8A955] bg-[#FFFDF9] lg:grid-cols-12 shadow-2xl"
            >
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close look breakdown"
                className="absolute top-4 right-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D8A955]/75 bg-[#FFFDF9]/95 text-[#420810] transition-colors hover:bg-[#420810] hover:text-[#F5DC9B]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="relative lg:col-span-6 bg-[#240307] min-h-[340px] sm:min-h-[460px] lg:min-h-[620px] overflow-hidden">
                <div
                  onClick={() => setIsZoomed((z) => !z)}
                  className={`h-full w-full transition-transform duration-700 ease-out ${
                    isZoomed ? 'scale-150 cursor-zoom-out' : 'scale-100 cursor-zoom-in'
                  }`}
                >
                  <SilkImage
                    src={selectedLook.image}
                    alt={selectedLook.title}
                    fallbackGradient={selectedLook.fallbackGradient}
                    imgClassName={selectedLook.imageFilterClass}
                    objectPosition="center 18%"
                    className="h-full w-full"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setIsZoomed((z) => !z)}
                  className="bg-royal-gold absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-[#31050A] shadow-md"
                >
                  {isZoomed ? (
                    <>
                      <ZoomOut className="h-3.5 w-3.5" />
                      <span>Reset View</span>
                    </>
                  ) : (
                    <>
                      <ZoomIn className="h-3.5 w-3.5" />
                      <span>Zoom Weave Detail</span>
                    </>
                  )}
                </button>
              </div>

              <div className="lg:col-span-6 flex flex-col justify-between p-6 sm:p-8 lg:max-h-[92vh] lg:overflow-y-auto">
                <div>
                  <p className="text-xs tracking-[0.16em] text-[#8B5E2A]">
                    {selectedLook.occasion} · {selectedLook.regionNote}
                  </p>
                  <h3 className="mt-1.5 font-serif text-3xl sm:text-4xl font-semibold text-[#420810]">
                    {selectedLook.title}
                  </h3>

                  <div className="mt-6 space-y-4">
                    {selectedLook.items.map((item) => {
                      const justAdded = addedItemIds.includes(item.id);
                      const isNote = item.role === 'Stylist Drape Note';

                      return (
                        <div
                          key={item.id}
                          className={`rounded-xl border p-4 sm:p-5 ${
                            isNote
                              ? 'border-[#D8A955]/65 bg-[#FBF4EC]'
                              : 'border-[#DFC597] bg-[#FFFDF9]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <span className="text-[11px] font-medium tracking-[0.12em] text-[#8B5E2A]">
                                {item.role}
                              </span>
                              <h4 className="mt-1 font-serif text-xl font-semibold text-[#420810]">
                                {item.title}
                              </h4>
                            </div>

                            {item.priceINR && (
                              <span className="tabular-price text-sm font-semibold text-[#420810] whitespace-nowrap">
                                {formatINR(item.priceINR)}
                              </span>
                            )}
                          </div>

                          <p className="mt-2 text-xs sm:text-[13px] leading-relaxed text-[#6E4E52]">
                            {item.detail}
                          </p>

                          {item.priceINR && (
                            <div className="mt-4 flex flex-wrap items-center gap-3">
                              <button
                                type="button"
                                onClick={() => handleQuickAddItem(selectedLook, item)}
                                className="inline-flex items-center gap-2 rounded-full bg-[#420810] px-4 py-2 text-xs font-medium text-[#F5DC9B] transition-colors hover:bg-[#5E0E1A] whitespace-nowrap"
                              >
                                {justAdded ? (
                                  <>
                                    <Check className="h-3.5 w-3.5" />
                                    <span>Added to Bag</span>
                                  </>
                                ) : (
                                  <>
                                    <ShoppingBag className="h-3.5 w-3.5" />
                                    <span>Add to Cart</span>
                                  </>
                                )}
                              </button>

                              {item.role === 'The Saree' && item.catalogId && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    handleClose();
                                    onOpenProduct(item.catalogId!);
                                  }}
                                  className="text-xs font-semibold text-[#420810] underline decoration-[#D8A955] underline-offset-4 hover:opacity-75"
                                >
                                  Full Saree Details
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#E6D2AE] pt-4 text-xs text-[#6E4E52]">
                  <span>Complete Styled Ensemble</span>
                  <span className="tabular-price text-base font-semibold text-[#420810]">
                    {formatINR(selectedLook.totalPriceINR)}
                  </span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
