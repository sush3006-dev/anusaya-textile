import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import { ArrowRight, X } from 'lucide-react';
import type { MoodSlug } from '../../data/tryTheLookData';

interface MoodItem {
  slug: MoodSlug;
  title: string;
  subtitle: string;
  pillText: string;
  description: string;
  catalogCategory: string;
  image: string;
  objectPosition?: string;
}

interface SixMoodsSectionProps {
  activeMoodSlug?: MoodSlug;
  onSelectMood?: (slug: MoodSlug) => void;
  onSelectMoodCategory: (category: string) => void;
}

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

const MOOD_ARCHES: MoodItem[] = [
  {
    slug: 'wedding-edit',
    title: 'WEDDING EDIT',
    subtitle: 'Bridal Paithani & Heavy Silks',
    pillText: 'Explore 18 Sarees',
    description:
      'Heirloom bridal Paithanis and heavy kadwa zari drapes woven for pheras and sacred vows.',
    catalogCategory: 'Bridal',
    image: '/images/mood/bridel.webp',
  },
  {
    slug: 'festive-mornings',
    title: 'FESTIVE MORNINGS',
    subtitle: 'Puja & Traditional Wear',
    pillText: 'Explore 24 Sarees',
    description:
      'Sunlit haldi-yellow and vermilion pure silks crafted for morning pujas and family rituals.',
    catalogCategory: 'Paithani',
    image: '/images/mood/festive-pooja.jpg',
  },
  {
    slug: 'royal-heritage',
    title: 'ROYAL HERITAGE',
    subtitle: 'Classic Banarasi & Kanjivaram',
    pillText: 'Explore 16 Sarees',
    description:
      'Three-ply Kanchipuram and Varanasi temple-border silks grounded in timeless craft.',
    catalogCategory: 'Kanjivaram',
    image: '/images/mood/royal-heritage.webp',
  },
  {
    slug: 'reception-party',
    title: 'RECEPTION & PARTY',
    subtitle: 'Evening Silks & Rich Drapes',
    pillText: 'Explore 14 Sarees',
    description:
      'Deep jewel-toned zari silks designed to catch warm chandelier and evening lantern light.',
    catalogCategory: 'Banarasi',
    image: '/images/mood/part-reception.png',
  },
  {
    slug: 'gifting-edit',
    title: 'GIFTING EDIT',
    subtitle: 'Auspicious Sarees for Loved Ones',
    pillText: 'Explore 20 Sarees',
    description:
      'Peach-gold and soft zari heirloom drapes presented in Anusaya keepsake boxes.',
    catalogCategory: 'New Arrivals',
    image: '/src/assets/images/mood_gifting_edit.jpg',
    objectPosition: 'center center',
  },
  {
    slug: 'everyday-grace',
    title: 'EVERYDAY GRACE',
    subtitle: 'Light Cotton & Soft Silks',
    pillText: 'Explore 22 Sarees',
    description:
      'Featherlight handloom cottons and breathable organza-silks for effortless daytime poise.',
    catalogCategory: 'Cotton',
    image: '/src/assets/images/saree_ivory_organza_1796760881117.jpg',
    objectPosition: 'center 15%',
  },
];

const gridVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const cardRevealVariants = {
  hidden: {
    opacity: 0,
    y: 40,
    scale: 0.94,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.72,
      ease: LUXURY_EASE,
    },
  },
};

const archDrawVariants = {
  hidden: { pathLength: 0, opacity: 0 },
  visible: {
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: { duration: 0.95, delay: 0.12, ease: LUXURY_EASE },
      opacity: { duration: 0.25, delay: 0.08 },
    },
  },
};

const MehrabCrownOrnament: React.FC<{ active: boolean }> = ({ active }) => (
  <svg
    viewBox="0 0 64 16"
    fill="none"
    aria-hidden="true"
    className={`pointer-events-none absolute -top-[9px] left-1/2 z-30 h-4 w-16 -translate-x-1/2 transition-colors duration-300 ${active ? 'text-[#E4B765]' : 'text-[#E4B765]/80'
      }`}
  >
    <path
      d="M2 14 C16 14 25 9 32 2 C39 9 48 14 62 14"
      stroke="currentColor"
      strokeWidth="1.25"
      fill="#F9F1E9"
    />
    <circle cx="32" cy="3" r="1.6" fill="currentColor" />
  </svg>
);

interface MoodArchCardProps {
  mood: MoodItem;
  index: number;
  isHovered: boolean;
  isDimmed: boolean;
  isSelected: boolean;
  isMobileCenter: boolean;
  shouldReduceMotion: boolean;
  cardRef: (el: HTMLDivElement | null) => void;
  onHoverStart: () => void;
  onHoverEnd: () => void;
  onSelect: () => void;
}

const MoodArchCard: React.FC<MoodArchCardProps> = ({
  mood,
  index,
  isHovered,
  isDimmed,
  isSelected,
  isMobileCenter,
  shouldReduceMotion,
  cardRef,
  onHoverStart,
  onHoverEnd,
  onSelect,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [6, -6]), {
    stiffness: 220,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-6, 6]), {
    stiffness: 220,
    damping: 22,
  });

  const handleMouseMove = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (shouldReduceMotion || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(Math.max(-0.5, Math.min(0.5, nx)));
    mouseY.set(Math.max(-0.5, Math.min(0.5, ny)));
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    onHoverEnd();
  };

  const isHighlighted = isHovered || isSelected;

  return (
    <motion.div
      ref={cardRef}
      variants={cardRevealVariants}
      className={`w-[84vw] max-w-[320px] md:w-[31vw] md:max-w-none shrink-0 snap-center lg:w-auto lg:shrink transition-all duration-500 ${isDimmed
        ? 'lg:opacity-75 lg:saturate-[0.82] lg:scale-[0.985]'
        : 'opacity-100 saturate-100'
        } ${isMobileCenter ? 'scale-[1.02] -translate-y-1 lg:scale-100 lg:translate-y-0' : ''}`}
    >
      <button
        type="button"
        onMouseEnter={onHoverStart}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onFocus={onHoverStart}
        onBlur={onHoverEnd}
        onClick={onSelect}
        aria-pressed={isSelected}
        style={{ perspective: 900 }}
        className="group relative flex w-full flex-col items-center text-center focus:outline-none cursor-pointer"
      >
        {/* 3D Silk-Tilt Perspective Stage */}
        <motion.div
          ref={stageRef}
          style={
            shouldReduceMotion
              ? undefined
              : {
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
              }
          }
          className="relative w-full"
        >
          {/* Outer Jharokha Double-Line Gold Frame */}
          <div
            className={`relative w-full rounded-t-[999px] p-1.5 border bg-[#F9F1E9] transition-all duration-500 ${isHighlighted
              ? 'lg:-translate-y-2 border-[#E4B765] shadow-[0_20px_42px_-8px_rgba(62,7,17,0.18),0_0_26px_-6px_rgba(228,183,101,0.45)]'
              : isMobileCenter
                ? 'border-[#E4B765] shadow-[0_18px_38px_-8px_rgba(62,7,17,0.16),0_0_24px_-6px_rgba(228,183,101,0.42)] lg:border-[#E4B765]/75 lg:shadow-[0_12px_28px_-10px_rgba(62,7,17,0.12),0_0_22px_-12px_rgba(228,183,101,0.3)]'
                : 'border-[#E4B765]/75 shadow-[0_12px_28px_-10px_rgba(62,7,17,0.12),0_0_22px_-12px_rgba(228,183,101,0.3)]'
              }`}
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Traced Gold Jharokha Arch Outline Drawn On Scroll Reveal */}
            <svg
              viewBox="0 0 200 266"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible"
            >
              <motion.path
                d="M 1 265 L 1 100 A 99 99 0 0 1 199 100 L 199 265 Z"
                fill="none"
                stroke="#E4B765"
                strokeWidth="1.5"
                vectorEffect="non-scaling-stroke"
                variants={archDrawVariants}
              />
            </svg>

            <MehrabCrownOrnament active={isHighlighted || isMobileCenter} />

            {/* Inner Arch Image Mask */}
            <div className="relative aspect-[3/4] w-full overflow-hidden rounded-t-[999px] bg-[#3E0711]/10">
              <img
                src={mood.image}
                alt={`${mood.title} — ${mood.subtitle}`}
                width={400}
                height={533}
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 17vw"
                loading="lazy"
                decoding="async"
                style={
                  mood.objectPosition
                    ? { objectPosition: mood.objectPosition }
                    : undefined
                }
                className={`h-full w-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${isHighlighted || isMobileCenter
                  ? 'scale-[1.08]'
                  : 'group-hover:scale-[1.08]'
                  }`}
              />

              {/* Subtle Bottom Gradient Inside Arch for Pill Contrast */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#3E0711]/70 via-[#3E0711]/20 to-transparent"
              />

              {/* Automatic Periodic Diagonal Liquid-Gold Zari Light Sweep */}
              <div
                aria-hidden="true"
                style={{
                  animationDelay: `${index * 0.55}s`,
                  background:
                    'linear-gradient(115deg, transparent 28%, rgba(228,183,101,0.28) 49%, rgba(249,241,233,0.22) 52%, transparent 72%)',
                }}
                className="zari-ambient-sweep pointer-events-none absolute inset-0 z-10"
              />

              {/* Intense Gold Shimmer Sweep on Hover */}
              {isHovered && !shouldReduceMotion && (
                <motion.div
                  key={`hover-shimmer-${mood.slug}`}
                  aria-hidden="true"
                  initial={{ x: '-120%' }}
                  animate={{ x: '140%' }}
                  transition={{
                    duration: 0.8,
                    ease: LUXURY_EASE,
                  }}
                  className="pointer-events-none absolute inset-0 z-10"
                  style={{
                    background:
                      'linear-gradient(115deg, transparent 20%, rgba(228,183,101,0.58) 50%, transparent 80%)',
                  }}
                />
              )}

              {/* Floating Royal Maroon Action Pill Inside Bottom Curve */}
              <div
                className={`pointer-events-none absolute inset-x-0 bottom-3.5 z-20 flex justify-center px-2 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${isHighlighted
                  ? 'opacity-100 translate-y-0'
                  : isMobileCenter
                    ? 'opacity-100 translate-y-0 lg:opacity-0 lg:translate-y-2.5 lg:group-hover:opacity-100 lg:group-hover:translate-y-0'
                    : 'opacity-0 translate-y-2.5 lg:group-hover:opacity-100 lg:group-hover:translate-y-0'
                  }`}
              >
                <span className="inline-flex items-center gap-1 rounded-full border border-[#E4B765]/60 bg-[#3E0711]/95 px-3.5 py-1.5 font-sans text-[10px] font-medium uppercase tracking-[0.15em] text-[#E4B765] shadow-lg backdrop-blur-sm whitespace-nowrap">
                  <span>Explore Collection</span>
                  <span aria-hidden="true">→</span>
                </span>
              </div>
            </div>

            {/* Inner Gold Arch Border Shifted Forward in Z-Space for 3D Shadow-Box Depth */}
            <div
              aria-hidden="true"
              style={{
                transform:
                  !shouldReduceMotion && isHovered
                    ? 'translateZ(18px)'
                    : 'translateZ(0px)',
              }}
              className={`pointer-events-none absolute inset-1.5 z-20 rounded-t-[999px] border transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${isHighlighted || isMobileCenter
                ? 'border-[#E4B765]/90'
                : 'border-[#E4B765]/50'
                }`}
            />
          </div>
        </motion.div>

        {/* Centered Typography & Expanding Center-Out Gold Underline */}
        <h3
          className={`font-sans text-[11px] font-semibold uppercase tracking-[0.2em] mt-4 transition-colors duration-300 ${isHighlighted || isMobileCenter
            ? 'text-[#3E0711]'
            : 'text-[#3E0711]/90 group-hover:text-[#3E0711]'
            }`}
        >
          {mood.title}
        </h3>

        <span
          aria-hidden="true"
          className={`mt-1.5 h-[1.5px] w-12 origin-center bg-[#E4B765] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${isHighlighted
            ? 'scale-x-100'
            : isMobileCenter
              ? 'scale-x-100 lg:scale-x-0 lg:group-hover:scale-x-100'
              : 'scale-x-0 lg:group-hover:scale-x-100'
            }`}
        />

        <p className="font-sans text-[11px] text-[#3E0711]/65 mt-1 leading-snug">
          {mood.subtitle}
        </p>
      </button>
    </motion.div>
  );
};

export const SixMoodsSection: React.FC<SixMoodsSectionProps> = ({
  activeMoodSlug,
  onSelectMood,
  onSelectMoodCategory,
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [selectedMood, setSelectedMood] = useState<MoodSlug | null>(null);
  const [mobileCenterIndex, setMobileCenterIndex] = useState<number>(0);

  const carouselRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const shouldReduceMotion = Boolean(useReducedMotion());

  const effectiveSelectedSlug = selectedMood ?? activeMoodSlug ?? 'wedding-edit';
  const activeMoodItem =
    MOOD_ARCHES.find((mood) => mood.slug === effectiveSelectedSlug) ?? MOOD_ARCHES[0];
  const weddingPromoMood = MOOD_ARCHES[0];

  const updateMobileCenterCard = useCallback(() => {
    const container = carouselRef.current;
    if (!container || window.innerWidth >= 1024) return;

    const containerCenter = container.scrollLeft + container.clientWidth / 2;
    let closestIndex = 0;
    let closestDistance = Number.POSITIVE_INFINITY;

    cardRefs.current.forEach((card, idx) => {
      if (!card) return;
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const distance = Math.abs(containerCenter - cardCenter);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = idx;
      }
    });

    setMobileCenterIndex(closestIndex);
  }, []);

  useEffect(() => {
    updateMobileCenterCard();
    window.addEventListener('resize', updateMobileCenterCard, { passive: true });
    return () => window.removeEventListener('resize', updateMobileCenterCard);
  }, [updateMobileCenterCard]);

  const handleCarouselScroll = () => {
    window.requestAnimationFrame(updateMobileCenterCard);
  };

  const handleMoodClick = (mood: MoodItem) => {
    setSelectedMood(mood.slug);
    onSelectMood?.(mood.slug);
  };

  return (
    <section
      id="six-moods"
      aria-labelledby="six-moods-heading"
      className="relative w-full overflow-hidden bg-[#F9F1E9] py-14 sm:py-16 md:py-24 px-5 sm:px-6 md:px-12 lg:px-16"
    >
      {/* Subtle Woven Silk-Grain Texture Overlay (Hidden on Phones) */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:block absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(228,183,101,0.08) 0px, rgba(228,183,101,0.08) 1px, transparent 1px, transparent 18px), repeating-linear-gradient(90deg, rgba(62,7,17,0.03) 0px, rgba(62,7,17,0.03) 1px, transparent 1px, transparent 18px)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Asymmetric Split Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 md:gap-6 mb-8 md:mb-14">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: LUXURY_EASE }}
          >
            <p className="font-sans text-[12px] font-medium uppercase tracking-[0.12em] md:tracking-[0.25em] text-[#9E6B1E]">
              THE ANUSAYA ARCHIVE
            </p>
            <h2
              id="six-moods-heading"
              className="font-serif text-[28px] sm:text-[32px] md:text-5xl lg:text-[56px] leading-[1.1] mt-2 font-normal text-[#3E0711]"
            >
              Six Moods.{' '}
              <span className="italic text-[#B88428]">Timeless Drapes.</span>
            </h2>
          </motion.div>

          <motion.p
            initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, delay: 0.15, ease: LUXURY_EASE }}
            className="max-w-md font-sans text-[15px] leading-[1.6] text-[#3E0711]/80"
          >
            Handpicked sarees for every moment—from quiet morning pujas to grand
            wedding celebrations. Pick a mood to explore.
          </motion.p>
        </div>

        {/* MOBILE ONLY (<768px): Vertical 4:5 Active Mood Image + 40px Snap Mood Chips + Full-Width Wedding Edit Promo */}
        <div className="md:hidden space-y-5">
          {/* Active Mood 4:5 Image Centered up to 360px */}
          <div className="mx-auto w-full max-w-[360px]">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[20px] border border-[#E4B765]/75 bg-[#3E0711]/10 shadow-[0_14px_30px_-12px_rgba(62,7,17,0.2)]">
              <img
                src={activeMoodItem.image}
                alt={`${activeMoodItem.title} — ${activeMoodItem.subtitle}`}
                width={360}
                height={450}
                loading="lazy"
                decoding="async"
                style={
                  activeMoodItem.objectPosition
                    ? { objectPosition: activeMoodItem.objectPosition }
                    : undefined
                }
                className="h-full w-full object-cover object-top"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#3E0711]/85 via-[#3E0711]/35 to-transparent"
              />
              <div className="absolute inset-x-4 bottom-4 text-left">
                <span className="inline-block rounded-full bg-[#3E0711]/90 border border-[#E4B765]/50 px-3 py-1 font-sans text-[12px] uppercase tracking-[0.12em] text-[#E4B765]">
                  {activeMoodItem.pillText}
                </span>
                <p className="mt-1.5 font-serif text-xl text-[#F9F1E9]">
                  {activeMoodItem.title}
                </p>
              </div>
            </div>
          </div>

          {/* Horizontal Scroll Mood Chips Row (8px gap, snap-x, right-edge fade, 40px tall) */}
          <div className="relative -mx-5 sm:-mx-6">
            <div
              role="tablist"
              aria-label="Mood collections"
              className="mobile-scroll-fade flex overflow-x-auto snap-x snap-mandatory scroll-px-5 sm:scroll-px-6 no-scrollbar gap-2 px-5 sm:px-6 pb-1"
            >
              {MOOD_ARCHES.map((mood) => {
                const isSelected = activeMoodItem.slug === mood.slug;
                return (
                  <button
                    key={`mobile-chip-${mood.slug}`}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleMoodClick(mood)}
                    className={`inline-flex h-[40px] shrink-0 snap-start items-center rounded-full border px-4 font-sans text-xs font-semibold uppercase tracking-[0.12em] whitespace-nowrap transition-colors cursor-pointer ${isSelected
                      ? 'border-[#3E0711] bg-[#3E0711] text-[#F9F1E9]'
                      : 'border-[#C9963B]/50 bg-[#FFFDF9] text-[#3E0711]'
                      }`}
                  >
                    {mood.title}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Full-Width Wedding Edit Promo Card Below Chips */}
          <div className="rounded-[20px] border border-[#E4B765]/70 bg-[#FFFDF9] p-5 shadow-[0_12px_28px_rgba(62,7,17,0.08)]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-sans text-[12px] font-semibold uppercase tracking-[0.12em] text-[#9E6B1E]">
                {weddingPromoMood.title}
              </span>
              <span className="rounded-full bg-[#3E0711] px-2.5 py-0.5 font-sans text-[12px] text-[#F9F1E9]">
                {weddingPromoMood.pillText}
              </span>
            </div>
            <p className="mt-2 font-serif text-[22px] leading-snug text-[#3E0711]">
              {activeMoodItem.subtitle}
            </p>
            <p className="mt-1.5 font-sans text-[15px] leading-[1.6] text-[#3E0711]/80 line-clamp-2">
              {activeMoodItem.description}
            </p>
            <button
              type="button"
              onClick={() => onSelectMoodCategory(activeMoodItem.catalogCategory)}
              className="mt-4 inline-flex w-full min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#3E0711] px-5 py-3 font-sans text-xs font-semibold uppercase tracking-[0.12em] text-[#F9F1E9] transition-colors hover:bg-[#5E1120] cursor-pointer"
            >
              <span>Explore {activeMoodItem.catalogCategory}</span>
              <ArrowRight className="h-4 w-4 text-[#E4B765]" />
            </button>
          </div>
        </div>

        {/* DESKTOP/TABLET (>=768px): Original Archway Grid Untouched */}
        <motion.div
          ref={carouselRef}
          onScroll={handleCarouselScroll}
          variants={gridVariants}
          initial={shouldReduceMotion ? 'visible' : 'hidden'}
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="hidden md:grid md:grid-cols-3 lg:grid-cols-6 md:gap-5 xl:gap-6"
        >
          {MOOD_ARCHES.map((mood, index) => (
            <MoodArchCard
              key={mood.slug}
              mood={mood}
              index={index}
              isHovered={hoveredIndex === index}
              isDimmed={hoveredIndex !== null && hoveredIndex !== index}
              isSelected={effectiveSelectedSlug === mood.slug}
              isMobileCenter={mobileCenterIndex === index}
              shouldReduceMotion={shouldReduceMotion}
              cardRef={(el) => {
                cardRefs.current[index] = el;
              }}
              onHoverStart={() => setHoveredIndex(index)}
              onHoverEnd={() =>
                setHoveredIndex((prev) => (prev === index ? null : prev))
              }
              onSelect={() => handleMoodClick(mood)}
            />
          ))}
        </motion.div>

        {/* Interactive Mood Preview Bar (Desktop >= 768px Only) */}
        <AnimatePresence mode="wait">
          {activeMoodItem && (
            <motion.div
              key={activeMoodItem.slug}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: LUXURY_EASE }}
              className="hidden md:block mt-10 border border-[#E4B765]/70 bg-[#FFFDF9]/85 px-6 py-5 shadow-[0_14px_32px_rgba(62,7,17,0.08)] backdrop-blur-xs"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9E6B1E]">
                      {activeMoodItem.title}
                    </span>
                    <span className="rounded-full bg-[#3E0711] px-2.5 py-0.5 font-sans text-[10px] uppercase tracking-[0.16em] text-[#F9F1E9]">
                      {activeMoodItem.pillText}
                    </span>
                  </div>
                  <p className="font-serif text-xl text-[#3E0711]">
                    {activeMoodItem.subtitle}
                  </p>
                  <p className="font-sans text-xs sm:text-sm text-[#3E0711]/75 max-w-2xl">
                    {activeMoodItem.description}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      onSelectMoodCategory(activeMoodItem.catalogCategory)
                    }
                    className="inline-flex items-center gap-2 bg-[#3E0711] px-5 py-2.5 font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F9F1E9] transition-colors hover:bg-[#5E1120] cursor-pointer"
                  >
                    <span>Explore {activeMoodItem.catalogCategory}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#E4B765]" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedMood(null)}
                    aria-label="Close mood preview"
                    className="inline-flex h-9 w-9 items-center justify-center border border-[#E4B765]/60 text-[#3E0711]/75 transition-colors hover:border-[#3E0711] hover:text-[#3E0711] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Subtle Gold Divider & Clean CTA (Desktop >= 768px Only) */}
        <div className="hidden md:block mt-12 text-center">
          <div className="w-16 h-[1px] bg-[#E4B765]/60 mx-auto mb-5" />
          <button
            type="button"
            onClick={() =>
              onSelectMoodCategory(
                activeMoodItem ? activeMoodItem.catalogCategory : 'New Arrivals'
              )
            }
            className="text-xs uppercase tracking-[0.22em] text-[#3E0711] hover:text-[#9E6B1E] transition-colors inline-flex items-center gap-2 font-medium cursor-pointer"
          >
            <span>Tap any mood to explore sarees</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </section>
  );
};
