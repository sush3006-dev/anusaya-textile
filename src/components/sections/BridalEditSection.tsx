import React, { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, MapPin, ShoppingBag } from 'lucide-react';
import { formatINR } from '../../data/mockData';
import { tryTheLookByMood, type MoodSlug } from '../../data/tryTheLookData';
import { estimatePincodeDelivery } from '../../context/CartContext';
import type { CartItem } from '../../types/store';
import { HeritageOriginTag } from '../ui/HeritageOriginTag';

interface BridalEditSectionProps {
  onTryLook?: (moodSlug: MoodSlug, lookIndex: number) => void;
  onAddToCart?: (item: CartItem, openDrawer?: boolean) => void;
  onBuyNow?: (item: CartItem) => void;
}

export interface BridalCeremonyLook {
  id: string;
  indexLabel: string;
  ceremony: string;
  marathiCeremony: string;
  title: string;
  subtitle: string;
  weaveNote: string;
  craftDetail: string;
  image: string;
  fallbackGradient: string;
  moodSlug: Exclude<MoodSlug, 'gifting-edit'>;
  lookIndex: number;
}

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

export const BRIDAL_CEREMONY_LOOKS: BridalCeremonyLook[] = [
  {
    id: 'haldi-ceremony',
    indexLabel: '01',
    ceremony: 'Haldi Ceremony',
    marathiCeremony: 'हळदी समारंभ · मंगल प्रभात',
    title: 'Mangal Haldi Mustard Silk',
    subtitle: 'Auspicious morning ritual · Gotapatti & gold zardozi',
    weaveNote:
      'Sun-kissed turmeric yellow pure silk illuminated with delicate antique-gold floral zardozi, scalloped gotapatti veil border, and pearl rani-haar.',
    craftDetail: 'Hand-embroidered floral vine jaal · Coordinated sheer bridal veil',
    image: '/images/bridal-edit/4.webp',
    fallbackGradient:
      'linear-gradient(155deg, #D99B1E 0%, #9E680D 58%, #3E0711 100%)',
    moodSlug: 'bridal-edit',
    lookIndex: 0,
  },
  {
    id: 'mehendi-ceremony',
    indexLabel: '02',
    ceremony: 'Mehendi Ceremony',
    marathiCeremony: 'मेहंदी सोहळा · सृजनशील हरित रंग',
    title: 'Shubh Mehendi Emerald Silk',
    subtitle: 'Festive botanical drape · Antique bronze & zari jaal',
    weaveNote:
      'Deep forest-emerald drape adorned with antique bronze leaf zardozi, fine scallop edging, and an airy trailing veil built for joyful daytime festivities.',
    craftDetail: 'Dense botanical gold-work hem · Matching sheer emerald veil',
    image: '/images/bridal-edit/2.webp',
    fallbackGradient:
      'linear-gradient(155deg, #1E5B3F 0%, #123827 58%, #2B080E 100%)',
    moodSlug: 'bridal-edit',
    lookIndex: 1,
  },
  {
    id: 'engagement-roka',
    indexLabel: '03',
    ceremony: 'Engagement / Roka',
    marathiCeremony: 'साखरपुडा · नाजूक गुलाबी साज',
    title: 'Rose Blush Champagne Silk',
    subtitle: 'Modern ceremonial grace · Kundan & pearl zardozi',
    weaveNote:
      'Soft rose-blush tissue and embroidered net silk catching luminous kundan highlights and scalloped antique zari motifs for an understated royal ring ceremony.',
    craftDetail: 'Pearl-and-gold resham border · Trailing champagne veil',
    image: '/images/bridal-edit/3.webp',
    fallbackGradient:
      'linear-gradient(155deg, #C78C8C 0%, #8C5658 58%, #3E0711 100%)',
    moodSlug: 'bridal-edit',
    lookIndex: 2,
  },
  {
    id: 'wedding-muhurat',
    indexLabel: '04',
    ceremony: 'Wedding Muhurat',
    marathiCeremony: 'लग्न मुहूर्त · अस्सल वधू शालू',
    title: 'Royal Vermilion Bridal Shalu',
    subtitle: 'Sacred bridal heirloom · Heavy Yeola Paithani & zari',
    weaveNote:
      'Pure kumkum-crimson bridal weave enriched with opulent temple-and-vine gold zardozi along the pallu and wide grand border for the sacred pheras.',
    craftDetail: 'Heirloom bridal zari pallu · Full-length vermilion ceremony veil',
    image: '/images/bridal-edit/1.webp',
    fallbackGradient:
      'linear-gradient(155deg, #9E1924 0%, #640D15 58%, #2B080E 100%)',
    moodSlug: 'bridal-edit',
    lookIndex: 3,
  },
  {
    id: 'sangeet-night',
    indexLabel: '05',
    ceremony: 'Sangeet Night',
    marathiCeremony: 'संगीत संध्या · शाही रात्ररंग',
    title: 'Midnight Sapphire Evening Silk',
    subtitle: 'Celebratory evening shimmer · Gold cutdana & sequin work',
    weaveNote:
      'Deep sapphire-navy silhouette gleaming with hand-applied gold cutdana embroidery, fluid drape movement, and a dramatic starlit ceremonial veil.',
    craftDetail: 'Hand-sewn gold cutdana border · Evening-weight drape',
    image: '/images/bridal-edit/5.webp',
    fallbackGradient:
      'linear-gradient(155deg, #1E3266 0%, #101D3D 58%, #2B080E 100%)',
    moodSlug: 'bridal-edit',
    lookIndex: 4,
  },
];

export const BridalEditSection: React.FC<BridalEditSectionProps> = ({
  onTryLook,
  onAddToCart,
  onBuyNow,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [activeIndex, setActiveIndex] = useState<number>(3); // Start on Wedding Muhurat or let user explore all 5
  const [sheenTick, setSheenTick] = useState<number>(0);
  const [expandedNote, setExpandedNote] = useState<boolean>(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [pinInput, setPinInput] = useState('');
  const [pinCheckResult, setPinCheckResult] = useState<{
    valid: boolean;
    message: string;
  } | null>(null);

  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeLook = BRIDAL_CEREMONY_LOOKS[activeIndex] ?? BRIDAL_CEREMONY_LOOKS[0];
  const bridalMoodLook = tryTheLookByMood['bridal-edit']?.[activeLook.lookIndex];
  const activeSareePrice = bridalMoodLook?.hotspots[0]?.price ?? 48500;

  const buildBridalCartItem = (): CartItem => ({
    id: `bridal-ceremony-${activeLook.id}`,
    catalogId: 'kanjivaram-devayani-maroon',
    name: activeLook.title,
    sku: `AT-BRD-0${activeLook.lookIndex + 1}`,
    weaveType: bridalMoodLook?.weaveType ?? activeLook.ceremony,
    shadeName: activeLook.ceremony,
    priceINR: activeSareePrice,
    quantity: 1,
    image: activeLook.image,
    imageFilterClass: '!object-contain bg-[#F5E9DC] p-1',
    fallbackGradient: activeLook.fallbackGradient,
  });

  const handlePinCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const res = estimatePincodeDelivery(pinInput);
    setPinCheckResult({
      valid: res.valid,
      message: res.valid ? `${res.etaText} · ${res.cityHint}` : res.dispatchNote,
    });
  };

  const handleSelectLook = useCallback(
    (idx: number) => {
      if (idx === activeIndex) return;
      setActiveIndex(idx);
      setExpandedNote(false);
      setSheenTick((t) => t + 1);
    },
    [activeIndex],
  );

  const handleCardKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    idx: number,
  ) => {
    const total = BRIDAL_CEREMONY_LOOKS.length;
    let nextIdx: number | null = null;

    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIdx = (idx + 1) % total;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIdx = (idx - 1 + total) % total;
    }

    if (nextIdx !== null) {
      event.preventDefault();
      handleSelectLook(nextIdx);
      cardRefs.current[nextIdx]?.focus();
    }
  };

  const handleExploreLook = () => {
    if (onTryLook) {
      onTryLook(activeLook.moodSlug, activeLook.lookIndex);
      return;
    }
    const target = document.getElementById('try-the-look');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="bridal-edit"
      aria-labelledby="bridal-edit-heading"
      className="scroll-mt-20 relative w-full overflow-hidden bg-[#F9F3EE]"
      style={{
        backgroundImage:
          'radial-gradient(ellipse at 50% 24%, rgba(228, 183, 101, 0.14) 0%, transparent 65%)',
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

      {/* Top Antique-Gold Diamond Hairline Divider */}
      <div
        aria-hidden="true"
        className="relative z-10 mx-auto flex max-w-[1360px] items-center justify-center px-5 sm:px-6 pt-8 md:pt-10 md:px-12"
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

      <div className="relative z-10 mx-auto max-w-[1360px] px-5 sm:px-6 py-14 sm:py-16 md:px-12 md:py-20">
        {/* Section Header */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: LUXURY_EASE }}
          className="text-center"
        >
          <p className="font-sans text-[12px] md:text-[11px] font-semibold uppercase tracking-[0.12em] md:tracking-[0.22em] text-[#C9963B]">
            THE BRIDAL EDIT · वधू विशेष संग्रह
          </p>

          <h2
            id="bridal-edit-heading"
            className="mt-2.5 font-serif text-[28px] sm:text-[32px] lg:text-[50px] font-normal leading-[1.08] tracking-[-0.015em] text-[#3E0711]"
          >
            Curated for Every{' '}
            <em
              className="italic font-normal bg-clip-text text-transparent"
              style={{
                backgroundImage:
                  'linear-gradient(110deg, #8F5B14 0%, #C9963B 52%, #7E4E12 100%)',
              }}
            >
              Sacred Ceremony
            </em>
          </h2>

          <p className="mx-auto mt-3 max-w-[640px] font-sans text-[15px] leading-[1.6] md:text-[14.5px] md:leading-relaxed text-[#5C4D46]">
            Five ceremonial bridal drapes guiding every blessing—from joyful Haldi and
            Mehendi mornings to the sacred Muhurat Shalu and starlit Sangeet.
          </p>
        </motion.div>

        {/* Large Luminous Studio Spotlight Stage */}
        <div className="mt-7 md:mt-10 grid grid-cols-1 items-center gap-6 md:gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left 6 Cols: Luminous Warm Ivory-Champagne Pedestal (4:5 aspect ratio max 360px on Mobile) */}
          <div className="lg:col-span-6">
            <div
              className="relative mx-auto aspect-[4/5] w-full max-w-[360px] md:max-w-[460px] overflow-hidden rounded-[22px] border border-[#C9963B]/40 shadow-[0_24px_48px_-18px_rgba(43,8,14,0.16)]"
              style={{
                background:
                  'radial-gradient(circle at 50% 42%, #FFFFFF 0%, #F5E9DC 65%, #EAD8C5 100%)',
              }}
            >
              {/* Delicate Inner 1px Antique-Gold Hairline Frame */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3 z-20 rounded-[16px] border border-[#C9963B]/40"
              />

              {/* Ceremony Heritage Tag (Bottom-Left Inside Stage Frame) */}
              <HeritageOriginTag
                key={`bridal-origin-${activeLook.id}`}
                items={[
                  `${activeLook.indexLabel} / 0${BRIDAL_CEREMONY_LOOKS.length}`,
                  activeLook.ceremony,
                ]}
                compactItems={[activeLook.ceremony]}
              />

              {/* Soft Showroom Floor Shadow Under Mannequin Hem */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-5 left-1/2 z-10 h-6 w-3/5 -translate-x-1/2 rounded-full blur-md"
                style={{
                  background:
                    'radial-gradient(ellipse at center, rgba(62, 7, 17, 0.2) 0%, transparent 72%)',
                }}
              />

              {/* Transparent Cutout Saree Mannequin (object-contain so full trailing veil is never cropped) */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeLook.id}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.96 }
                  }
                  animate={{ opacity: 1, scale: 1 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.98 }
                  }
                  transition={{
                    duration: prefersReducedMotion ? 0.2 : 0.45,
                    ease: LUXURY_EASE,
                  }}
                  style={{ willChange: 'transform, opacity' }}
                  className="relative z-15 h-full w-full px-4 pt-11 pb-4 md:px-5 md:pt-12 md:pb-6"
                >
                  {!failedImages[activeLook.image] ? (
                    <img
                      src={activeLook.image}
                      alt={`${activeLook.ceremony} — ${activeLook.title}`}
                      loading="lazy"
                      decoding="async"
                      onError={() =>
                        setFailedImages((prev) => ({
                          ...prev,
                          [activeLook.image]: true,
                        }))
                      }
                      className="h-full w-full object-contain object-bottom drop-shadow-[0_14px_24px_rgba(62,7,17,0.16)]"
                    />
                  ) : (
                    <div
                      style={{ background: activeLook.fallbackGradient }}
                      className="flex h-full w-full items-center justify-center rounded-xl p-8 text-center"
                    >
                      <p className="font-serif text-xl text-[#F9F1E9]">
                        {activeLook.title}
                      </p>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Soft Silk Sheen Pass on Selection */}
              {sheenTick > 0 && !prefersReducedMotion && (
                <motion.div
                  key={`bridal-sheen-${sheenTick}`}
                  aria-hidden="true"
                  initial={{ x: '-140%' }}
                  animate={{ x: '165%' }}
                  transition={{ duration: 0.72, ease: LUXURY_EASE }}
                  style={{
                    mixBlendMode: 'soft-light',
                    background:
                      'linear-gradient(108deg, transparent 0%, rgba(255, 255, 255, 0.34) 48%, transparent 100%)',
                    willChange: 'transform',
                  }}
                  className="pointer-events-none absolute -inset-y-10 -left-1/3 z-25 w-2/3 rotate-12"
                />
              )}
            </div>
          </div>

          {/* Mobile Compact Horizontal Ceremony Selector Strip (36px Chips, Snap + Fade < 768px Only) */}
          <div
            role="tablist"
            aria-label="Choose bridal ceremony"
            className="mobile-scroll-fade flex md:hidden overflow-x-auto no-scrollbar snap-x snap-mandatory gap-2 -mx-5 px-5 scroll-px-5 sm:-mx-6 sm:px-6 sm:scroll-px-6 pb-1"
          >
            {BRIDAL_CEREMONY_LOOKS.map((look, idx) => {
              const isSelected = idx === activeIndex;
              const shortLabel = look.ceremony
                .replace(' Ceremony', '')
                .replace(' / Roka', '')
                .replace(' Muhurat', '')
                .replace(' Night', '');
              return (
                <button
                  key={`mobile-pill-${look.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectLook(idx)}
                  className={`snap-start inline-flex h-[36px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 font-sans text-[12px] tracking-[0.06em] font-medium whitespace-nowrap transition-colors cursor-pointer ${isSelected
                    ? 'border-[#3E0711] bg-[#3E0711] text-[#F9F1E9] shadow-sm ring-1 ring-[#C9963B]/70'
                    : 'border-[#C9963B]/45 bg-[#FFFDF9] text-[#3E0711] hover:border-[#C9963B]'
                    }`}
                >
                  <span className={isSelected ? 'text-[#E4B765]' : 'text-[#9A702C]'}>
                    {look.indexLabel}
                  </span>
                  <span>{shortLabel}</span>
                </button>
              );
            })}
          </div>

          {/* Right 6 Cols: Editorial Ceremony Story & Action */}
          <div className="lg:col-span-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={`detail-${activeLook.id}`}
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{
                  duration: prefersReducedMotion ? 0.2 : 0.45,
                  ease: LUXURY_EASE,
                }}
              >
                <div className="inline-flex items-center gap-2 rounded-full border border-[#C9963B]/45 bg-[#FFFDF9] px-3.5 py-1">
                  <span className="font-sans text-[12px] md:text-[10.5px] font-semibold uppercase tracking-[0.12em] md:tracking-[0.18em] text-[#3E0711]">
                    Ceremony {activeLook.indexLabel} · {activeLook.ceremony}
                  </span>
                </div>

                <h3 className="mt-4 font-serif text-[22px] sm:text-[26px] md:text-[38px] font-normal leading-[1.15] text-[#3E0711]">
                  {activeLook.title}
                </h3>

                <p className="mt-2 font-sans text-[13px] md:text-[13.5px] font-medium tracking-[0.04em] text-[#9A702C]">
                  {activeLook.subtitle}
                </p>

                <p
                  className="mt-4 border-l-2 border-[#C9963B] pl-4 text-[17px] leading-[1.6] text-[#3E0711]"
                  style={{ fontFamily: "'Tiro Devanagari Marathi', serif" }}
                >
                  {activeLook.marathiCeremony}
                </p>

                <p
                  className={`mt-4 font-sans text-[15px] leading-[1.6] md:leading-[1.75] text-[#5C4D46] ${expandedNote ? '' : 'line-clamp-3 md:line-clamp-none'
                    }`}
                >
                  {activeLook.weaveNote}
                </p>
                <button
                  type="button"
                  onClick={() => setExpandedNote((prev) => !prev)}
                  className="mt-1 inline-flex min-h-[44px] items-center font-sans text-[14px] font-semibold text-[#3E0711] underline underline-offset-4 md:hidden cursor-pointer"
                >
                  {expandedNote ? 'Read less' : 'Read more'}
                </button>

                <div className="mt-5 flex items-baseline justify-between gap-4 border-t border-b border-[#C9963B]/25 py-3.5">
                  <div>
                    <p className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#9A702C]">
                      Craft &amp; Trousseau Finish
                    </p>
                    <p className="mt-1 font-sans text-[13.5px] text-[#3E0711]">
                      {activeLook.craftDetail}
                    </p>
                  </div>
                  <span className="tabular-price shrink-0 font-serif text-2xl font-semibold text-[#3E0711]">
                    {formatINR(activeSareePrice)}
                  </span>
                </div>

                {/* 6-Digit Indian Pincode Quick Check */}
                <form
                  onSubmit={handlePinCheck}
                  className="mt-4 flex flex-wrap items-center gap-2"
                >
                  <div className="relative flex-1 min-w-[180px]">
                    <MapPin className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#C9963B]" />
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={pinInput}
                      onChange={(e) =>
                        setPinInput(e.target.value.replace(/\D/g, '').slice(0, 6))
                      }
                      placeholder="Enter 6-digit PIN (e.g. 411001)"
                      aria-label="Check delivery pincode for bridal saree"
                      className="tabular-price min-h-[44px] w-full rounded-full border border-[#C9963B]/55 bg-[#FFFDF9] py-2 pr-3 pl-8 font-sans text-xs text-[#2B080E] placeholder:text-[#7A6356] focus:border-[#3E0711] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="min-h-[44px] rounded-full border border-[#C9963B]/65 bg-[#FFFDF9] px-4 font-sans text-xs font-semibold text-[#3E0711] hover:bg-[#F5E9DC] cursor-pointer"
                  >
                    Check Delivery
                  </button>
                </form>

                {pinCheckResult && (
                  <p
                    className={`mt-1.5 font-sans text-xs font-medium ${
                      pinCheckResult.valid ? 'text-[#166534]' : 'text-[#8F1922]'
                    }`}
                  >
                    {pinCheckResult.message}
                  </p>
                )}

                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => onAddToCart?.(buildBridalCartItem(), true)}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border-2 border-[#3E0711] bg-transparent px-6 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#3E0711] transition-colors hover:bg-[#F5E9DC] cursor-pointer"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    <span>Add to Bag</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onBuyNow?.(buildBridalCartItem())}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#3E0711] px-6 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#F9F1E9] shadow-[0_12px_28px_-10px_rgba(62,7,17,0.45)] transition-colors hover:bg-[#2B080E] cursor-pointer"
                  >
                    <span>Buy Now · {formatINR(activeSareePrice)}</span>
                  </button>
                </div>

                <div className="mt-3">
                  <button
                    type="button"
                    onClick={handleExploreLook}
                    className="group inline-flex min-h-[44px] items-center gap-2 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#3E0711] underline decoration-[#C9963B] underline-offset-4 hover:opacity-80 cursor-pointer"
                  >
                    <span>Explore in Try the Look</span>
                    <ArrowRight
                      aria-hidden="true"
                      className="h-3.5 w-3.5 text-[#C9963B] transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* All 5 Bridal Ceremony Cutouts Gallery Strip (Tablet & Desktop >= 768px Only) */}
        <div
          role="tablist"
          aria-label="Select bridal ceremony look"
          className="mt-12 hidden md:grid md:grid-cols-3 lg:grid-cols-5 gap-3.5 lg:gap-4"
        >
          {BRIDAL_CEREMONY_LOOKS.map((look, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <motion.button
                key={look.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-label={`${look.indexLabel} ${look.ceremony} — ${look.title}`}
                onClick={() => handleSelectLook(idx)}
                onKeyDown={(e) => handleCardKeyDown(e, idx)}
                whileHover={prefersReducedMotion ? undefined : { y: -4 }}
                transition={{ duration: 0.25, ease: LUXURY_EASE }}
                className={`group flex flex-col overflow-hidden rounded-2xl border p-2.5 text-left transition-colors duration-250 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E4B765] ${isSelected
                  ? 'border-[#3E0711] bg-[#3E0711] text-[#F9F1E9] shadow-[0_16px_32px_-14px_rgba(62,7,17,0.5)] ring-1 ring-[#E4B765]/75'
                  : 'border-[#C9963B]/40 bg-[#FFFDF9] text-[#3E0711] hover:border-[#C9963B]'
                  }`}
              >
                {/* Luminous Champagne-Ivory Pedestal Inside Card */}
                <div
                  className="relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-[#C9963B]/40"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 42%, #FFFFFF 0%, #F5E9DC 65%, #EAD8C5 100%)',
                  }}
                >
                  {/* Soft Floor Shadow */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-2 left-1/2 h-3 w-3/5 -translate-x-1/2 rounded-full blur-xs"
                    style={{
                      background:
                        'radial-gradient(ellipse at center, rgba(62, 7, 17, 0.18) 0%, transparent 72%)',
                    }}
                  />

                  <span
                    className={`pointer-events-none absolute top-2 left-2 z-10 rounded-full px-2 py-0.5 font-sans text-[9.5px] font-semibold tracking-[0.14em] ${isSelected
                      ? 'bg-[#3E0711] text-[#E4B765]'
                      : 'bg-[#FFFDF9]/90 text-[#3E0711] border border-[#C9963B]/35'
                      }`}
                  >
                    {look.indexLabel}
                  </span>

                  {!failedImages[look.image] ? (
                    <div className="h-full w-full px-2 pt-3 pb-2">
                      <img
                        src={look.image}
                        alt={`${look.ceremony} — ${look.title}`}
                        loading="lazy"
                        onError={() =>
                          setFailedImages((prev) => ({
                            ...prev,
                            [look.image]: true,
                          }))
                        }
                        className="h-full w-full object-contain object-bottom transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                  ) : (
                    <div
                      style={{ background: look.fallbackGradient }}
                      className="flex h-full w-full items-center justify-center p-3 text-center"
                    >
                      <span className="font-serif text-xs text-[#F9F1E9]">
                        {look.ceremony}
                      </span>
                    </div>
                  )}
                </div>

                {/* Card Label */}
                <div className="px-1 pt-2.5 pb-1">
                  <p
                    className={`font-sans text-[9.5px] font-semibold uppercase tracking-[0.16em] ${isSelected ? 'text-[#E4B765]' : 'text-[#9A702C]'
                      }`}
                  >
                    {look.ceremony}
                  </p>
                  <p className="mt-0.5 truncate font-serif text-[15px] leading-snug">
                    {look.title}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
