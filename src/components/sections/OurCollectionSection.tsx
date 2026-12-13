import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  ChevronDown,
  Heart,
  Search,
  ShoppingCart,
  Sparkles,
  X,
} from 'lucide-react';
import { formatINR } from '../../data/mockData';
import {
  TRY_THE_LOOK_MOODS,
  tryTheLookByMood,
  type CuratedMoodLook,
  type MoodSlug,
} from '../../data/tryTheLookData';
import type { CartItem } from '../../types/store';
import { HeritageOriginTag } from '../ui/HeritageOriginTag';

type CollectionFilterTab = 'all' | Exclude<MoodSlug, 'gifting-edit'>;
type SortOption = 'featured' | 'price-asc' | 'price-desc';

interface OurCollectionSectionProps {
  activeCategory: string | null;
  cartItems: CartItem[];
  wishlistIds: string[];
  onTryLook: (moodSlug: MoodSlug, lookIndex: number) => void;
  onToggleWishlist: (lookId: string) => void;
  onAddItemsToCart: (items: CartItem[], openDrawer?: boolean) => void;
  onRemoveItemsFromCart: (ids: string[]) => void;
  onBuyNow?: (item: CartItem) => void;
}

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

const FILTER_TABS: Array<{
  key: CollectionFilterTab;
  label: string;
  count: number;
  editHeading: string;
}> = [
    { key: 'all', label: 'All Masterpieces', count: 50, editHeading: 'All Masterpieces' },
    { key: 'wedding-edit', label: 'Kanjivaram & Bridal', count: 10, editHeading: 'Kanjivaram & Bridal' },
    { key: 'royal-heritage', label: 'Paithani & Royal', count: 10, editHeading: 'Paithani & Royal' },
    { key: 'festive-mornings', label: 'Banarasi & Festive', count: 10, editHeading: 'Banarasi & Festive' },
    { key: 'reception-party', label: 'Party & Reception', count: 10, editHeading: 'Party & Reception' },
    { key: 'everyday-grace', label: 'Everyday Grace', count: 10, editHeading: 'Everyday Grace' },
  ];

function mapExternalCategoryToTab(category: string | null): CollectionFilterTab {
  if (!category) return 'all';
  const norm = category.toLowerCase();
  if (norm === 'kanjivaram' || norm === 'bridal') return 'wedding-edit';
  if (norm === 'paithani') return 'royal-heritage';
  if (norm === 'banarasi') return 'festive-mornings';
  if (norm === 'soft silk') return 'reception-party';
  if (norm === 'organza' || norm === 'cotton') return 'everyday-grace';
  return 'all';
}

function getCraftBadge(look: CuratedMoodLook): string {
  switch (look.moodSlug) {
    case 'wedding-edit':
      return look.lookNumber % 2 === 1 ? 'BRIDAL LOOM' : 'SINGLE LOOM';
    case 'royal-heritage':
      return look.lookNumber % 2 === 1 ? 'SINGLE LOOM' : 'PURE SILK';
    case 'festive-mornings':
      return look.lookNumber % 2 === 1 ? 'HANDLOOM' : 'PURE SILK';
    case 'reception-party':
      return look.lookNumber % 2 === 1 ? 'SINGLE LOOM' : 'PURE SILK';
    case 'everyday-grace':
    default:
      return 'HANDLOOM';
  }
}

export const OurCollectionSection: React.FC<OurCollectionSectionProps> = ({
  activeCategory,
  cartItems,
  wishlistIds,
  onTryLook,
  onToggleWishlist,
  onAddItemsToCart,
  onRemoveItemsFromCart,
  onBuyNow,
}) => {
  const [selectedTab, setSelectedTab] = useState<CollectionFilterTab>('all');
  const [showAll, setShowAll] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [undoToast, setUndoToast] = useState<{
    id: number;
    message: string;
    action: 'add' | 'remove';
    items: CartItem[];
  } | null>(null);

  const undoTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setSelectedTab(mapExternalCategoryToTab(activeCategory));
    setShowAll(false);
  }, [activeCategory]);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current) {
        window.clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  // All 50 unique sarees across the 5 core collections
  const allSarees = useMemo<CuratedMoodLook[]>(
    () => [
      ...tryTheLookByMood['wedding-edit'],
      ...tryTheLookByMood['royal-heritage'],
      ...tryTheLookByMood['festive-mornings'],
      ...tryTheLookByMood['reception-party'],
      ...tryTheLookByMood['everyday-grace'],
    ],
    []
  );

  const filteredAndSortedSarees = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = allSarees.filter((look) => {
      if (selectedTab !== 'all' && look.moodSlug !== selectedTab) {
        return false;
      }
      if (!q) return true;
      const sareeSpot = look.hotspots[0];
      const moodTitle = TRY_THE_LOOK_MOODS[look.moodSlug].title;
      return (
        look.title.toLowerCase().includes(q) ||
        look.weaveType.toLowerCase().includes(q) ||
        sareeSpot.name.toLowerCase().includes(q) ||
        sareeSpot.subtitle.toLowerCase().includes(q) ||
        moodTitle.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'price-asc') {
      return [...filtered].sort((a, b) => a.hotspots[0].price - b.hotspots[0].price);
    }
    if (sortBy === 'price-desc') {
      return [...filtered].sort((a, b) => b.hotspots[0].price - a.hotspots[0].price);
    }
    return filtered;
  }, [allSarees, selectedTab, searchQuery, sortBy]);

  const [isPhoneViewport, setIsPhoneViewport] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const sync = () => setIsPhoneViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const defaultVisibleLimit = isPhoneViewport ? 6 : 8;

  const visibleSarees = useMemo(
    () =>
      showAll
        ? filteredAndSortedSarees
        : filteredAndSortedSarees.slice(0, defaultVisibleLimit),
    [filteredAndSortedSarees, showAll, defaultVisibleLimit]
  );

  const showToast = (
    message: string,
    action: 'add' | 'remove',
    items: CartItem[]
  ) => {
    if (undoTimerRef.current) {
      window.clearTimeout(undoTimerRef.current);
    }
    setUndoToast({
      id: Date.now(),
      message,
      action,
      items,
    });
    undoTimerRef.current = window.setTimeout(() => {
      setUndoToast(null);
    }, 3500);
  };

  const buildCollectionCartItem = (look: CuratedMoodLook): CartItem => {
    const sareeSpot = look.hotspots[0];
    const moodTitle = TRY_THE_LOOK_MOODS[look.moodSlug].title;
    return {
      id: `${look.id}-piece-1-Classic 6m`,
      catalogId: 'kanjivaram-devayani-maroon',
      name: sareeSpot.name,
      sku: `ATL-${look.moodSlug.slice(0, 3).toUpperCase()}-${look.lookNumber}1`,
      weaveType: look.weaveType,
      shadeName: `${moodTitle} · Classic 6m`,
      priceINR: sareeSpot.price,
      quantity: 1,
      image: look.modelImage,
      imageFilterClass: '!object-contain bg-[#F6EFEA] p-1',
      fallbackGradient: look.fallbackGradient,
    };
  };

  const handleToggleCartSaree = (
    event: React.MouseEvent<HTMLButtonElement>,
    look: CuratedMoodLook
  ) => {
    event.stopPropagation();
    const sareeSpot = look.hotspots[0];
    const matchingCartItems = cartItems.filter((item) =>
      item.id.startsWith(`${look.id}-piece-1-`)
    );

    if (matchingCartItems.length > 0) {
      onRemoveItemsFromCart(matchingCartItems.map((item) => item.id));
      showToast(
        `Removed ${sareeSpot.name} from bag`,
        'remove',
        matchingCartItems
      );
      return;
    }

    const cartItem = buildCollectionCartItem(look);
    onAddItemsToCart([cartItem], true);
  };

  const handleBuyNowSaree = (
    event: React.MouseEvent<HTMLButtonElement>,
    look: CuratedMoodLook
  ) => {
    event.stopPropagation();
    const cartItem = buildCollectionCartItem(look);
    if (onBuyNow) {
      onBuyNow(cartItem);
    } else {
      onAddItemsToCart([cartItem], true);
    }
  };

  const handleUndoToastAction = () => {
    if (!undoToast) return;
    if (undoTimerRef.current) {
      window.clearTimeout(undoTimerRef.current);
    }
    const snapshot = undoToast;
    setUndoToast(null);

    if (snapshot.action === 'add') {
      onRemoveItemsFromCart(snapshot.items.map((item) => item.id));
    } else {
      onAddItemsToCart(snapshot.items, false);
    }
  };

  const activeTabMeta = useMemo(
    () => FILTER_TABS.find((t) => t.key === selectedTab) ?? FILTER_TABS[0],
    [selectedTab]
  );

  return (
    <section
      id="collection-catalog"
      aria-labelledby="collection-catalog-heading"
      className="scroll-mt-20 relative w-full bg-[#F9F3EE] pb-14 sm:pb-16 md:pb-12"
    >
      {/* 1 & 2. Compact Architectural Luxury Atelier Header Zone */}
      <div
        className="relative overflow-hidden pt-14 pb-5 px-5 sm:px-6 md:pt-9"
        style={{
          backgroundColor: '#F9F3EE',
          backgroundImage:
            'radial-gradient(ellipse at 50% 35%, rgba(228, 183, 101, 0.14) 0%, transparent 65%)',
        }}
      >
        {/* Subtle Woven Silk-Linen Micro-Texture (Desktop/Tablet Only) */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, #3E0711 0px, #3E0711 1px, transparent 1px, transparent 10px), repeating-linear-gradient(90deg, #C9963B 0px, #C9963B 1px, transparent 1px, transparent 10px)',
          }}
        />

        {/* Subtle Corner Architectural Temple-Border Hairlines (Desktop Only) */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute inset-x-6 sm:inset-x-12 top-3.5 h-3.5 border-t border-x border-[#C9963B]/25"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute inset-x-6 sm:inset-x-12 bottom-2.5 h-3.5 border-b border-x border-[#C9963B]/25"
        />

        {/* Top Antique-Gold Hairline & Centered Diamond Filigree */}
        <div
          aria-hidden="true"
          className="relative z-10 mx-auto max-w-[1280px] flex items-center justify-center mb-3.5"
        >
          <div className="h-px flex-1 bg-[#C9963B]/25" />
          <svg viewBox="0 0 24 12" className="mx-3 h-2.5 w-5 shrink-0" fill="none">
            <path d="M12 1L17 6L12 11L7 6L12 1Z" stroke="#C9963B" strokeWidth="1" fill="#E4B765" fillOpacity="0.28" />
            <circle cx="3" cy="6" r="1.2" fill="#C9963B" />
            <circle cx="21" cy="6" r="1.2" fill="#C9963B" />
          </svg>
          <div className="h-px flex-1 bg-[#C9963B]/25" />
        </div>

        <div className="relative z-10 mx-auto max-w-[1280px]">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.55, ease: LUXURY_EASE }}
            className="text-center"
          >
            {/* Top Heritage Seal / Lotus Emblem Flanked by 36px Gold Hairlines */}
            <div className="mb-1.5 flex items-center justify-center gap-3">
              <span aria-hidden="true" className="h-px w-[36px] bg-[#C9963B]" />
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5 text-[#C9963B]"
              >
                <path
                  d="M12 3.5C14.2 7 15.2 9.8 12 14.5C8.8 9.8 9.8 7 12 3.5Z"
                  stroke="#C9963B"
                  strokeWidth="1.25"
                  fill="#E4B765"
                  fillOpacity="0.22"
                />
                <path
                  d="M12 14.5C7.6 13.4 5 10.2 5.6 6.8C8.4 8 10.6 10.8 12 14.5Z"
                  stroke="#C9963B"
                  strokeWidth="1.15"
                />
                <path
                  d="M12 14.5C16.4 13.4 19 10.2 18.4 6.8C15.6 8 13.4 10.8 12 14.5Z"
                  stroke="#C9963B"
                  strokeWidth="1.15"
                />
                <path
                  d="M6.5 17.5C9.5 19.6 14.5 19.6 17.5 17.5"
                  stroke="#C9963B"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
                <circle cx="12" cy="20.2" r="1.1" fill="#C9963B" />
              </svg>
              <span aria-hidden="true" className="h-px w-[36px] bg-[#C9963B]" />
            </div>

            {/* Burnished Gold-Bronze Eyebrow */}
            <p className="font-sans text-[12px] md:text-[10.5px] font-semibold uppercase tracking-[0.12em] md:tracking-[0.22em] text-[#9A702C]">
              HANDWOVEN HEIRLOOMS
            </p>

            {/* Editorial Serif Title */}
            <h2
              id="collection-catalog-heading"
              className="mt-1 font-serif text-[28px] sm:text-[32px] md:text-[42px] font-normal leading-[1.08] text-[#2B080E] [text-shadow:0_2px_18px_rgba(201,150,59,0.2)]"
            >
              Our <em className="italic font-normal">Collection.</em>
            </h2>

            {/* Compact Subtitle */}
            <p className="mx-auto mt-1.5 max-w-[560px] font-sans text-[15px] leading-[1.6] md:text-[13px] md:leading-relaxed text-[#5C4D46]">
              Fifty single-loom masterpieces curated across five timeless traditions.
              Select any saree to style it head-to-toe.
            </p>
          </motion.div>

          {/* 3. Luxury Curated Collection Pill Bar (Horizontally Scrollable Snap Row on Mobile) */}
          <div
            role="tablist"
            aria-label="Filter saree collections"
            className="mobile-scroll-fade md:[mask-image:none] md:[-webkit-mask-image:none] mt-5 flex flex-nowrap md:flex-wrap overflow-x-auto no-scrollbar snap-x snap-mandatory md:snap-none items-center justify-start md:justify-center gap-2 md:gap-2.5 pb-1 -mx-5 px-5 scroll-px-5 sm:-mx-6 sm:px-6 sm:scroll-px-6 md:mx-0 md:px-0 md:pb-0"
          >
            {FILTER_TABS.map((tab) => {
              const isActive = selectedTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setSelectedTab(tab.key);
                    setShowAll(false);
                  }}
                  className={`group/pill snap-start inline-flex h-[36px] md:h-auto md:min-h-[40px] shrink-0 items-center gap-[8px] rounded-full px-3.5 md:px-[18px] font-sans text-[12px] md:text-[13px] font-medium tracking-[0.06em] md:tracking-[0.02em] transition-all duration-200 cursor-pointer whitespace-nowrap ${isActive
                    ? 'border border-[#C9963B] bg-[#3E0711] text-[#F9F1E9] shadow-[0_6px_16px_rgba(62,7,17,0.16)]'
                    : 'border border-[#DFC498] bg-white/85 text-[#3E0711] hover:-translate-y-0.5 hover:border-[#3E0711]/70 hover:bg-white'
                    }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-[8px] py-[2px] font-sans text-[11px] font-medium leading-[1.2] transition-colors duration-200 [font-variant-numeric:tabular-nums] ${isActive
                      ? 'border border-[#E4B765]/35 bg-[#E4B765]/[0.18] text-[#E4B765]'
                      : 'border border-transparent bg-[#F4EBE3] text-[#7A6356] group-hover/pill:border-[#C9963B]/35 group-hover/pill:bg-[#E4B765]/[0.18] group-hover/pill:text-[#3E0711]'
                      }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Header Zone Antique-Gold Hairline & Diamond Filigree */}
        <div
          aria-hidden="true"
          className="relative z-10 mx-auto max-w-[1280px] flex items-center justify-center mt-5"
        >
          <div className="h-px flex-1 bg-[#C9963B]/25" />
          <svg viewBox="0 0 24 12" className="mx-3 h-2.5 w-5 shrink-0" fill="none">
            <path d="M12 1L17 6L12 11L7 6L12 1Z" stroke="#C9963B" strokeWidth="1" fill="#E4B765" fillOpacity="0.28" />
            <circle cx="3" cy="6" r="1.2" fill="#C9963B" />
            <circle cx="21" cy="6" r="1.2" fill="#C9963B" />
          </svg>
          <div className="h-px flex-1 bg-[#C9963B]/25" />
        </div>
      </div>

      {/* Main Compact Grid Container (max-width: 1280px) */}
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6">
        {/* Atelier Metadata Bar + Top-Right "View All" Toggle */}
        <div className="flex flex-col gap-2.5 border-b border-[#EADFD6] pb-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Left: Active Collection Italic Serif Title + Pure Handloom Certified Badge */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3.5">
            <h3 className="font-serif text-xl sm:text-[22px] italic font-normal text-[#2B080E]">
              {activeTabMeta.editHeading}
            </h3>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#DFC498]/70 bg-white/75 px-2.5 py-0.5 font-sans text-[10.5px] font-medium tracking-[0.05em] text-[#8C672A]">
              ✦ 100% Pure Handloom · Silk Mark Certified
            </span>
          </div>

          {/* Right: Search + Count + Sort Selector + Top-Right View All Toggle */}
          <div className="flex flex-wrap items-center gap-2.5 sm:justify-end">
            <div className="relative w-full sm:w-44">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#7A6356]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search weave or shade..."
                aria-label="Search sarees in collection"
                className="w-full rounded-full border border-[#E5D9D0] bg-white py-1.5 pr-7 pl-8 font-sans text-[11.5px] text-[#2B080E] placeholder:text-[#8C7A70] focus:border-[#3E0711] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search query"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[#7A6356] hover:text-[#3E0711] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <span className="font-sans text-[11.5px] font-medium text-[#5C4D46] whitespace-nowrap">
              {visibleSarees.length} of {filteredAndSortedSarees.length} sarees
            </span>

            {/* Clean Sort Selector */}
            <div className="relative inline-flex items-center">
              <label htmlFor="collection-sort-select" className="sr-only">
                Sort sarees
              </label>
              <select
                id="collection-sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="appearance-none rounded-full border border-[#E5D9D0] bg-white py-1.5 pr-7 pl-3.5 font-sans text-[11.5px] font-medium text-[#3E0711] focus:border-[#3E0711] focus:outline-none cursor-pointer"
              >
                <option value="featured">Sort by: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-[#3E0711]" />
            </div>

            {/* Top-Right View All / Show Less Pill Button (Tablet & Desktop; Mobile Renders Below Grid) */}
            {filteredAndSortedSarees.length > defaultVisibleLimit && (
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="hidden sm:inline-flex rounded-full bg-[#3E0711] px-[18px] py-2 font-sans text-xs font-medium text-[#F9F1E9] shadow-xs transition-colors hover:bg-[#520B18] cursor-pointer whitespace-nowrap"
              >
                {showAll
                  ? `Show Less (${defaultVisibleLimit})`
                  : `View All (${filteredAndSortedSarees.length})`}
              </button>
            )}
          </div>
        </div>

        {/* Compact Single-Viewport 4x2 Grid (2 cols tablet/mobile, 4 cols desktop, gap-4 = 16px) */}
        {visibleSarees.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-[#EAE0D8] bg-white px-6 py-12 text-center">
            <p className="font-serif text-2xl text-[#2B080E]">
              No sarees matched your filter.
            </p>
            <p className="mt-2 font-sans text-sm text-[#5C4D46]">
              Try clearing your search or selecting another weave tradition above.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedTab('all');
                setSearchQuery('');
              }}
              className="mt-4 rounded-full bg-[#3E0711] px-6 py-2 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#F9F1E9] hover:bg-[#520B18] cursor-pointer"
            >
              Show All 50 Sarees
            </button>
          </div>
        ) : (
          <>
            <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 lg:grid-cols-4 lg:gap-4">
              {visibleSarees.map((look) => {
                const sareeSpot = look.hotspots[0];
                const craftBadge = getCraftBadge(look);
                const isWishlisted = wishlistIds.includes(look.id);
                const isInCart = cartItems.some((item) =>
                  item.id.startsWith(`${look.id}-piece-1-`)
                );
                const fabricSubtitle =
                  sareeSpot.subtitle.split('·')[0]?.trim() ||
                  TRY_THE_LOOK_MOODS[look.moodSlug].title;

                return (
                  <article
                    key={look.id}
                    onClick={() => onTryLook(look.moodSlug, look.lookNumber - 1)}
                    className="atelier-cv-card group flex flex-col rounded-[14px] border border-[#EAE0D8] bg-white p-[10px] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:hover:-translate-y-1 sm:hover:shadow-[0_14px_30px_rgba(43,8,14,0.07)] cursor-pointer"
                  >
                    {/* Studio Image Container (3:4 on Phones, Compact 212px on Tablet/Desktop) */}
                    <div className="relative aspect-[3/4] sm:aspect-auto sm:h-[212px] w-full overflow-hidden rounded-[10px] bg-[#F6EFEA] p-2">
                      {!failedImages[look.modelImage] ? (
                        <img
                          src={look.modelImage}
                          alt={look.title}
                          width={320}
                          height={426}
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                          loading="lazy"
                          decoding="async"
                          draggable={false}
                          onError={() =>
                            setFailedImages((prev) => ({
                              ...prev,
                              [look.modelImage]: true,
                            }))
                          }
                          className="h-full w-full object-contain object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] select-none"
                        />
                      ) : (
                        <div
                          className="flex h-full w-full flex-col justify-end rounded-lg p-3 text-[#F9F1E9]"
                          style={{ backgroundImage: look.fallbackGradient }}
                        >
                          <span className="font-sans text-[11px] uppercase tracking-[0.12em] text-[#E4B765]">
                            {look.weaveType}
                          </span>
                          <span className="mt-0.5 font-serif text-sm leading-snug line-clamp-2">
                            {look.title}
                          </span>
                        </div>
                      )}

                      {/* Bottom-Left Woven Heritage Origin Badge */}
                      <HeritageOriginTag
                        items={[craftBadge]}
                        showIcon={false}
                        radiusClassName="rounded-[6px] sm:rounded-full"
                      />

                      {/* Top-Right Circular Wishlist Heart Toggle */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleWishlist(look.id);
                        }}
                        aria-label={
                          isWishlisted
                            ? `Remove ${look.title} from wishlist`
                            : `Save ${look.title} to wishlist`
                        }
                        className="absolute top-2 right-2 z-10 inline-flex h-9 w-9 sm:h-7 sm:w-7 items-center justify-center rounded-full bg-white text-[#3E0711] shadow-[0_3px_10px_rgba(43,8,14,0.12)] transition-transform duration-200 hover:scale-105 cursor-pointer"
                      >
                        <Heart
                          className={`h-4 w-4 sm:h-3.5 sm:w-3.5 transition-colors ${isWishlisted
                            ? 'fill-[#3E0711] text-[#3E0711]'
                            : 'text-[#3E0711]'
                            }`}
                        />
                      </button>

                      {/* Subtle Hover Quick-Action Pill */}
                      <div className="pointer-events-none hidden sm:flex absolute inset-x-0 bottom-12 z-10 justify-center opacity-0 translate-y-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#3E0711]/92 px-3 py-1 font-sans text-[10px] font-medium tracking-[0.08em] text-[#F9F1E9] shadow-md backdrop-blur-sm">
                          <Sparkles className="h-2.5 w-2.5 text-[#E4B765]" />
                          <span>Try the Look</span>
                        </span>
                      </div>
                    </div>

                    {/* Footer Typography & Full-Width Mobile Add Button */}
                    <div className="mt-2.5 flex flex-1 flex-col justify-between px-0.5">
                      <div>
                        <p className="truncate font-sans text-[12px] md:text-[11px] text-[#8C7A70]">
                          {look.weaveType} · {fabricSubtitle}
                        </p>
                        <h3
                          title={look.title}
                          aria-label={look.title}
                          className="mt-0.5 line-clamp-2 md:truncate font-serif text-[15px] font-medium leading-snug text-[#2B080E] transition-colors group-hover:text-[#3E0711]"
                        >
                          {look.title}
                        </h3>
                      </div>

                      {/* Bottom Price & Add to Bag / Buy Now Row */}
                      <div className="mt-2 flex flex-col gap-2 border-t border-[#F2E9E1] pt-2">
                        <span className="tabular-price font-sans text-[15px] md:text-[14px] font-semibold md:font-bold text-[#2B080E]">
                          {formatINR(sareeSpot.price)}
                        </span>

                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => handleToggleCartSaree(e, look)}
                            aria-label={
                              isInCart
                                ? `Remove ${sareeSpot.name} from bag`
                                : `Add ${sareeSpot.name} to bag`
                            }
                            className={`group/add inline-flex min-h-[40px] md:min-h-[34px] items-center justify-center gap-1 rounded-full px-2 font-sans text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                              isInCart
                                ? 'border border-[#3E0711] bg-[#F5E9DC] text-[#3E0711] hover:border-[#6B1222] hover:text-[#6B1222]'
                                : 'border border-[#3E0711] bg-transparent text-[#3E0711] hover:bg-[#F5E9DC]'
                            }`}
                          >
                            {isInCart ? (
                              <>
                                <span className="group-hover/add:hidden">✓ In Bag</span>
                                <span className="hidden group-hover/add:inline">✕ Remove</span>
                              </>
                            ) : (
                              <>
                                <ShoppingCart className="h-3 w-3 shrink-0 stroke-[2]" />
                                <span>Add to Bag</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={(e) => handleBuyNowSaree(e, look)}
                            aria-label={`Buy ${sareeSpot.name} now`}
                            className="inline-flex min-h-[40px] md:min-h-[34px] items-center justify-center rounded-full bg-[#3E0711] px-2 font-sans text-[11px] font-bold text-[#F9F1E9] transition-colors hover:bg-[#520a18] cursor-pointer whitespace-nowrap"
                          >
                            Buy Now
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Mobile Full-Width View All Toggle Below Grid (< 640px Only) */}
            {filteredAndSortedSarees.length > defaultVisibleLimit && (
              <div className="mt-5 sm:hidden">
                <button
                  type="button"
                  onClick={() => setShowAll((prev) => !prev)}
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-[#3E0711] bg-transparent px-5 font-sans text-[13px] font-semibold text-[#3E0711] transition-colors hover:bg-[#3E0711] hover:text-[#F9F1E9] cursor-pointer"
                >
                  {showAll
                    ? `Show Fewer (${defaultVisibleLimit})`
                    : `View All ${filteredAndSortedSarees.length} Sarees`}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Bottom-Center Undo Snackbar (3.5s) on Add / Remove */}
      <AnimatePresence>
        {undoToast && (
          <motion.div
            key={undoToast.id}
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.25, ease: LUXURY_EASE }}
            className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:bottom-5 left-1/2 z-[65] flex w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 items-center justify-between gap-3 rounded-full border border-[#E4B765]/75 bg-[#2B080E]/95 px-4 py-2.5 text-[#F9F1E9] shadow-[0_14px_34px_rgba(43,8,14,0.38)] backdrop-blur-md"
          >
            <div className="flex min-w-0 items-center gap-2">
              <Check className="h-4 w-4 shrink-0 text-[#E4B765]" />
              <span className="truncate font-sans text-xs font-medium">
                {undoToast.message}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <button
                type="button"
                onClick={handleUndoToastAction}
                className="font-sans text-xs font-bold uppercase tracking-[0.14em] text-[#E4B765] underline underline-offset-4 transition-colors hover:text-white cursor-pointer"
              >
                UNDO
              </button>
              <button
                type="button"
                onClick={() => setUndoToast(null)}
                aria-label="Dismiss notification"
                className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#F9F1E9]/70 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
