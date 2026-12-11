import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, type PanInfo } from 'motion/react';
import {
  ArrowLeft,
  ArrowUp,
  Check,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  ShoppingBag,
} from 'lucide-react';
import { formatINR } from '../../data/mockData';
import {
  TRY_THE_LOOK_MOODS,
  tryTheLookByMood,
  type CuratedMoodLook,
  type LookHotspot,
  type MoodSlug,
} from '../../data/tryTheLookData';
import type { CartItem } from '../../types/store';

interface TryTheLookSectionProps {
  activeMood: MoodSlug;
  transitionTick: number;
  onAddItemsToCart: (items: CartItem[]) => void;
  onChangeMoodClick: () => void;
}

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

function getCircularOffset(index: number, activeIndex: number, total: number): number {
  let diff = index - activeIndex;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

interface CutoutFigureProps {
  look: CuratedMoodLook;
  imageSrc: string;
  hasError: boolean;
  onError: () => void;
  className?: string;
}

const CutoutFigure: React.FC<CutoutFigureProps> = ({
  look,
  imageSrc,
  hasError,
  onError,
  className = '',
}) => {
  if (!hasError) {
    return (
      <img
        src={imageSrc}
        alt={`${look.title} — ${look.weaveType}`}
        draggable={false}
        onError={onError}
        className={`h-full w-full object-contain object-bottom mix-blend-multiply select-none ${className}`}
      />
    );
  }

  // Graceful editorial fallback silhouette until mood cutout images are added
  return (
    <div
      className={`relative mx-auto flex h-[92%] w-[72%] flex-col justify-between overflow-hidden rounded-t-[999px] border border-[#E4B765]/55 p-5 text-[#F9F1E9] shadow-lg ${className}`}
      style={{ backgroundImage: look.fallbackGradient }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'repeating-linear-gradient(135deg, rgba(228,183,101,0.4) 0px, rgba(228,183,101,0.4) 1px, transparent 1px, transparent 16px)',
        }}
      />
      <svg
        viewBox="0 0 240 320"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-8 mx-auto h-[72%] w-auto opacity-30"
      >
        <path
          d="M120 26 C134 26 142 36 142 48 C142 60 134 68 120 68 C106 68 98 60 98 48 C98 36 106 26 120 26 Z"
          stroke="#E4B765"
          strokeWidth="1.2"
        />
        <path
          d="M84 94 C98 80 142 80 156 94 L172 178 C154 218 142 260 146 306 L94 306 C98 258 88 214 68 178 Z"
          stroke="#E4B765"
          strokeWidth="1.3"
        />
      </svg>

      <div className="relative z-10 flex items-center justify-between pt-2">
        <span className="rounded-full border border-[#E4B765]/55 bg-[#3E0711]/75 px-2.5 py-0.5 font-sans text-[10px] uppercase tracking-[0.18em] text-[#E4B765]">
          Look {String(look.lookNumber).padStart(2, '0')}
        </span>
      </div>

      <div className="relative z-10 mt-auto border-t border-[#E4B765]/35 pt-3 text-left">
        <span className="block font-sans text-[10px] uppercase tracking-[0.18em] text-[#E4B765]">
          {look.weaveType}
        </span>
        <p className="mt-1 font-serif text-lg leading-tight text-[#F9F1E9]">
          {look.title}
        </p>
      </div>
    </div>
  );
};

export const TryTheLookSection: React.FC<TryTheLookSectionProps> = ({
  activeMood,
  transitionTick,
  onAddItemsToCart,
  onChangeMoodClick,
}) => {
  const [activeLookIndex, setActiveLookIndex] = useState(0);
  const [inspecting, setInspecting] = useState(false);
  const [activeHotspot, setActiveHotspot] = useState<number | null>(null);
  const [checkedNumbers, setCheckedNumbers] = useState<number[]>([1, 2, 3, 4]);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [failedThumbs, setFailedThumbs] = useState<Record<string, boolean>>({});
  const [addedFeedback, setAddedFeedback] = useState(false);

  // 360° interactive turntable state (Mode 2)
  const [rotationDeg, setRotationDeg] = useState(0);
  const [angleFrameIndex, setAngleFrameIndex] = useState(0);
  const [isDraggingTurntable, setIsDraggingTurntable] = useState(false);
  const dragOriginRef = useRef<{
    x: number;
    startDeg: number;
    startFrame: number;
    moved: boolean;
  } | null>(null);

  const moodMeta = TRY_THE_LOOK_MOODS[activeMood];
  const looks = tryTheLookByMood[activeMood];
  const activeLook = looks[activeLookIndex] || looks[0];

  // Reset carousel to Look #1 & close inspector when mood changes
  useEffect(() => {
    setActiveLookIndex(0);
    setInspecting(false);
    setActiveHotspot(null);
    setCheckedNumbers([1, 2, 3, 4]);
    setRotationDeg(0);
    setAngleFrameIndex(0);
    setAddedFeedback(false);
  }, [activeMood, transitionTick]);

  // Reset selections and rotation when switching between looks
  useEffect(() => {
    setCheckedNumbers([1, 2, 3, 4]);
    setActiveHotspot(null);
    setRotationDeg(0);
    setAngleFrameIndex(0);
  }, [activeLook.id]);

  const selectedHotspots = useMemo(
    () => activeLook.hotspots.filter((spot) => checkedNumbers.includes(spot.number)),
    [activeLook, checkedNumbers]
  );

  const selectedTotalPrice = useMemo(
    () => selectedHotspots.reduce((sum, spot) => sum + spot.price, 0),
    [selectedHotspots]
  );

  const goToPrevLook = () => {
    setActiveLookIndex((prev) => (prev - 1 + looks.length) % looks.length);
  };

  const goToNextLook = () => {
    setActiveLookIndex((prev) => (prev + 1) % looks.length);
  };

  const handleCarouselPanEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (info.offset.x < -45) {
      goToNextLook();
    } else if (info.offset.x > 45) {
      goToPrevLook();
    }
  };

  const togglePieceChecked = (num: number) => {
    setCheckedNumbers((prev) =>
      prev.includes(num) ? prev.filter((n) => n !== num) : [...prev, num]
    );
  };

  const handleTurntablePointerDown = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    if ((event.target as HTMLElement).closest('button')) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDraggingTurntable(true);
    dragOriginRef.current = {
      x: event.clientX,
      startDeg: rotationDeg,
      startFrame: angleFrameIndex,
      moved: false,
    };
  };

  const handleTurntablePointerMove = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    const origin = dragOriginRef.current;
    if (!origin) return;
    const dx = event.clientX - origin.x;
    if (Math.abs(dx) > 5) {
      origin.moved = true;
    }

    const angles = activeLook.angles;
    if (angles && angles.length > 1) {
      const frameStep = Math.round(dx / 18);
      const nextFrame =
        (((origin.startFrame + frameStep) % angles.length) + angles.length) %
        angles.length;
      setAngleFrameIndex(nextFrame);
      setRotationDeg(0);
    } else {
      const nextDeg = Math.max(-35, Math.min(35, origin.startDeg + dx * 0.28));
      setRotationDeg(nextDeg);
    }
  };

  const handleTurntablePointerUp = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    const origin = dragOriginRef.current;
    dragOriginRef.current = null;
    setIsDraggingTurntable(false);

    // Snap cleanly back to front-view pins if released very close to center
    if (origin && !origin.moved && Math.abs(rotationDeg) > 6) {
      setRotationDeg(0);
      setAngleFrameIndex(0);
    }
  };

  const handleAddSelectedToBag = () => {
    if (selectedHotspots.length === 0) return;

    const items: CartItem[] = selectedHotspots.map((spot) => ({
      id: `${activeLook.id}-piece-${spot.number}`,
      catalogId: 'kanjivaram-devayani-maroon',
      name: spot.name,
      sku: `ATL-${activeLook.moodSlug.slice(0, 3).toUpperCase()}-${activeLook.lookNumber}${spot.number}`,
      weaveType:
        spot.category === 'Saree' ? activeLook.weaveType : spot.category,
      shadeName: moodMeta.title,
      priceINR: spot.price,
      quantity: 1,
      image: failedImages[activeLook.modelImage]
        ? spot.thumbnail
        : activeLook.modelImage,
      fallbackGradient: activeLook.fallbackGradient,
      isBlouseAddon: spot.category === 'Blouse',
    }));

    onAddItemsToCart(items);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  const activeInspectorImage =
    activeLook.angles && activeLook.angles.length > 1
      ? activeLook.angles[angleFrameIndex] || activeLook.modelImage
      : activeLook.modelImage;

  const isFrontView =
    Math.abs(rotationDeg) <= 6 &&
    (!activeLook.angles || activeLook.angles.length <= 1 || angleFrameIndex === 0);

  return (
    <section
      id="try-the-look"
      aria-labelledby="try-look-heading"
      className="scroll-mt-24 relative w-full overflow-hidden border-t border-[#E4B765]/30 bg-[#F9F1E9] py-16 md:py-24 px-6 md:px-12 lg:px-16"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Persistent Two-Column Layout: 68% Left Stage / 32% Right Card */}
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:gap-10">
          {/* LEFT STAGE (68% width) */}
          <div className="w-full lg:w-[68%]">
            {/* Top-Left Dynamic Header */}
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <AnimatePresence mode="wait">
                {!inspecting ? (
                  <motion.div
                    key={`header-carousel-${activeMood}-${transitionTick}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.35, ease: LUXURY_EASE }}
                  >
                    <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#3E0711]">
                      STYLED HEAD TO TOE
                    </p>
                    <h2
                      id="try-look-heading"
                      className="mt-1.5 font-serif text-[38px] sm:text-[42px] lg:text-[48px] font-normal leading-[1.06] text-[#1C1917]"
                    >
                      Try the{' '}
                      <span className="italic text-[#3E0711]">Look.</span>
                    </h2>
                    <p className="mt-2 font-sans text-sm text-[#57534E]">
                      Ten looks, styled head to toe. Tap a look to see the pieces.
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key={`header-inspector-${activeLook.id}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.35, ease: LUXURY_EASE }}
                  >
                    <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#3E0711]">
                      STYLED HEAD TO TOE
                    </p>
                    <h2
                      id="try-look-heading"
                      className="mt-1.5 font-serif text-[32px] sm:text-[38px] lg:text-[44px] font-normal leading-[1.08] text-[#1C1917]"
                    >
                      {activeLook.title}
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setInspecting(false);
                        setRotationDeg(0);
                        setAngleFrameIndex(0);
                      }}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#E4B765]/70 bg-white px-4 py-1.5 font-sans text-[11px] font-medium text-[#3E0711] shadow-xs transition-colors hover:border-[#3E0711] hover:bg-[#3E0711] hover:text-[#F9F1E9] cursor-pointer"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>Back to all looks</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Active Mood Context Pill + Change Mood Scroll Link */}
              <div className="flex flex-wrap items-center gap-3 self-start sm:self-end">
                <motion.span
                  key={`mood-badge-${activeMood}-${transitionTick}`}
                  initial={{ scale: 0.96, opacity: 0.7 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.4, ease: LUXURY_EASE }}
                  className="inline-flex items-center gap-2 rounded-full border border-[#E4B765]/65 bg-white px-3.5 py-1.5 font-sans text-[10px] font-semibold uppercase tracking-[0.16em] text-[#3E0711] shadow-xs"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E4B765]" />
                  <span>{moodMeta.title}</span>
                </motion.span>
                <button
                  type="button"
                  onClick={onChangeMoodClick}
                  className="inline-flex items-center gap-1 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[#3E0711]/80 underline decoration-[#E4B765] underline-offset-4 transition-colors hover:text-[#3E0711] cursor-pointer"
                >
                  <span>Change Mood</span>
                  <ArrowUp className="h-3 w-3" />
                </button>
              </div>
            </div>

            {/* Stage Viewport: Mode 1 (5-Figure Depth Carousel) vs Mode 2 (Single-Figure Inspector & 360°) */}
            <AnimatePresence mode="wait">
              {!inspecting ? (
                <motion.div
                  key={`stage-carousel-${activeMood}-${transitionTick}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.4, ease: LUXURY_EASE }}
                  className="relative"
                >
                  <motion.div
                    onPanEnd={handleCarouselPanEnd}
                    className="relative flex h-[430px] sm:h-[510px] lg:h-[560px] w-full items-center justify-center overflow-hidden select-none touch-pan-y"
                  >
                    {looks.map((look, index) => {
                      const offset = getCircularOffset(
                        index,
                        activeLookIndex,
                        looks.length
                      );
                      const absOffset = Math.abs(offset);
                      if (absOffset > 2) return null;

                      const isCenter = offset === 0;
                      const scale =
                        offset === 0 ? 1 : absOffset === 1 ? 0.84 : 0.66;
                      const opacity =
                        offset === 0 ? 1 : absOffset === 1 ? 0.92 : 0.65;
                      const zIndex =
                        offset === 0 ? 30 : absOffset === 1 ? 20 : 10;
                      const blurValue = absOffset === 2 ? 'blur(2.5px)' : 'blur(0px)';

                      const translateX =
                        offset === 0
                          ? '0%'
                          : offset === -1
                            ? '-54%'
                            : offset === 1
                              ? '54%'
                              : offset === -2
                                ? '-96%'
                                : '96%';

                      return (
                        <motion.div
                          key={look.id}
                          initial={false}
                          animate={{
                            x: translateX,
                            scale,
                            opacity,
                          }}
                          transition={{
                            duration: 0.5,
                            ease: LUXURY_EASE,
                          }}
                          style={{ zIndex, filter: blurValue }}
                          className="absolute bottom-4 flex h-[390px] sm:h-[470px] lg:h-[520px] w-[240px] sm:w-[290px] lg:w-[330px] flex-col items-center justify-end"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              if (isCenter) {
                                setInspecting(true);
                              } else {
                                setActiveLookIndex(index);
                              }
                            }}
                            aria-label={
                              isCenter
                                ? `Tap to inspect pieces in ${look.title}`
                                : `View ${look.title}`
                            }
                            className="group relative flex h-full w-full items-end justify-center focus:outline-none cursor-pointer"
                          >
                            {/* Soft Radial Ellipse Floor Shadow */}
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute -bottom-1 left-1/2 h-6 w-[74%] -translate-x-1/2 rounded-full"
                              style={{
                                background:
                                  'radial-gradient(ellipse at center, rgba(62,7,17,0.24) 0%, rgba(62,7,17,0.08) 48%, transparent 74%)',
                              }}
                            />

                            <CutoutFigure
                              look={look}
                              imageSrc={look.modelImage}
                              hasError={Boolean(failedImages[look.modelImage])}
                              onError={() =>
                                setFailedImages((prev) => ({
                                  ...prev,
                                  [look.modelImage]: true,
                                }))
                              }
                              className="relative z-10 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]"
                            />

                            {/* Subtle Hover Tooltip on Center Hero Figure */}
                            {isCenter && (
                              <span className="pointer-events-none absolute bottom-5 left-1/2 z-20 -translate-x-1/2 rounded-full border border-[#E4B765]/70 bg-[#3E0711]/90 px-3.5 py-1.5 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-[#F9F1E9] opacity-90 shadow-lg backdrop-blur-xs transition-all duration-300 group-hover:opacity-100 group-hover:-translate-y-0.5 whitespace-nowrap">
                                Tap to inspect pieces
                              </span>
                            )}
                          </button>
                        </motion.div>
                      );
                    })}

                    {/* Minimal Left / Right Chevrons */}
                    <button
                      type="button"
                      onClick={goToPrevLook}
                      aria-label="Previous look"
                      className="absolute left-1 sm:left-3 z-40 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E4B765]/70 bg-white/90 text-[#3E0711] shadow-md backdrop-blur-xs transition-colors hover:bg-[#3E0711] hover:text-[#E4B765] cursor-pointer"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>

                    <button
                      type="button"
                      onClick={goToNextLook}
                      aria-label="Next look"
                      className="absolute right-1 sm:right-3 z-40 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E4B765]/70 bg-white/90 text-[#3E0711] shadow-md backdrop-blur-xs transition-colors hover:bg-[#3E0711] hover:text-[#E4B765] cursor-pointer"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </motion.div>

                  {/* Bottom Look Counter */}
                  <div className="mt-2 flex items-center justify-center gap-3">
                    <span className="tabular-price font-sans text-xs font-medium tracking-[0.14em] text-[#57534E]">
                      {activeLookIndex + 1} / {looks.length}
                    </span>
                  </div>
                </motion.div>
              ) : (
                /* MODE 2: Single-Figure Hotspot Inspector & 360° Drag-to-Rotate Turntable */
                <motion.div
                  key={`stage-inspector-${activeLook.id}`}
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.45, ease: LUXURY_EASE }}
                  className="relative flex flex-col items-center"
                >
                  {/* 360° Drag-to-Rotate Pill Badge */}
                  <div className="mb-3 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setRotationDeg(0);
                        setAngleFrameIndex(0);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#E4B765]/70 bg-[#3E0711] px-3.5 py-1.5 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-[#E4B765] shadow-sm cursor-pointer"
                    >
                      <RotateCw className="h-3 w-3" />
                      <span>
                        {isFrontView
                          ? '360° Drag to Rotate'
                          : 'Drag to Rotate · Tap to Reset'}
                      </span>
                    </button>
                  </div>

                  {/* Centered Interactive Turntable Container */}
                  <div
                    onPointerDown={handleTurntablePointerDown}
                    onPointerMove={handleTurntablePointerMove}
                    onPointerUp={handleTurntablePointerUp}
                    onPointerCancel={handleTurntablePointerUp}
                    style={{ perspective: 1100 }}
                    className={`relative flex h-[450px] sm:h-[530px] lg:h-[560px] w-full max-w-[420px] items-end justify-center select-none touch-none ${
                      isDraggingTurntable ? 'cursor-grabbing' : 'cursor-grab'
                    }`}
                  >
                    {/* Soft Radial Ellipse Floor Shadow */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-1 left-1/2 h-7 w-[72%] -translate-x-1/2 rounded-full"
                      style={{
                        background:
                          'radial-gradient(ellipse at center, rgba(62,7,17,0.26) 0%, rgba(62,7,17,0.09) 48%, transparent 74%)',
                      }}
                    />

                    {/* 3D Rotated Mannequin Frame */}
                    <div
                      style={{
                        transform: `rotateY(${rotationDeg}deg)`,
                        transformStyle: 'preserve-3d',
                        transition: isDraggingTurntable
                          ? 'none'
                          : 'transform 500ms cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                      className="relative flex h-full w-full items-end justify-center pb-3"
                    >
                      <CutoutFigure
                        look={activeLook}
                        imageSrc={activeInspectorImage}
                        hasError={Boolean(failedImages[activeInspectorImage])}
                        onError={() =>
                          setFailedImages((prev) => ({
                            ...prev,
                            [activeInspectorImage]: true,
                          }))
                        }
                      />

                      {/* Subtle Specular Gold Sheen Gliding With Drag Angle */}
                      {Math.abs(rotationDeg) > 2 && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-200"
                          style={{
                            opacity: Math.min(0.45, Math.abs(rotationDeg) / 55),
                            background: `linear-gradient(${
                              rotationDeg > 0 ? '105deg' : '255deg'
                            }, transparent 30%, rgba(228,183,101,0.35) 50%, transparent 70%)`,
                          }}
                        />
                      )}

                      {/* 4 Interactive Numbered Hotspot Pins (Auto-Hide When Rotated Away) */}
                      {activeLook.hotspots.map((spot) => {
                        const isPinActive = activeHotspot === spot.number;
                        const tooltipOnLeft = spot.xPercent > 52;

                        return (
                          <div
                            key={spot.number}
                            style={{
                              left: `${spot.xPercent}%`,
                              top: `${spot.yPercent}%`,
                            }}
                            className={`absolute z-30 -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ${
                              isFrontView
                                ? 'opacity-100 scale-100'
                                : 'opacity-0 scale-75 pointer-events-none'
                            }`}
                          >
                            <button
                              type="button"
                              onMouseEnter={() => setActiveHotspot(spot.number)}
                              onMouseLeave={() => setActiveHotspot(null)}
                              onFocus={() => setActiveHotspot(spot.number)}
                              onBlur={() => setActiveHotspot(null)}
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveHotspot((prev) =>
                                  prev === spot.number ? null : spot.number
                                );
                              }}
                              aria-label={`${spot.number}. ${spot.name} — ${formatINR(spot.price)}`}
                              className="group relative flex h-7 w-7 items-center justify-center rounded-full bg-white text-xs font-bold text-[#3E0711] shadow-[0_4px_14px_rgba(62,7,17,0.28)] cursor-pointer focus:outline-none"
                            >
                              {/* Subtle Pulsing Gold Ring */}
                              <span
                                aria-hidden="true"
                                className={`absolute -inset-1.5 rounded-full border border-[#E4B765] transition-transform duration-300 ${
                                  isPinActive
                                    ? 'scale-125 opacity-100'
                                    : 'animate-pulse opacity-80'
                                }`}
                              />
                              <span className="relative z-10">{spot.number}</span>
                            </button>

                            {/* Inline Floating Tooltip Tag Beside Active Pin */}
                            <AnimatePresence>
                              {isPinActive && (
                                <motion.div
                                  initial={{ opacity: 0, y: 4, scale: 0.96 }}
                                  animate={{ opacity: 1, y: 0, scale: 1 }}
                                  exit={{ opacity: 0, y: 4, scale: 0.96 }}
                                  transition={{ duration: 0.18 }}
                                  className={`pointer-events-none absolute top-1/2 z-40 -translate-y-1/2 w-48 rounded-xl border border-[#E4B765]/75 bg-[#3E0711]/95 px-3 py-2 text-left text-[#F9F1E9] shadow-xl backdrop-blur-sm ${
                                    tooltipOnLeft ? 'right-9' : 'left-9'
                                  }`}
                                >
                                  <span className="block font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-[#E4B765]">
                                    {spot.category}
                                  </span>
                                  <span className="mt-0.5 block font-serif text-sm leading-snug text-[#F9F1E9]">
                                    {spot.name}
                                  </span>
                                  <span className="tabular-price mt-0.5 block font-sans text-xs font-semibold text-[#E4B765]">
                                    {formatINR(spot.price)}
                                  </span>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* RIGHT PANEL (32% width) — Persistent "Pieces in this Look" White Card */}
          <div className="w-full lg:w-[32%]">
            <div className="rounded-2xl border border-[#E4B765]/30 bg-white p-5 shadow-[0_12px_40px_rgba(62,7,17,0.07)]">
              <div className="flex items-center justify-between border-b border-stone-100 pb-3.5">
                <div>
                  <h3 className="font-serif text-xl font-semibold text-[#1C1917]">
                    Pieces in this Look
                  </h3>
                  <p className="font-sans text-[11px] text-[#57534E] truncate max-w-[230px]">
                    {activeLook.title}
                  </p>
                </div>
                <span className="tabular-price rounded-full bg-[#F9F1E9] px-2.5 py-1 font-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-[#3E0711]">
                  {activeLookIndex + 1}/{looks.length}
                </span>
              </div>

              {/* 4 Pieces Listed Vertically */}
              <div className="mt-3 space-y-2.5">
                {activeLook.hotspots.map((spot) => {
                  const isSelected = checkedNumbers.includes(spot.number);
                  const isHighlighted = activeHotspot === spot.number;
                  const usePrimaryModelThumb = !failedImages[activeLook.modelImage];

                  return (
                    <div
                      key={spot.number}
                      onMouseEnter={() => setActiveHotspot(spot.number)}
                      onMouseLeave={() => setActiveHotspot(null)}
                      onClick={() => {
                        setActiveHotspot(spot.number);
                        if (!inspecting) {
                          setInspecting(true);
                        }
                      }}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border p-2.5 transition-all duration-200 ${
                        isHighlighted
                          ? 'border-[#E4B765] bg-[#F9F1E9]/85 shadow-xs'
                          : 'border-transparent hover:border-[#E4B765]/45 hover:bg-[#F9F1E9]/55'
                      }`}
                    >
                      {/* 48x48 Soft Cream Rounded Square Thumbnail with Gold Number Badge */}
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[#F9F1E9] border border-[#E4B765]/30">
                        {usePrimaryModelThumb ? (
                          <img
                            src={activeLook.modelImage}
                            alt={spot.name}
                            style={{
                              objectPosition: `${spot.xPercent}% ${spot.yPercent}%`,
                              transformOrigin: `${spot.xPercent}% ${spot.yPercent}%`,
                            }}
                            className="h-full w-full scale-[2.1] object-cover mix-blend-multiply"
                          />
                        ) : !failedThumbs[spot.thumbnail] ? (
                          <img
                            src={spot.thumbnail}
                            alt={spot.name}
                            onError={() =>
                              setFailedThumbs((prev) => ({
                                ...prev,
                                [spot.thumbnail]: true,
                              }))
                            }
                            className="h-full w-full object-cover object-top"
                          />
                        ) : (
                          <div
                            className="h-full w-full"
                            style={{ backgroundImage: activeLook.fallbackGradient }}
                          />
                        )}

                        <span className="absolute top-0.5 left-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#E4B765] font-sans text-[9px] font-bold text-[#3E0711] shadow-xs">
                          {spot.number}
                        </span>
                      </div>

                      {/* Middle: Title, Subtitle & INR Price */}
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-sans text-[13px] font-semibold text-[#1C1917]">
                          {spot.name}
                        </p>
                        <p className="truncate font-sans text-[11px] text-[#57534E]">
                          {spot.subtitle}
                        </p>
                        <p className="tabular-price mt-0.5 font-sans text-xs font-semibold text-[#3E0711]">
                          {formatINR(spot.price)}
                        </p>
                      </div>

                      {/* Right: Circular Select/Check Toggle Button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          togglePieceChecked(spot.number);
                        }}
                        aria-label={
                          isSelected
                            ? `Deselect ${spot.name}`
                            : `Select ${spot.name}`
                        }
                        aria-pressed={isSelected}
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-[#3E0711] bg-[#3E0711] text-white'
                            : 'border-stone-300 bg-white text-transparent hover:border-[#3E0711]/60'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Bottom Card Footer */}
              <div className="mt-4 border-t border-stone-200 pt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-sans text-[#57534E]">
                    {selectedHotspots.length}{' '}
                    {selectedHotspots.length === 1 ? 'piece' : 'pieces'} selected
                  </span>
                  <span className="tabular-price font-sans text-base font-bold text-[#1C1917]">
                    {formatINR(selectedTotalPrice)}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={selectedHotspots.length === 0}
                  onClick={handleAddSelectedToBag}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#E4B765]/75 bg-[#3E0711] px-5 py-3 font-sans text-xs font-semibold tracking-[0.08em] text-white shadow-md transition-colors hover:bg-[#520a18] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
                >
                  {addedFeedback ? (
                    <>
                      <Check className="h-4 w-4 text-[#E4B765]" />
                      <span>Added to Bag</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4 text-[#E4B765]" />
                      <span>
                        {selectedHotspots.length === 4
                          ? 'Add full look to bag'
                          : `Add ${selectedHotspots.length} selected to bag`}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
