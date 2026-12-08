import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { IMAGES, shadeOptions } from '../../data/mockData';
import { OrnateSectionHeading } from '../ui/RoyalOrnaments';
import { SilkImage } from '../ui/SilkImage';

interface WeaveAndShadeSectionProps {
  onOpenProduct: (catalogId: string) => void;
}

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

export const WeaveAndShadeSection: React.FC<WeaveAndShadeSectionProps> = ({
  onOpenProduct,
}) => {
  const [sliderPos, setSliderPos] = useState(48);
  const [isDragging, setIsDragging] = useState(false);
  const sliderContainerRef = useRef<HTMLDivElement>(null);

  const [selectedShadeIndex, setSelectedShadeIndex] = useState(0);
  const activeShade = shadeOptions[selectedShadeIndex];

  const updateSliderFromClientX = (clientX: number) => {
    const rect = sliderContainerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const rawPct = ((clientX - rect.left) / rect.width) * 100;
    setSliderPos(Math.max(8, Math.min(92, rawPct)));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    updateSliderFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateSliderFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDragging) {
      setIsDragging(false);
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  return (
    <section
      aria-labelledby="feel-weave-heading"
      className="bg-cream-royal w-full py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-10 lg:items-stretch">
          {/* LEFT COLUMN (6 cols): "Feel the Weave" Macro Drag Slider */}
          <div className="lg:col-span-6 flex flex-col justify-between rounded-2xl border border-[#DFC597] bg-[#FFFDF9] p-6 sm:p-8 shadow-[0_14px_34px_-22px_rgba(66,8,16,0.2)]">
            <OrnateSectionHeading
              id="feel-weave-heading"
              align="left"
              eyebrow="01 · Craftsmanship Up Close"
              title="Feel the Weave"
              subtitle="Slide the antique gold dial across the loom to compare unbleached mulberry warp-and-weft yarns with dense silver-core zari brocade."
            />

            <div className="mt-6 flex-1 flex flex-col">
              <div
                ref={sliderContainerRef}
                role="slider"
                tabIndex={0}
                aria-label="Compare raw mulberry silk threads with finished zari brocade weave"
                aria-valuemin={8}
                aria-valuemax={92}
                aria-valuenow={Math.round(sliderPos)}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowLeft') setSliderPos((p) => Math.max(8, p - 4));
                  if (e.key === 'ArrowRight') setSliderPos((p) => Math.min(92, p + 4));
                }}
                className="relative aspect-[4/3] w-full flex-1 min-h-[290px] sm:min-h-[360px] select-none overflow-hidden rounded-xl border border-[#D8A955]/85 bg-[#240307] cursor-ew-resize touch-none"
              >
                <img
                  src={IMAGES.macroZariWeave}
                  alt="Macro close-up of wine maroon and antique gold zari brocade weave"
                  referrerPolicy="no-referrer"
                  draggable={false}
                  className="absolute inset-0 h-full w-full object-cover"
                />

                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                >
                  <img
                    src={IMAGES.macroZariWeave}
                    alt="Raw unbleached silk warp and weft threads on pit loom"
                    referrerPolicy="no-referrer"
                    draggable={false}
                    className="h-full w-full object-cover grayscale contrast-[0.82] brightness-[1.48] sepia-[0.32]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 opacity-70 mix-blend-multiply"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(0deg, rgba(110,90,93,0.38) 0px, rgba(110,90,93,0.38) 1px, transparent 1px, transparent 5px), repeating-linear-gradient(90deg, rgba(145,120,96,0.34) 0px, rgba(145,120,96,0.34) 1px, transparent 1px, transparent 6px)',
                    }}
                  />
                  <div aria-hidden="true" className="absolute inset-0 bg-[#F3E7D8]/35" />
                </div>

                <div className="pointer-events-none absolute top-3.5 left-3.5 rounded-full bg-[#FFFDF9]/92 px-3 py-1 border border-[#D8A955]/60 text-[11px] font-semibold text-[#420810]">
                  Raw Mulberry Warp
                </div>
                <div className="pointer-events-none absolute top-3.5 right-3.5 rounded-full bg-[#420810]/92 px-3 py-1 border border-[#D8A955]/65 text-[11px] font-medium text-[#F5DC9B]">
                  Finished Zari Brocade
                </div>

                <div
                  aria-hidden="true"
                  style={{ left: `${sliderPos}%` }}
                  className="pointer-events-none absolute inset-y-0 -translate-x-1/2 flex flex-col items-center justify-center"
                >
                  <div className="h-full w-[2px] bg-[#E8C06C] shadow-[0_0_12px_rgba(232,192,108,0.6)]" />
                  <div className="bg-royal-gold absolute flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#420810] text-[#420810] shadow-lg">
                    <ChevronLeft className="h-3.5 w-3.5 -mr-0.5 stroke-[2.2]" />
                    <ChevronRight className="h-3.5 w-3.5 -ml-0.5 stroke-[2.2]" />
                  </div>
                </div>
              </div>

              <div className="mt-3.5 flex items-center justify-between text-xs text-[#6E4E52]">
                <span>3-Ply Mulberry Silk · 240 Picks / Inch</span>
                <span>Tested Silver-Core Gold Zari</span>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN (6 cols): "Choose Your Shade" */}
          <div className="lg:col-span-6 flex flex-col justify-between rounded-2xl border border-[#DFC597] bg-[#FFFDF9] p-6 sm:p-8 shadow-[0_14px_34px_-22px_rgba(66,8,16,0.2)]">
            <OrnateSectionHeading
              align="left"
              eyebrow="02 · Vat-Dyed Palette"
              title="Choose Your Shade"
              subtitle="Select a heritage dye bath to preview how light settles across our handwoven silks."
            />

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-stretch flex-1">
              <div className="sm:col-span-5 flex flex-row sm:flex-col gap-2.5 overflow-x-auto sm:overflow-visible no-scrollbar pb-1 sm:pb-0">
                {shadeOptions.map((shade, idx) => {
                  const isSelected = idx === selectedShadeIndex;
                  const isLightSwatch = shade.id === 'shade-ivory';
                  return (
                    <button
                      key={shade.id}
                      type="button"
                      onClick={() => setSelectedShadeIndex(idx)}
                      className={`group relative flex flex-1 min-w-[140px] sm:min-w-0 items-center justify-between rounded-xl px-4 py-3.5 text-left transition-all duration-300 border ${
                        isSelected
                          ? 'border-[#420810] shadow-md sm:translate-x-1'
                          : 'border-[#D8A955]/45 hover:border-[#420810]/60'
                      }`}
                      style={{
                        background: `linear-gradient(125deg, ${shade.hex} 0%, ${shade.deepHex} 100%)`,
                      }}
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-xl opacity-20"
                        style={{
                          backgroundImage:
                            'repeating-linear-gradient(90deg, rgba(255,255,255,0.25) 0px, rgba(255,255,255,0.25) 1px, transparent 1px, transparent 6px)',
                        }}
                      />

                      <div className="relative z-10">
                        <span
                          className={`block font-serif text-lg font-semibold leading-tight ${
                            isLightSwatch ? 'text-[#420810]' : 'text-[#FBF4EC]'
                          }`}
                        >
                          {shade.name}
                        </span>
                        <span
                          className={`mt-0.5 block text-[11px] ${
                            isLightSwatch ? 'text-[#420810]/75' : 'text-[#FBF4EC]/82'
                          }`}
                        >
                          {shade.sareeCount} weaves
                        </span>
                      </div>

                      <span
                        aria-hidden="true"
                        className={`relative z-10 h-5 w-1 rounded-full transition-opacity ${
                          isSelected ? 'opacity-100' : 'opacity-0'
                        }`}
                        style={{
                          backgroundColor: isLightSwatch ? '#420810' : '#F3D998',
                        }}
                      />
                    </button>
                  );
                })}
              </div>

              <div className="sm:col-span-7 flex flex-col rounded-xl border border-[#D8A955]/75 bg-[#FBF4EC] p-3.5">
                <div className="relative aspect-[3/4] sm:aspect-auto sm:flex-1 min-h-[270px] overflow-hidden rounded-lg border border-[#D8A955]/40">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeShade.id}
                      initial={{ opacity: 0, scale: 1.03 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.45, ease: LUXURY_EASE }}
                      className="absolute inset-0"
                    >
                      <SilkImage
                        src={activeShade.image}
                        alt={`${activeShade.name} heritage silk saree`}
                        fallbackGradient={`linear-gradient(155deg, ${activeShade.hex}, ${activeShade.deepHex})`}
                        imgClassName={activeShade.imageFilterClass}
                        objectPosition="center 22%"
                        className="h-full w-full"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#240307]/85 via-transparent to-transparent"
                      />
                      <div className="absolute bottom-4 left-4 right-4 text-[#FBF4EC]">
                        <p className="text-[11px] tracking-[0.14em] text-[#F3D998]">
                          {activeShade.sanskritSub}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#FBF4EC]/90">
                          {activeShade.description}
                        </p>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenProduct(activeShade.linkedCatalogId)}
                  className="mt-3.5 inline-flex w-full items-center justify-between rounded-full bg-[#420810] px-5 py-2.5 text-xs font-medium text-[#F5DC9B] transition-colors hover:bg-[#5E0E1A]"
                >
                  <span>Shop {activeShade.name} Sarees</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
