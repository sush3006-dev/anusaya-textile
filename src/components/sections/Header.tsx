import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronDown,
  Heart,
  LogOut,
  Menu,
  Package,
  Search,
  ShieldCheck,
  ShoppingBag,
  Truck,
  User,
  X,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';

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
            ? 'py-0.5 text-[21px] font-bold leading-[1.15] text-[#E4B765] drop-shadow-[0_2px_8px_rgba(30,3,8,0.95)] whitespace-nowrap'
            : 'py-1 text-[22px] sm:text-[28px] md:text-[34px] font-bold leading-[1.15] text-[#E4B765] drop-shadow-[0_2px_8px_rgba(30,3,8,0.95)] whitespace-nowrap'
        }
      >
        {compact ? 'अनुसया' : 'अनुसया टेक्सटाईल'}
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
  onOpenOrders?: (tab?: 'my-orders' | 'track') => void;
  onOpenAdmin?: () => void;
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
  onOpenOrders,
  onOpenAdmin,
}) => {
  const { authUser, isAdmin, signOut } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [scrolled8, setScrolled8] = useState(false);
  const [collectionsOpen, setCollectionsOpen] = useState(false);
  const [accountDropdownOpen, setAccountDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const collectionsRef = useRef<HTMLDivElement | null>(null);
  const accountDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!accountDropdownOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        accountDropdownRef.current &&
        !accountDropdownRef.current.contains(event.target as Node)
      ) {
        setAccountDropdownOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setAccountDropdownOpen(false);
    };

    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [accountDropdownOpen]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled8(window.scrollY >= 8);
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

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [mobileMenuOpen]);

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
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isSolid
          ? 'bg-[#3E0711]/95 backdrop-blur-md border-b border-[#E4B765]/35 shadow-lg'
          : scrolled8
            ? 'bg-gradient-to-b from-[#3E0711]/90 via-[#3E0711]/55 to-transparent border-b border-[#E4B765]/25'
            : 'bg-gradient-to-b from-[#3E0711]/90 via-[#3E0711]/55 to-transparent border-b border-transparent md:border-[#E4B765]/25'
          }`}
      >
        <div
          className={`w-full px-5 sm:px-6 md:px-12 lg:px-16 flex md:grid md:grid-cols-[1fr_auto_1fr] items-center justify-between transition-all duration-300 ${isSolid ? 'h-14 md:h-20' : 'h-14 md:h-20 lg:h-24'
            }`}
        >
          {/* Left Zone: Mobile Devanagari Brand (32px crest on <768px) + Desktop Navigation (>=768px) */}
          <div className="md:justify-self-start flex items-center">
            <button
              type="button"
              onClick={onLogoClick}
              aria-label="Anusaya Textile Home"
              className="flex md:hidden items-center gap-2 min-h-[44px] cursor-pointer"
            >
              <span className="h-8 w-8 rounded-full bg-[#3E0711] p-0.5 border border-[#E4B765]/75 shadow-[0_4px_14px_rgba(0,0,0,0.45)] flex items-center justify-center shrink-0">
                <img
                  src="/images/anusaya-logo.png"
                  alt="Anusaya Textile Crest"
                  className="h-full w-full object-contain rounded-full"
                />
              </span>
              <BrandWordmark compact />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="hidden md:inline-flex lg:hidden h-11 w-11 items-center justify-center text-[#F9F1E9] transition-colors hover:text-[#E4B765] cursor-pointer"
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
                  className={`inline-flex items-center gap-1.5 font-sans text-[11px] font-medium uppercase tracking-[0.14em] xl:tracking-[0.2em] whitespace-nowrap transition-colors cursor-pointer ${collectionsOpen || isCollectionActive
                    ? 'text-[#E4B765]'
                    : 'text-[#F9F1E9]/90 hover:text-[#E4B765]'
                    }`}
                >
                  <span>COLLECTIONS</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${collectionsOpen ? 'rotate-180' : ''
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
                            className={`flex w-full items-center justify-between px-5 py-2.5 text-left font-sans text-[11px] font-medium uppercase tracking-[0.18em] transition-colors cursor-pointer ${isActive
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
                className={`font-sans text-[11px] font-medium uppercase tracking-[0.14em] xl:tracking-[0.2em] whitespace-nowrap transition-colors cursor-pointer ${activeCategory === 'New Arrivals'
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
                className={`font-sans text-[11px] font-medium uppercase tracking-[0.14em] xl:tracking-[0.2em] whitespace-nowrap transition-colors cursor-pointer ${activeCategory === 'Our Story'
                  ? 'text-[#E4B765]'
                  : 'text-[#F9F1E9]/90 hover:text-[#E4B765]'
                  }`}
              >
                OUR STORY
              </button>
            </nav>
          </div>

          {/* Center Zone (>=768px): Circular Crest Medallion + Stacked Marathi Brand Wordmark & Tagline */}
          <button
            type="button"
            onClick={onLogoClick}
            aria-label="Anusaya Textile Home"
            className="hidden md:flex md:justify-self-center items-center gap-3 md:gap-4 cursor-pointer"
          >
            <span className="w-11 h-11 sm:w-13 sm:h-13 md:w-[58px] md:h-[58px] rounded-full bg-[#3E0711] p-1 border border-[#E4B765]/70 shadow-[0_4px_20px_rgba(0,0,0,0.45)] flex items-center justify-center shrink-0">
              <img
                src="/images/anusaya-logo.png"
                alt="Anusaya Textile Crest"
                width={58}
                height={58}
                fetchPriority="high"
                decoding="async"
                className="h-full w-full object-contain rounded-full"
              />
            </span>
            <BrandWordmark />
          </button>

          {/* Right Zone: Cart Icon (>=40px) + 44px Hamburger on Mobile (<768px), Desktop Utility Icons (>=768px) */}
          <div className="md:justify-self-end flex items-center gap-2 md:gap-6">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search sarees"
              className="hidden md:inline-flex items-center justify-center text-[#F9F1E9] transition-colors hover:text-[#E4B765] cursor-pointer"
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

            {/* Desktop Account Dropdown (when signed in) or Sign-In Trigger */}
            <div ref={accountDropdownRef} className="relative hidden lg:block">
              <button
                type="button"
                onClick={() => {
                  if (authUser) {
                    setAccountDropdownOpen((prev) => !prev);
                  } else {
                    onOpenAccount();
                  }
                }}
                aria-label="Patron account menu"
                aria-expanded={authUser ? accountDropdownOpen : undefined}
                className="relative inline-flex items-center justify-center text-[#F9F1E9] transition-colors hover:text-[#E4B765] cursor-pointer"
              >
                <User className="w-[19px] h-[19px]" strokeWidth={1.5} />
                {authUser && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-1 -right-1 h-1.5 w-1.5 rounded-full bg-[#E4B765]"
                  />
                )}
              </button>

              <AnimatePresence>
                {authUser && accountDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.18 }}
                    className="absolute right-0 top-full mt-3.5 w-64 rounded-2xl border border-[#C9963B]/55 bg-[#F9F1E9] py-2.5 text-[#3E0711] shadow-[0_18px_40px_rgba(43,8,14,0.28)]"
                  >
                    <div className="border-b border-[#E6D2AE]/70 px-4 pb-2.5">
                      <p className="truncate font-serif text-base font-medium text-[#3E0711]">
                        {authUser.fullName || 'Anusaya Patron'}
                      </p>
                      <p className="truncate font-sans text-[11px] text-[#6E5A5D]">
                        {authUser.email}
                      </p>
                    </div>

                    <div className="py-1">
                      {!isAdmin && onOpenOrders && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setAccountDropdownOpen(false);
                              onOpenOrders('my-orders');
                            }}
                            className="flex w-full items-center gap-2.5 px-4 py-2 font-sans text-xs font-medium text-[#3E0711] transition-colors hover:bg-[#EFE4DA] cursor-pointer"
                          >
                            <Package className="h-3.5 w-3.5 text-[#9A702C]" />
                            <span>My Orders</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setAccountDropdownOpen(false);
                              onOpenOrders('track');
                            }}
                            className="flex w-full items-center gap-2.5 px-4 py-2 font-sans text-xs font-medium text-[#3E0711] transition-colors hover:bg-[#EFE4DA] cursor-pointer"
                          >
                            <Truck className="h-3.5 w-3.5 text-[#9A702C]" />
                            <span>Track Order</span>
                          </button>
                        </>
                      )}

                      {isAdmin && onOpenAdmin && (
                        <button
                          type="button"
                          onClick={() => {
                            setAccountDropdownOpen(false);
                            onOpenAdmin();
                          }}
                          className="flex w-full items-center gap-2.5 px-4 py-2 font-sans text-xs font-semibold text-[#9A702C] transition-colors hover:bg-[#EFE4DA] cursor-pointer"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                          <span>Admin Dashboard</span>
                        </button>
                      )}
                    </div>

                    <div className="border-t border-[#E6D2AE]/70 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setAccountDropdownOpen(false);
                          void signOut();
                        }}
                        className="flex w-full items-center gap-2.5 px-4 py-2 font-sans text-xs font-medium text-[#6E5A5D] transition-colors hover:bg-[#EFE4DA] hover:text-[#3E0711] cursor-pointer"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {isAdmin && onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="hidden lg:inline-flex items-center gap-1.5 rounded-full border border-[#E4B765]/75 bg-[#2B080E]/65 px-3 py-1 font-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-[#E4B765] transition-colors hover:bg-[#E4B765] hover:text-[#3E0711] cursor-pointer"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Admin Dashboard</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Shopping bag (${cartCount} items)`}
              className="relative inline-flex h-[44px] min-w-[40px] px-2 md:h-auto md:w-auto md:min-w-0 md:px-0 items-center justify-center text-[#F9F1E9] transition-colors hover:text-[#E4B765] cursor-pointer"
            >
              <ShoppingBag className="w-[19px] h-[19px]" strokeWidth={1.5} />
              <span className="tabular-price absolute top-1.5 right-0.5 md:-top-1.5 md:-right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E4B765] px-1 text-[10px] font-semibold leading-none text-[#3E0711]">
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex md:hidden h-[44px] w-[44px] items-center justify-center rounded-full text-[#F9F1E9] transition-colors hover:text-[#E4B765] cursor-pointer"
            >
              <Menu className="w-[22px] h-[22px]" strokeWidth={1.6} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-Height Warm Ivory Slide-Over Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-50 bg-[#1B0307]/65 backdrop-blur-xs lg:hidden"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              aria-label="Mobile navigation"
              className="fixed inset-y-0 right-0 z-50 flex w-[88vw] max-w-sm flex-col border-l border-[#C9963B]/45 bg-[#F9F1E9] text-[#3E0711] shadow-2xl lg:hidden"
            >
              <div className="flex items-center justify-between border-b border-[#C9963B]/35 px-5 py-4">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onLogoClick();
                  }}
                  className="flex min-h-[48px] items-center gap-2.5 text-left cursor-pointer"
                >
                  <span className="h-10 w-10 rounded-full bg-[#3E0711] p-1 border border-[#C9963B]/75 flex items-center justify-center shrink-0">
                    <img
                      src="/images/anusaya-logo.png"
                      alt="Anusaya Textile Emblem"
                      className="h-full w-full rounded-full object-contain"
                    />
                  </span>
                  <span className="flex flex-col">
                    <span
                      style={{ fontFamily: "'Amita', serif" }}
                      className="text-[20px] font-bold leading-tight text-[#3E0711]"
                    >
                      अनुसया टेक्सटाईल
                    </span>
                    <span
                      style={{ fontFamily: "'Tiro Devanagari Marathi', serif" }}
                      className="text-[10.5px] tracking-[0.14em] text-[#9A702C]"
                    >
                      सौंदर्याचा पारंपरिक साज
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[#C9963B]/55 bg-white/80 text-[#3E0711] transition-colors hover:bg-[#3E0711] hover:text-[#F9F1E9] cursor-pointer"
                >
                  <X className="h-4 w-4" strokeWidth={1.6} />
                </button>
              </div>

              <nav className="flex flex-1 flex-col overflow-y-auto px-5 py-4">
                <span className="pb-2 font-sans text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#9A702C]">
                  Collections
                </span>
                <div className="divide-y divide-[#C9963B]/35 border-b border-[#C9963B]/45">
                  {COLLECTION_CATEGORIES.map((category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() => handleCategoryClick(category)}
                      className={`flex min-h-[48px] w-full items-center justify-between text-left font-sans text-xs font-semibold uppercase tracking-[0.2em] transition-colors cursor-pointer ${activeCategory === category
                        ? 'text-[#9A702C]'
                        : 'text-[#3E0711] hover:text-[#9A702C]'
                        }`}
                    >
                      <span>{category}</span>
                      <span className="text-[#C9963B]">→</span>
                    </button>
                  ))}
                </div>

                <div className="divide-y divide-[#C9963B]/35 border-b border-[#C9963B]/45 pt-1">
                  <button
                    type="button"
                    onClick={() => handleCategoryClick('New Arrivals')}
                    className="flex min-h-[48px] w-full items-center justify-between text-left font-sans text-xs font-semibold uppercase tracking-[0.2em] text-[#3E0711] transition-colors hover:text-[#9A702C] cursor-pointer"
                  >
                    <span>New Arrivals</span>
                    <span className="text-[#C9963B]">→</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCategoryClick('Our Story')}
                    className="flex min-h-[48px] w-full items-center justify-between text-left font-sans text-xs font-semibold uppercase tracking-[0.2em] text-[#3E0711] transition-colors hover:text-[#9A702C] cursor-pointer"
                  >
                    <span>Our Story</span>
                    <span className="text-[#C9963B]">→</span>
                  </button>
                </div>
              </nav>

              <div className="border-t border-[#C9963B]/40 bg-[#F5EBE1]/75 px-5 py-3 divide-y divide-[#C9963B]/25">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenSearch();
                  }}
                  className="flex min-h-[48px] w-full items-center gap-3 font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#3E0711] transition-colors hover:text-[#9A702C] cursor-pointer"
                >
                  <Search className="h-4 w-4 text-[#C9963B]" strokeWidth={1.6} />
                  <span>Search Sarees</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenCart();
                  }}
                  className="flex min-h-[48px] w-full items-center justify-between font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#3E0711] transition-colors hover:text-[#9A702C] cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <ShoppingBag className="h-4 w-4 text-[#C9963B]" strokeWidth={1.6} />
                    <span>Shopping Bag</span>
                  </span>
                  {cartCount > 0 && (
                    <span className="tabular-price rounded-full bg-[#3E0711] px-2 py-0.5 text-[10px] text-[#E4B765]">
                      {cartCount}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenWishlist();
                  }}
                  className="flex min-h-[48px] w-full items-center justify-between font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#3E0711] transition-colors hover:text-[#9A702C] cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Heart className="h-4 w-4 text-[#C9963B]" strokeWidth={1.6} />
                    <span>Wishlist</span>
                  </span>
                  {wishlistCount > 0 && (
                    <span className="tabular-price rounded-full bg-[#3E0711] px-2 py-0.5 text-[10px] text-[#E4B765]">
                      {wishlistCount}
                    </span>
                  )}
                </button>
                {!isAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenAccount();
                    }}
                    className="flex min-h-[48px] w-full items-center gap-3 font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#3E0711] transition-colors hover:text-[#9A702C] cursor-pointer"
                  >
                    <User className="h-4 w-4 text-[#C9963B]" strokeWidth={1.6} />
                    <span>Patron Account</span>
                  </button>
                )}
                {!isAdmin && onOpenOrders && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenOrders('my-orders');
                    }}
                    className="flex min-h-[48px] w-full items-center gap-3 font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#3E0711] transition-colors hover:text-[#9A702C] cursor-pointer"
                  >
                    <ChevronDown className="h-4 w-4 -rotate-90 text-[#C9963B]" strokeWidth={1.6} />
                    <span>My Orders &amp; Track</span>
                  </button>
                )}
                {isAdmin && onOpenAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenAdmin();
                    }}
                    className="flex min-h-[48px] w-full items-center gap-3 font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#9A702C] transition-colors hover:text-[#3E0711] cursor-pointer"
                  >
                    <ShieldCheck className="h-4 w-4 text-[#C9963B]" strokeWidth={1.6} />
                    <span>Admin Dashboard</span>
                  </button>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
