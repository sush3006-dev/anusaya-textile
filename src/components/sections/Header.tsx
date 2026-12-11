import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';

export const COLLECTION_CATEGORIES = [
  'Banarasi',
  'Paithani',
  'Kanjivaram',
  'Cotton',
  'Bridal',
] as const;

export type NavCategory =
  | (typeof COLLECTION_CATEGORIES)[number]
  | 'New Arrivals'
  | 'Our Story';

interface BrandWordmarkProps {
  /** Set to '/images/anusaya-wordmark.svg' once custom SVG lettering is added. */
  wordmarkSvgSrc?: string;
  compact?: boolean;
}

const BrandWordmark: React.FC<BrandWordmarkProps> = ({
  wordmarkSvgSrc,
  compact = false,
}) => (
  <span className="flex flex-col items-start text-left">
    {wordmarkSvgSrc ? (
      <img
        src={wordmarkSvgSrc}
        alt="अनुसया टेक्सटाईल"
        className={
          compact
            ? 'h-7 w-auto object-contain'
            : 'h-9 sm:h-10 md:h-11 w-auto object-contain drop-shadow-[0_2px_8px_rgba(30,3,8,0.95)]'
        }
      />
    ) : (
      <span
        style={{ fontFamily: "'Amita', serif" }}
        className={
          compact
            ? 'py-0.5 text-[22px] font-bold leading-[1.15] text-[#E4B765] drop-shadow-[0_2px_8px_rgba(30,3,8,0.95)] whitespace-nowrap'
            : 'py-1 text-[22px] sm:text-[28px] md:text-[34px] font-bold leading-[1.15] text-[#E4B765] drop-shadow-[0_2px_8px_rgba(30,3,8,0.95)] whitespace-nowrap'
        }
      >
        अनुसया टेक्सटाईल
      </span>
    )}
    {!compact && (
      <span
        style={{ fontFamily: "'Tiro Devanagari Marathi', serif" }}
        className="hidden sm:block text-[11px] md:text-[12px] tracking-[0.18em] leading-none text-[#E4B765]/90 whitespace-nowrap"
      >
        सौंदर्याचा पारंपरिक साज
      </span>
    )}
  </span>
);

interface HeaderProps {
  activeCategory: string | null;
  cartCount: number;
  wishlistCount: number;
  forceSolid?: boolean;
  onLogoClick: () => void;
  onSelectCategory: (category: NavCategory) => void;
  onOpenSearch: () => void;
  onOpenWishlist: () => void;
  onOpenCart: () => void;
  onOpenAccount: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeCategory,
  cartCount,
  wishlistCount,
  forceSolid = false,
  onLogoClick,
  onSelectCategory,
  onOpenSearch,
  onOpenWishlist,
  onOpenCart,
  onOpenAccount,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [collectionsOpen, setCollectionsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const collectionsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY >= 60);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!collectionsOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        collectionsRef.current &&
        !collectionsRef.current.contains(event.target as Node)
      ) {
        setCollectionsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setCollectionsOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [collectionsOpen]);

  const isSolid = forceSolid || scrolled;
  const isCollectionActive = COLLECTION_CATEGORIES.some(
    (category) => category === activeCategory
  );

  const handleCategoryClick = (category: NavCategory) => {
    setCollectionsOpen(false);
    setMobileMenuOpen(false);
    onSelectCategory(category);
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isSolid
            ? 'bg-[#3E0711]/95 backdrop-blur-md border-b border-[#E4B765]/35 shadow-lg'
            : 'bg-gradient-to-b from-[#3E0711]/90 via-[#3E0711]/55 to-transparent border-b border-[#E4B765]/25'
        }`}
      >
        <div
          className={`w-full px-6 md:px-12 lg:px-16 grid grid-cols-[1fr_auto_1fr] items-center transition-all duration-300 ${
            isSolid ? 'h-20' : 'h-20 lg:h-24'
          }`}
        >
          {/* Left Zone: Mobile Menu Toggle + Desktop 3-Link Navigation */}
          <div className="justify-self-start flex items-center">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex items-center justify-center text-[#F9F1E9] transition-colors hover:text-[#E4B765] lg:hidden cursor-pointer"
            >
              <Menu className="w-[19px] h-[19px]" strokeWidth={1.5} />
            </button>

            <nav
              aria-label="Primary navigation"
              className="hidden lg:flex items-center gap-5 xl:gap-8"
            >
              {/* 1. COLLECTIONS Dropdown */}
              <div ref={collectionsRef} className="relative">
                <button
                  type="button"
                  onClick={() => setCollectionsOpen((prev) => !prev)}
                  aria-expanded={collectionsOpen}
                  aria-haspopup="menu"
                  className={`inline-flex items-center gap-1.5 font-sans text-[11px] font-medium uppercase tracking-[0.14em] xl:tracking-[0.2em] whitespace-nowrap transition-colors cursor-pointer ${
                    collectionsOpen || isCollectionActive
                      ? 'text-[#E4B765]'
                      : 'text-[#F9F1E9]/90 hover:text-[#E4B765]'
                  }`}
                >
                  <span>COLLECTIONS</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      collectionsOpen ? 'rotate-180' : ''
                    }`}
                    strokeWidth={1.5}
                  />
                </button>

                <AnimatePresence>
                  {collectionsOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: 0.2 }}
                      role="menu"
                      aria-label="Saree collections"
                      className="absolute left-0 top-full mt-4 w-52 border border-[#E4B765]/30 bg-[#3E0711]/95 py-2 backdrop-blur-md shadow-2xl"
                    >
                      {COLLECTION_CATEGORIES.map((category) => {
                        const isActive = activeCategory === category;
                        return (
                          <button
                            key={category}
                            type="button"
                            role="menuitem"
                            onClick={() => handleCategoryClick(category)}
                            className={`flex w-full items-center justify-between px-5 py-2.5 text-left font-sans text-[11px] font-medium uppercase tracking-[0.18em] transition-colors cursor-pointer ${
                              isActive
                                ? 'bg-[#E4B765]/10 text-[#E4B765]'
                                : 'text-[#F9F1E9]/90 hover:bg-[#E4B765]/10 hover:text-[#E4B765]'
                            }`}
                          >
                            <span>{category}</span>
                            <span className="text-[10px] text-[#E4B765]/70">→</span>
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* 2. NEW ARRIVALS */}
              <button
                type="button"
                onClick={() => handleCategoryClick('New Arrivals')}
                className={`font-sans text-[11px] font-medium uppercase tracking-[0.14em] xl:tracking-[0.2em] whitespace-nowrap transition-colors cursor-pointer ${
                  activeCategory === 'New Arrivals'
                    ? 'text-[#E4B765]'
                    : 'text-[#F9F1E9]/90 hover:text-[#E4B765]'
                }`}
              >
                NEW ARRIVALS
              </button>

              {/* 3. OUR STORY */}
              <button
                type="button"
                onClick={() => handleCategoryClick('Our Story')}
                className={`font-sans text-[11px] font-medium uppercase tracking-[0.14em] xl:tracking-[0.2em] whitespace-nowrap transition-colors cursor-pointer ${
                  activeCategory === 'Our Story'
                    ? 'text-[#E4B765]'
                    : 'text-[#F9F1E9]/90 hover:text-[#E4B765]'
                }`}
              >
                OUR STORY
              </button>
            </nav>
          </div>

          {/* Center Zone: Circular Crest Medallion + Stacked Marathi Brand Wordmark & Tagline */}
          <button
            type="button"
            onClick={onLogoClick}
            aria-label="Anusaya Textile Home"
            className="justify-self-center flex items-center gap-3 md:gap-4 cursor-pointer"
          >
            <span className="w-11 h-11 sm:w-13 sm:h-13 md:w-[58px] md:h-[58px] rounded-full bg-[#3E0711] p-1 border border-[#E4B765]/70 shadow-[0_4px_20px_rgba(0,0,0,0.45)] flex items-center justify-center shrink-0">
              <img
                src="/images/anusaya-logo.png"
                alt="Anusaya Textile Crest"
                className="h-full w-full object-contain rounded-full"
              />
            </span>
            <BrandWordmark />
          </button>

          {/* Right Zone: Thin-Stroke Utility Icons */}
          <div className="justify-self-end flex items-center gap-5 md:gap-6">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search sarees"
              className="inline-flex items-center justify-center text-[#F9F1E9] transition-colors hover:text-[#E4B765] cursor-pointer"
            >
              <Search className="w-[19px] h-[19px]" strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onClick={onOpenWishlist}
              aria-label="Saved wishlist"
              className="relative hidden lg:inline-flex items-center justify-center text-[#F9F1E9] transition-colors hover:text-[#E4B765] cursor-pointer"
            >
              <Heart className="w-[19px] h-[19px]" strokeWidth={1.5} />
              {wishlistCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -top-1 -right-1 h-1.5 w-1.5 rounded-full bg-[#E4B765]"
                />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenAccount}
              aria-label="Patron account"
              className="hidden lg:inline-flex items-center justify-center text-[#F9F1E9] transition-colors hover:text-[#E4B765] cursor-pointer"
            >
              <User className="w-[19px] h-[19px]" strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Shopping bag (${cartCount} items)`}
              className="relative inline-flex items-center justify-center text-[#F9F1E9] transition-colors hover:text-[#E4B765] cursor-pointer"
            >
              <ShoppingBag className="w-[19px] h-[19px]" strokeWidth={1.5} />
              <span className="tabular-price absolute -top-1.5 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E4B765] px-1 text-[10px] font-semibold leading-none text-[#3E0711]">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Deep Wine Maroon Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-50 bg-[#1B0307]/70 backdrop-blur-xs lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              aria-label="Mobile navigation"
              className="fixed inset-y-0 left-0 z-50 flex w-[84vw] max-w-xs flex-col border-r border-[#E4B765]/30 bg-[#3E0711] text-[#F9F1E9] shadow-2xl lg:hidden"
            >
              <div className="flex items-center justify-between border-b border-[#E4B765]/25 px-6 py-5">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onLogoClick();
                  }}
                  className="flex items-center gap-2.5"
                >
                  <span className="h-10 w-10 rounded-full bg-[#3E0711] p-1 border border-[#E4B765]/70 shadow-[0_4px_14px_rgba(0,0,0,0.45)] flex items-center justify-center shrink-0">
                    <img
                      src="/images/anusaya-logo.png"
                      alt="Anusaya Textile Emblem"
                      className="h-full w-full rounded-full object-contain"
                    />
                  </span>
                  <BrandWordmark compact />
                </button>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex h-9 w-9 items-center justify-center border border-[#E4B765]/35 text-[#F9F1E9] transition-colors hover:border-[#E4B765] hover:text-[#E4B765]"
                >
                  <X className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>

              <nav className="flex flex-1 flex-col overflow-y-auto px-6 py-5">
                <span className="pb-2 font-sans text-[10px] font-medium uppercase tracking-[0.22em] text-[#E4B765]">
                  Collections
                </span>
                <div className="divide-y divide-[#E4B765]/15 border-b border-[#E4B765]/20">
                  {COLLECTION_CATEGORIES.map((category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() => handleCategoryClick(category)}
                      className={`flex w-full items-center justify-between py-3.5 text-left font-sans text-xs uppercase tracking-[0.2em] transition-colors ${
                        activeCategory === category
                          ? 'text-[#E4B765]'
                          : 'text-[#F9F1E9] hover:text-[#E4B765]'
                      }`}
                    >
                      <span>{category}</span>
                      <span className="text-[#E4B765]/80">→</span>
                    </button>
                  ))}
                </div>

                <div className="divide-y divide-[#E4B765]/15 pt-2">
                  <button
                    type="button"
                    onClick={() => handleCategoryClick('New Arrivals')}
                    className="flex w-full items-center justify-between py-4 text-left font-sans text-xs uppercase tracking-[0.2em] text-[#F9F1E9] transition-colors hover:text-[#E4B765]"
                  >
                    <span>New Arrivals</span>
                    <span className="text-[#E4B765]/80">→</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCategoryClick('Our Story')}
                    className="flex w-full items-center justify-between py-4 text-left font-sans text-xs uppercase tracking-[0.2em] text-[#F9F1E9] transition-colors hover:text-[#E4B765]"
                  >
                    <span>Our Story</span>
                    <span className="text-[#E4B765]/80">→</span>
                  </button>
                </div>
              </nav>

              <div className="border-t border-[#E4B765]/25 px-6 py-5 space-y-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenWishlist();
                  }}
                  className="flex w-full items-center justify-between py-1 font-sans text-xs uppercase tracking-[0.16em] text-[#F9F1E9]/90 transition-colors hover:text-[#E4B765]"
                >
                  <span className="flex items-center gap-3">
                    <Heart className="h-4 w-4 text-[#E4B765]" strokeWidth={1.5} />
                    <span>Wishlist</span>
                  </span>
                  {wishlistCount > 0 && (
                    <span className="tabular-price text-[11px] text-[#E4B765]">
                      {wishlistCount}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAccount();
                  }}
                  className="flex w-full items-center gap-3 py-1 font-sans text-xs uppercase tracking-[0.16em] text-[#F9F1E9]/90 transition-colors hover:text-[#E4B765]"
                >
                  <User className="h-4 w-4 text-[#E4B765]" strokeWidth={1.5} />
                  <span>Patron Account</span>
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
