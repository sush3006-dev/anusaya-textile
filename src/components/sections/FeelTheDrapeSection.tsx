import React, { useCallback, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import { ArrowRight } from 'lucide-react';
import type { MoodSlug } from '../../data/tryTheLookData';
import { HeritageOriginTag } from '../ui/HeritageOriginTag';

interface FeelTheDrapeSectionProps {
  onSelectSilkCard: (moodSlug: MoodSlug, lookIndex: number) => void;
}

export const TUNING = {
  perspectivePx: 1200,
  mobilePerspectivePx: 800,
  backdropFadeMs: 550,
  reducedMotionFadeMs: 200,
  spinDurationMs: 650,
  hoverTilt: {
    maxDeg: 5,
    spring: { stiffness: 180, damping: 24 },
  },
  fabricSettle: {
    durationMs: 520,
    enterX: 16,
    enterY: -6,
    enterScale: 0.97,
    ease: [0.22, 1, 0.36, 1] as const,
  },
  sheenSweep: {
    durationMs: 700,
    color: 'rgba(255, 255, 255, 0.28)',
  },
} as const;

export interface DrapeColourway {
  id: string;
  numberLabel: string;
  name: string;
  weave: string;
  colour: string;
  isLightAccent?: boolean;
  marathiCaption: string;
  drapeAndFall: string;
  silkAndZariFeel: string;
  bestFor: string;
  image: string;
  // TODO: Replace fallbackImage once dedicated /images/drape/*.webp photos are placed.
  fallbackImage: string;
  videoSrc?: string;
  fallbackGradient: string;
  moodSlug: Exclude<MoodSlug, 'gifting-edit'>;
  lookIndex: number;
}

export const DRAPE_COLOURWAYS: DrapeColourway[] = [
  {
    id: 'royal-emerald',
    numberLabel: '01',
    name: 'Royal Emerald Silk',
    weave: 'Yeola Paithani · Rich Pallu Fall',
    colour: '#0E5A78',
    marathiCaption: 'पैठणीचा शाही पदर · सौंदर्याचा पारंपरिक साज',
    drapeAndFall:
      'Structured pallu & crisp pleats — holds sculptural pleats and an upright pallu effortlessly through long rituals.',
    silkAndZariFeel:
      'Medium-heavy Yeola mulberry silk with dense, hand-interlocked morpankhi zari motifs that catch warm evening light.',
    bestFor: 'Bridal Muhurat, Mangala Gauri & milestone family ceremonies',
    image: '/images/drape/royal-emerald.webp',
    fallbackImage: '/images/royal-heritage/2.webp',
    fallbackGradient: 'linear-gradient(155deg, #0E5A78 0%, #093244 58%, #2B080E 100%)',
    moodSlug: 'royal-heritage',
    lookIndex: 1,
  },
  {
    id: 'lagna-emerald',
    numberLabel: '02',
    name: 'Lagna Emerald Silk',
    weave: '3-Ply Mulberry · Crisp Bridal Pleats',
    colour: '#2E8B57',
    marathiCaption: 'लग्नसराईची शोभा · भक्कम रेशीम विणकाम',
    drapeAndFall:
      'Crisp, architectural pleating — dense three-ply warp keeps waist folds neat and sharply defined all day.',
    silkAndZariFeel:
      'Rich bridal-weight silk with tightly woven temple borders and substantial zari body presence.',
    bestFor: 'Wedding ceremonies, Lagna Mandap & auspicious pujas',
    image: '/images/drape/lagna-emerald.webp',
    fallbackImage: '/images/wedding-edit/1.webp',
    fallbackGradient: 'linear-gradient(155deg, #2E8B57 0%, #15402A 58%, #2B080E 100%)',
    moodSlug: 'wedding-edit',
    lookIndex: 0,
  },
  {
    id: 'festive-crimson-ilkal',
    numberLabel: '03',
    name: 'Festive Crimson Ilkal',
    weave: 'Ilkal Handloom · Sculpted Temple Fall',
    colour: '#9B1B30',
    marathiCaption: 'सणावाराचा खुलणारा रंग · पारंपरिक इलकल पोत',
    drapeAndFall:
      'Balanced, easy-to-tuck fall — settles naturally over the shoulder while keeping a traditional border frame.',
    silkAndZariFeel:
      'Breathable handloom silk-warp weave paired with crisp Kasuti and traditional woven pallu stripes.',
    bestFor: 'Ganesh Chaturthi, Navratri mornings & festive family gatherings',
    image: '/images/drape/festive-crimson-ilkal.webp',
    fallbackImage: '/images/festive-mornings/6.webp',
    fallbackGradient: 'linear-gradient(155deg, #9B1B30 0%, #520D1A 58%, #2B080E 100%)',
    moodSlug: 'festive-mornings',
    lookIndex: 5,
  },
  {
    id: 'vermilion-bridal',
    numberLabel: '04',
    name: 'Vermilion Bridal Silk',
    weave: 'Bridal Paithani · Structured Zari Fall',
    colour: '#A81858',
    marathiCaption: 'वधूच्या शालूचा रुबाब · अस्सल जरी काम',
    drapeAndFall:
      'Grand ceremonial drape — tailored to open cleanly across the pallu without collapsing at the waist pleats.',
    silkAndZariFeel:
      'Heirloom bridal-grade pure silk with broad peacock-and-lotus zari borders and rich heirloom heft.',
    bestFor: 'Bridal pheras, Saptapadi & grand reception entrances',
    image: '/images/drape/vermilion-bridal.webp',
    fallbackImage: '/images/wedding-edit/2.webp',
    fallbackGradient: 'linear-gradient(155deg, #A81858 0%, #5B0B2E 58%, #2B080E 100%)',
    moodSlug: 'wedding-edit',
    lookIndex: 1,
  },
  {
    id: 'royal-jamuni',
    numberLabel: '05',
    name: 'Royal Jamuni Silk',
    weave: 'Kadwa Kinkhab · Luminous Evening Drape',
    colour: '#4B1E6B',
    marathiCaption: 'जरीची नक्षीदार झळाळी · उत्सवी कडवा विणकाम',
    drapeAndFall:
      'Supple, graceful movement — contours smoothly at the hip while letting the heavy brocade pallu cascade cleanly.',
    silkAndZariFeel:
      'Smooth Katan silk base woven with floral Kadwa jaal motif work and glowing metallic zari.',
    bestFor: 'Evening receptions, sangeet celebrations & formal dinners',
    image: '/images/drape/royal-jamuni.webp',
    fallbackImage: '/images/royal-heritage/4.webp',
    fallbackGradient: 'linear-gradient(155deg, #4B1E6B 0%, #260E38 58%, #2B080E 100%)',
    moodSlug: 'royal-heritage',
    lookIndex: 3,
  },
  {
    id: 'blush-chanderi',
    numberLabel: '06',
    name: 'Blush Chanderi Silk',
    weave: 'Chanderi Silk-Cotton · Airy Fluid Fall',
    colour: '#E8C9B6',
    isLightAccent: true,
    marathiCaption: 'हलकाफुलका आणि आरामदायी पोत · दैनंदिन अभिजातता',
    drapeAndFall:
      'Soft, fluid & effortless — drapes quickly with feather-light pleats suited to all-day comfort.',
    silkAndZariFeel:
      'Fine handspun silk-cotton transparency edged with delicate matte-gold selvedge and minimal butti.',
    bestFor: 'Daytime pujas, summer lunches & graceful everyday wear',
    image: '/images/drape/blush-chanderi.webp',
    fallbackImage: '/images/everyday-grace/4.webp',
    fallbackGradient: 'linear-gradient(155deg, #E8C9B6 0%, #8C5C49 58%, #3E0711 100%)',
    moodSlug: 'everyday-grace',
    lookIndex: 3,
  },
];

const HEADER_EASE = [0.22, 1, 0.36, 1] as const;

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export const FeelTheDrapeSection: React.FC<FeelTheDrapeSectionProps> = ({
  onSelectSilkCard,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [selectedId, setSelectedId] = useState<string>(DRAPE_COLOURWAYS[0].id);
  const [sheenTick, setSheenTick] = useState<number>(0);
  const [spinRotationDeg, setSpinRotationDeg] = useState<number>(0);
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  );

  React.useEffect(() => {
    const onResize = () => setIsMobileViewport(window.innerWidth < 768);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Per-colourway progressive fallback: /images/drape/*.webp -> fallbackImage -> gradient
  const [primaryFailedMap, setPrimaryFailedMap] = useState<Record<string, boolean>>({});
  const [fallbackFailedMap, setFallbackFailedMap] = useState<Record<string, boolean>>({});
  const [videoFailedMap, setVideoFailedMap] = useState<Record<string, boolean>>({});

  const selectorRefs = useRef<Array<HTMLButtonElement | null>>([]);

  // Subtle hover-only pointer tilt on the visual frame (disabled when reduced motion is on)
  const hoverTiltX = useMotionValue(0);
  const hoverTiltY = useMotionValue(0);
  const springTiltX = useSpring(hoverTiltX, TUNING.hoverTilt.spring);
  const springTiltY = useSpring(hoverTiltY, TUNING.hoverTilt.spring);

  const selectedItem =
    DRAPE_COLOURWAYS.find((c) => c.id === selectedId) ?? DRAPE_COLOURWAYS[0];

  const resolveImageForItem = useCallback(
    (item: DrapeColourway) => {
      const primaryFailed = Boolean(primaryFailedMap[item.id]);
      const fallbackFailed = Boolean(fallbackFailedMap[item.id]);
      return {
        src: primaryFailed ? item.fallbackImage : item.image,
        bothFailed: primaryFailed && fallbackFailed,
      };
    },
    [primaryFailedMap, fallbackFailedMap],
  );

  const handleImageErrorForItem = useCallback(
    (itemId: string) => {
      if (!primaryFailedMap[itemId]) {
        setPrimaryFailedMap((prev) => ({ ...prev, [itemId]: true }));
      } else {
        setFallbackFailedMap((prev) => ({ ...prev, [itemId]: true }));
      }
    },
    [primaryFailedMap],
  );

  const selectColourway = useCallback(
    (nextItem: DrapeColourway) => {
      setSelectedId((prev) => {
        if (prev === nextItem.id) return prev;
        setSheenTick((t) => t + 1);
        if (!prefersReducedMotion) {
          setSpinRotationDeg((deg) => deg + 360);
        }
        return nextItem.id;
      });
    },
    [prefersReducedMotion],
  );

  const handleSelectorKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const total = DRAPE_COLOURWAYS.length;
    let nextIndex: number | null = null;

    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (index + 1) % total;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (index - 1 + total) % total;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const targetItem = DRAPE_COLOURWAYS[nextIndex];
      selectColourway(targetItem);
      selectorRefs.current[nextIndex]?.focus();
    }
  };

  const handleStageMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    hoverTiltY.set(nx * TUNING.hoverTilt.maxDeg);
    hoverTiltX.set(-ny * TUNING.hoverTilt.maxDeg);
  };

  const handleStageMouseLeave = () => {
    hoverTiltX.set(0);
    hoverTiltY.set(0);
  };

  const selectedVisual = resolveImageForItem(selectedItem);
  const hasVideo =
    Boolean(selectedItem.videoSrc) && !videoFailedMap[selectedItem.id];

  return (
    <section
      id="feel-the-drape"
      aria-labelledby="feel-drape-heading"
      className="scroll-mt-20 relative w-full overflow-hidden bg-[#F9F3EE]"
      style={{
        backgroundImage:
          'radial-gradient(ellipse at 32% 38%, rgba(228, 183, 101, 0.13) 0%, transparent 64%)',
      }}
    >
      {/* Subtle Woven Silk-Linen Micro-Texture (Hidden on Phones) */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:block absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, #3E0711 0px, #3E0711 1px, transparent 1px, transparent 10px), repeating-linear-gradient(90deg, #C9963B 0px, #C9963B 1px, transparent 1px, transparent 10px)',
        }}
      />

      {/* Top Antique-Gold Diamond Hairline Divider (Desktop Only) */}
      <div
        aria-hidden="true"
        className="relative z-10 mx-auto hidden md:flex max-w-[1360px] items-center justify-center px-12 pt-10"
      >
        <div className="h-px flex-1 bg-[#C9963B]/30" />
        <svg viewBox="0 0 24 12" className="mx-3 h-3 w-6 shrink-0" fill="none">
          <path
            d="M12 1L17 6L12 11L7 6L12 1Z"
            stroke="#C9963B"
            strokeWidth="1"
            fill="#E4B765"
            fillOpacity="0.28"
          />
          <circle cx="3" cy="6" r="1.2" fill="#C9963B" />
          <circle cx="21" cy="6" r="1.2" fill="#C9963B" />
        </svg>
        <div className="h-px flex-1 bg-[#C9963B]/30" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1360px] px-5 sm:px-6 py-14 sm:py-16 md:px-12">
        {/* Section Header */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: HEADER_EASE }}
          className="text-center"
        >
          <p className="font-sans text-[12px] md:text-[11px] font-semibold uppercase tracking-[0.12em] md:tracking-[0.22em] text-[#9A702C]">
            FEEL THE DRAPE · पोत आणि पदराचा अनुभव
          </p>

          <h2
            id="feel-drape-heading"
            className="mt-2.5 font-serif text-[28px] sm:text-[32px] lg:text-[48px] font-normal leading-[1.08] tracking-[-0.015em] text-[#2B080E]"
          >
            Feel the{' '}
            <em
              className="italic font-normal bg-clip-text text-transparent"
              style={{
                backgroundImage:
                  'linear-gradient(110deg, #8F5B14 0%, #C9963B 52%, #7E4E12 100%)',
              }}
            >
              drape.
            </em>
          </h2>

          <p className="mx-auto mt-2.5 max-w-[620px] font-sans text-[15px] md:text-[14px] leading-[1.6] text-[#5C4D46]">
            Compare pleat structure, silk weight, and occasion fit before styling your
            saree.
          </p>
        </motion.div>

        {/* Grounded 2-Column Stage (Stacked Vertically on Mobile) */}
        <div className="mt-7 md:mt-10 grid grid-cols-1 items-center gap-5 md:gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Saree Preview with 360° Spin on Image (800px Perspective on Phones) */}
          <div className="lg:col-span-5">
            <div
              onMouseMove={handleStageMouseMove}
              onMouseLeave={handleStageMouseLeave}
              style={{
                perspective: `${
                  isMobileViewport ? TUNING.mobilePerspectivePx : TUNING.perspectivePx
                }px`,
              }}
              className="mx-auto w-full max-w-[360px] md:max-w-[440px]"
            >
              <motion.div
                style={{
                  rotateX: prefersReducedMotion ? 0 : springTiltX,
                  rotateY: prefersReducedMotion ? 0 : springTiltY,
                  backgroundColor: '#FBF6F0',
                  backgroundImage:
                    'radial-gradient(circle at 50% 42%, #FFFFFF 0%, #F5E9DC 62%, #EAD8C5 100%)',
                  willChange: 'transform',
                }}
                className="relative aspect-[4/5] max-h-[60vh] md:max-h-none w-full overflow-hidden rounded-[20px] border border-[#C9963B]/45 shadow-[0_24px_48px_-18px_rgba(43,8,14,0.16)]"
              >
                {/* Subtle Top-Edge Sheen Softly Tinted (12% Opacity) by Active Saree Colour */}
                <AnimatePresence mode="sync">
                  <motion.div
                    key={`top-tint-${selectedItem.id}`}
                    aria-hidden="true"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{
                      duration: prefersReducedMotion
                        ? TUNING.reducedMotionFadeMs / 1000
                        : TUNING.backdropFadeMs / 1000,
                      ease: HEADER_EASE,
                    }}
                    style={{
                      background: `radial-gradient(ellipse at 50% 0%, ${hexToRgba(
                        selectedItem.colour,
                        0.12,
                      )} 0%, transparent 60%)`,
                      willChange: 'opacity',
                    }}
                    className="pointer-events-none absolute inset-0"
                  />
                </AnimatePresence>

                {/* Delicate Double Antique-Gold Inner Hairline Border */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-3 z-20 rounded-[14px] border border-[#C9963B]/45"
                />

                {/* Soft Luxury Showroom Pedestal Floor Shadow Beneath Mannequin */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-[86px] left-1/2 z-10 h-6 w-3/5 -translate-x-1/2 rounded-full blur-md"
                  style={{
                    background:
                      'radial-gradient(ellipse at center, rgba(62, 7, 17, 0.18) 0%, transparent 72%)',
                  }}
                />

                {/* Calm Purposeful Fabric Settle Transition */}
                <AnimatePresence mode="sync">
                  <motion.div
                    key={selectedItem.id}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : {
                          opacity: 0,
                          x: TUNING.fabricSettle.enterX,
                          y: TUNING.fabricSettle.enterY,
                          scale: TUNING.fabricSettle.enterScale,
                        }
                    }
                    animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                    exit={{
                      opacity: 0,
                      transition: {
                        duration: prefersReducedMotion
                          ? TUNING.reducedMotionFadeMs / 1000
                          : 0.22,
                      },
                    }}
                    transition={{
                      duration: prefersReducedMotion
                        ? TUNING.reducedMotionFadeMs / 1000
                        : TUNING.fabricSettle.durationMs / 1000,
                      ease: TUNING.fabricSettle.ease,
                    }}
                    style={{ willChange: 'transform, opacity' }}
                    className="absolute inset-0 z-10 h-full w-full"
                  >
                    {hasVideo ? (
                      <video
                        src={selectedItem.videoSrc}
                        poster={selectedVisual.src}
                        autoPlay
                        loop
                        muted
                        playsInline
                        onError={() =>
                          setVideoFailedMap((prev) => ({
                            ...prev,
                            [selectedItem.id]: true,
                          }))
                        }
                        className="h-full w-full object-cover"
                      />
                    ) : !selectedVisual.bothFailed ? (
                      <div className="relative h-full w-full px-6 pt-6 pb-24">
                        <motion.img
                          src={selectedVisual.src}
                          alt={`${selectedItem.name} — ${selectedItem.weave}`}
                          loading="lazy"
                          onError={() => handleImageErrorForItem(selectedItem.id)}
                          animate={{
                            rotateY: prefersReducedMotion ? 0 : spinRotationDeg,
                          }}
                          transition={{
                            duration: prefersReducedMotion
                              ? 0
                              : TUNING.spinDurationMs / 1000,
                            ease: HEADER_EASE,
                          }}
                          style={{
                            transformStyle: 'preserve-3d',
                            willChange: 'transform',
                          }}
                          className="h-full w-full object-contain object-bottom drop-shadow-[0_12px_20px_rgba(62,7,17,0.14)]"
                        />
                      </div>
                    ) : (
                      <div
                        className="flex h-full w-full items-center justify-center p-10 text-center"
                        style={{ background: selectedItem.fallbackGradient }}
                      >
                        <p className="font-serif text-xl text-[#F9F1E9]">
                          {selectedItem.name}
                        </p>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>

                {/* Subtle Soft-Light Sheen Sweep on Selection */}
                {sheenTick > 0 && !prefersReducedMotion && (
                  <motion.div
                    key={`sheen-${sheenTick}`}
                    aria-hidden="true"
                    initial={{ x: '-140%' }}
                    animate={{ x: '165%' }}
                    transition={{
                      duration: TUNING.sheenSweep.durationMs / 1000,
                      ease: HEADER_EASE,
                    }}
                    style={{
                      mixBlendMode: 'soft-light',
                      background: `linear-gradient(108deg, transparent 0%, ${TUNING.sheenSweep.color} 48%, transparent 100%)`,
                      willChange: 'transform',
                    }}
                    className="pointer-events-none absolute -inset-y-10 -left-1/3 z-25 w-2/3 rotate-12"
                  />
                )}

                {/* Heritage Weave Tag Inside Bottom-Left of Preview Stage */}
                <HeritageOriginTag
                  key={`drape-origin-${selectedItem.id}`}
                  items={selectedItem.weave.split('·').map((part) => part.trim())}
                  compactItems={[selectedItem.weave.split('·')[0].trim()]}
                  positionClassName="bottom-[122px] left-3 md:bottom-[132px] md:left-4"
                />

                {/* Crisp Deep Maroon Bottom Caption Pill (Inside Bottom Preview, 16px Padding) */}
                <div className="absolute inset-x-3 md:inset-x-4 bottom-3 md:bottom-4 z-30">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`caption-${selectedItem.id}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{
                        duration: prefersReducedMotion
                          ? TUNING.reducedMotionFadeMs / 1000
                          : 0.25,
                      }}
                      style={{ willChange: 'opacity' }}
                      className="rounded-xl border border-[#E4B765]/40 bg-[#3E0711] p-4 shadow-[0_12px_26px_-10px_rgba(43,8,14,0.38)]"
                    >
                      <p className="font-sans text-[13px] md:text-[10.5px] font-semibold uppercase tracking-[0.12em] md:tracking-[0.16em] text-[#E4B765]">
                        {selectedItem.numberLabel} · {selectedItem.weave}
                      </p>
                      <p className="mt-0.5 truncate font-serif text-[20px] md:text-[19px] leading-snug text-[#F9F1E9]">
                        {selectedItem.name}
                      </p>
                      <p
                        className="mt-0.5 text-[13px] text-[#F9F1E9]/88"
                        style={{ fontFamily: "'Tiro Devanagari Marathi', serif" }}
                      >
                        {selectedItem.marathiCaption}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Right Column: Saree Selector + Practical Buyer Guide */}
          <div className="lg:col-span-7">
            {/* MOBILE ONLY (<768px): Horizontal Snap Scroll Row of Six 88px-Wide Saree Thumbnails */}
            <div className="md:hidden -mx-5 sm:-mx-6">
              <div
                role="group"
                aria-label="Select a saree to inspect its drape and feel"
                className="mobile-scroll-fade flex overflow-x-auto snap-x snap-mandatory scroll-px-5 sm:scroll-px-6 no-scrollbar gap-2 px-5 sm:px-6 pb-2"
              >
                {DRAPE_COLOURWAYS.map((item, idx) => {
                  const isActive = item.id === selectedItem.id;
                  const resolved = resolveImageForItem(item);
                  const activeText = item.isLightAccent ? '#2B080E' : '#F9F1E9';

                  return (
                    <button
                      key={`mobile-drape-${item.id}`}
                      type="button"
                      onClick={() => selectColourway(item)}
                      onKeyDown={(e) => handleSelectorKeyDown(e, idx)}
                      aria-pressed={isActive}
                      aria-label={`Select ${item.numberLabel} ${item.name} — ${item.weave}`}
                      style={{
                        borderColor: isActive
                          ? item.colour
                          : hexToRgba(item.colour, 0.35),
                        backgroundColor: isActive ? item.colour : '#FFFDF9',
                        color: isActive ? activeText : '#2B080E',
                      }}
                      className={`flex w-[88px] min-w-[88px] min-h-[112px] shrink-0 snap-start flex-col items-center rounded-xl border p-1.5 text-center transition-all cursor-pointer ${
                        isActive ? 'ring-2 ring-[#C9963B]/75 shadow-sm' : ''
                      }`}
                    >
                      <div
                        className="h-14 w-full overflow-hidden rounded-lg bg-[#FBF6F0] p-0.5"
                        style={{
                          backgroundImage:
                            'radial-gradient(circle at 50% 42%, #FFFFFF 0%, #F5E9DC 100%)',
                        }}
                      >
                        {!resolved.bothFailed ? (
                          <img
                            src={resolved.src}
                            alt={item.name}
                            loading="lazy"
                            onError={() => handleImageErrorForItem(item.id)}
                            className="h-full w-full object-contain object-bottom"
                          />
                        ) : (
                          <div
                            style={{ background: item.fallbackGradient }}
                            className="flex h-full w-full items-center justify-center"
                          >
                            <span className="font-serif text-xs text-[#F9F1E9]">
                              {item.numberLabel}
                            </span>
                          </div>
                        )}
                      </div>
                      <span className="mt-1.5 font-serif text-[12px] leading-tight line-clamp-2">
                        {item.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* DESKTOP/TABLET (>=768px): 3-Col Tactile Switcher Grid */}
            <div
              role="group"
              aria-label="Select a saree to inspect its drape and feel"
              className="hidden md:grid md:grid-cols-3 md:gap-3"
            >
              {DRAPE_COLOURWAYS.map((item, idx) => {
                const isActive = item.id === selectedItem.id;
                const resolved = resolveImageForItem(item);
                const activeText = item.isLightAccent ? '#2B080E' : '#F9F1E9';

                return (
                  <button
                    key={item.id}
                    ref={(el) => {
                      selectorRefs.current[idx] = el;
                    }}
                    type="button"
                    onClick={() => selectColourway(item)}
                    onKeyDown={(e) => handleSelectorKeyDown(e, idx)}
                    aria-pressed={isActive}
                    aria-label={`Select ${item.numberLabel} ${item.name} — ${item.weave}`}
                    style={{
                      borderColor: isActive
                        ? item.colour
                        : hexToRgba(item.colour, 0.35),
                      backgroundColor: isActive ? item.colour : '#FFFDF9',
                      color: isActive ? activeText : '#2B080E',
                    }}
                    className={`group flex min-h-[48px] items-center gap-2.5 md:gap-3 rounded-xl border p-2 md:p-2.5 text-left transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E4B765] ${isActive
                      ? 'shadow-[0_12px_24px_-12px_rgba(43,8,14,0.4)] ring-1 ring-[#E4B765]/75'
                      : 'hover:bg-[#F5EBE1]/75'
                      }`}
                  >
                    <div
                      className="relative h-14 w-11 shrink-0 overflow-hidden rounded-lg border bg-[#FBF6F0]"
                      style={{
                        borderColor: hexToRgba(item.colour, isActive ? 0.85 : 0.4),
                        backgroundImage:
                          'radial-gradient(circle at 50% 42%, #FFFFFF 0%, #F5E9DC 100%)',
                      }}
                    >
                      {!resolved.bothFailed ? (
                        <div className="relative h-full w-full px-0.5 pt-0.5">
                          <img
                            src={resolved.src}
                            alt={item.name}
                            loading="lazy"
                            onError={() => handleImageErrorForItem(item.id)}
                            className="h-full w-full object-contain object-bottom"
                          />
                        </div>
                      ) : (
                        <div
                          style={{ background: item.fallbackGradient }}
                          className="flex h-full w-full items-center justify-center"
                        >
                          <span className="font-serif text-[11px] text-[#F9F1E9]">
                            {item.numberLabel}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <span
                        className="inline-block font-sans text-[9.5px] font-semibold uppercase tracking-[0.16em]"
                        style={{
                          color: isActive
                            ? item.isLightAccent
                              ? '#2B080E'
                              : '#E4B765'
                            : item.isLightAccent
                              ? '#7A4E3A'
                              : item.colour,
                        }}
                      >
                        {item.numberLabel}
                      </span>
                      <span className="mt-0.5 block font-serif text-[13.5px] md:text-[14.5px] leading-tight md:truncate">
                        {item.name}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Practical Drape Details Card for Selected Saree */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`details-${selectedItem.id}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: prefersReducedMotion
                    ? TUNING.reducedMotionFadeMs / 1000
                    : 0.25,
                }}
                style={{ willChange: 'opacity' }}
                className="mt-7 rounded-2xl border border-[#C9963B]/30 bg-[#FFFDF9]/85 p-6 sm:p-7"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#C9963B]/25 pb-4">
                  <div>
                    <p className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#9A702C]">
                      {selectedItem.weave}
                    </p>
                    <h3 className="mt-1 font-serif text-[26px] sm:text-[30px] font-normal leading-tight text-[#2B080E]">
                      {selectedItem.name}
                    </h3>
                  </div>
                  <p
                    className="text-[14px] text-[#3E0711]"
                    style={{ fontFamily: "'Tiro Devanagari Marathi', serif" }}
                  >
                    {selectedItem.marathiCaption}
                  </p>
                </div>

                {/* 3 Buyer Questions: Drape & Fall / Silk & Zari Feel / Best For */}
                <dl className="divide-y divide-[#C9963B]/20">
                  <div className="grid grid-cols-1 gap-1.5 py-4 sm:grid-cols-12 sm:gap-4">
                    <dt className="font-sans text-[12px] md:text-[11px] font-semibold uppercase tracking-[0.12em] md:tracking-[0.16em] text-[#9A702C] sm:col-span-4">
                      Drape &amp; Fall
                    </dt>
                    <dd className="font-sans text-[15px] md:text-[14px] leading-[1.6] md:leading-relaxed text-[#4A3531] sm:col-span-8">
                      {selectedItem.drapeAndFall}
                    </dd>
                  </div>

                  <div className="grid grid-cols-1 gap-1.5 py-4 sm:grid-cols-12 sm:gap-4">
                    <dt className="font-sans text-[12px] md:text-[11px] font-semibold uppercase tracking-[0.12em] md:tracking-[0.16em] text-[#9A702C] sm:col-span-4">
                      Silk &amp; Zari Feel
                    </dt>
                    <dd className="font-sans text-[15px] md:text-[14px] leading-[1.6] md:leading-relaxed text-[#4A3531] sm:col-span-8">
                      {selectedItem.silkAndZariFeel}
                    </dd>
                  </div>

                  <div className="grid grid-cols-1 gap-1.5 pt-4 sm:grid-cols-12 sm:gap-4">
                    <dt className="font-sans text-[12px] md:text-[11px] font-semibold uppercase tracking-[0.12em] md:tracking-[0.16em] text-[#9A702C] sm:col-span-4">
                      Best For
                    </dt>
                    <dd className="font-sans text-[15px] md:text-[14px] leading-[1.6] md:leading-relaxed text-[#4A3531] sm:col-span-8">
                      {selectedItem.bestFor}
                    </dd>
                  </div>
                </dl>
              </motion.div>
            </AnimatePresence>

            {/* Primary Action to Open Selected Saree in #try-the-look (Hidden on Mobile; Sticky Bottom Bar Handles It) */}
            <div className="mt-7 hidden md:flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => onSelectSilkCard(selectedItem.moodSlug, selectedItem.lookIndex)}
                className="group inline-flex w-full md:w-auto min-h-[48px] items-center justify-center gap-3 rounded-full border border-[#E4B765]/75 bg-[#3E0711] px-7 py-3.5 font-sans text-[12px] font-medium uppercase tracking-[0.18em] text-[#F9F1E9] shadow-[0_12px_28px_-10px_rgba(62,7,17,0.45)] transition-all duration-300 hover:bg-[#2B080E] hover:border-[#E4B765] cursor-pointer"
              >
                <span>Style in Try the Look</span>
                <ArrowRight
                  aria-hidden="true"
                  className="h-4 w-4 text-[#E4B765] transition-transform duration-300 group-hover:translate-x-1"
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
