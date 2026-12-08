import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { AnusayaBrandLockup } from '../ui/RoyalOrnaments';

export const NAV_CATEGORIES = [
  'New Arrivals',
  'Banarasi',
  'Paithani',
  'Kanjivaram',
  'Cotton',
  'Bridal',
  'Our Story',
] as const;

export type NavCategory = (typeof NAV_CATEGORIES)[number];

interface HeaderProps {
  activeCategory: string | null;
  cartCount: number;
  wishlistCount: number;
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
  onLogoClick,
  onSelectCategory,
  onOpenSearch,
  onOpenWishlist,
  onOpenCart,
  onOpenAccount,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleCategoryClick = (cat: NavCategory) => {
    setMobileMenuOpen(false);
    onSelectCategory(cat);
  };

  return (
    <header className="sticky top-0 z-40 w-full shadow-[0_6px_24px_-12px_rgba(66,8,16,0.18)]">
      {/* Main Warm Ivory Cream Navigation Bar */}
      <div className="w-full bg-[#FFFDF9]/96 backdrop-blur-md border-b border-[#D8A955]/40">
        <div className="mx-auto flex h-16 lg:h-[76px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-8 lg:px-12">
          {/* Left: Mobile Menu + Brand Crest Lockup */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#420810] transition-colors hover:bg-[#F3E7D8] lg:hidden"
            >
              <Menu className="h-5 w-5 stroke-[1.6]" />
            </button>

            <button
              type="button"
              onClick={onLogoClick}
              aria-label="Anusaya Textile Home"
              className="transition-opacity hover:opacity-85"
            >
              <AnusayaBrandLockup compact />
            </button>
          </div>

          {/* Center: Clean Horizontal Single-Line Navigation Links */}
          <nav
            aria-label="Primary categories"
            className="hidden lg:flex items-center gap-6 xl:gap-8"
          >
            {NAV_CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleCategoryClick(category)}
                  className={`group relative py-2 text-[13.5px] font-medium tracking-[0.02em] whitespace-nowrap shrink-0 transition-colors ${
                    isActive ? 'text-[#420810]' : 'text-[#4F262C] hover:text-[#420810]'
                  }`}
                >
                  {category}
                  <span
                    className={`absolute bottom-0.5 left-0 h-[2px] rounded-full bg-royal-gold transition-all duration-300 ${
                      isActive ? 'w-full' : 'w-0 group-hover:w-full'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Right: Clean Minimal Utility Actions */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search sarees"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#420810] transition-colors hover:bg-[#F3E7D8]"
            >
              <Search className="h-[18px] w-[18px] stroke-[1.6]" />
            </button>

            <button
              type="button"
              onClick={onOpenWishlist}
              aria-label="Saved wishlist"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-[#420810] transition-colors hover:bg-[#F3E7D8]"
            >
              <Heart className="h-[18px] w-[18px] stroke-[1.6]" />
              {wishlistCount > 0 && (
                <span className="tabular-price absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#420810] px-1 text-[10px] font-medium text-[#F5DC9B]">
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenAccount}
              aria-label="Patron account"
              className="hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-full text-[#420810] transition-colors hover:bg-[#F3E7D8]"
            >
              <User className="h-[18px] w-[18px] stroke-[1.6]" />
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label="Shopping bag"
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#D8A955]/70 bg-[#FBF4EC] px-3 sm:px-3.5 text-[#420810] transition-colors hover:bg-[#420810] hover:text-[#F5DC9B]"
            >
              <ShoppingBag className="h-[17px] w-[17px] stroke-[1.6]" />
              <span className="tabular-price text-xs font-semibold">({cartCount})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Slide-Out Velvet Maroon Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-50 bg-[#230307]/65 backdrop-blur-[2px] lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="bg-velvet-maroon fixed inset-y-0 left-0 z-50 flex w-[84vw] max-w-xs flex-col border-r border-[#D8A955]/50 text-[#FBF4EC] shadow-2xl lg:hidden"
            >
              <div className="flex items-center justify-between border-b border-[#D8A955]/30 px-5 py-5">
                <AnusayaBrandLockup dark compact />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D8A955]/40 text-[#F3D998]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex flex-1 flex-col divide-y divide-[#D8A955]/18 px-6 py-4">
                {NAV_CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => handleCategoryClick(category)}
                    className="flex items-center justify-between py-4 text-left font-serif text-2xl tracking-wide text-[#FBF4EC] transition-colors hover:text-[#F3D998]"
                  >
                    <span>{category}</span>
                    <span className="text-sm text-[#D8A955]">→</span>
                  </button>
                ))}
              </div>

              <div className="border-t border-[#D8A955]/30 px-6 py-5 space-y-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAccount();
                  }}
                  className="flex w-full items-center gap-3 py-1.5 text-sm text-[#FBF4EC]/90 hover:text-[#F3D998]"
                >
                  <User className="h-4 w-4 text-[#D8A955]" />
                  <span>Patron Account & Orders</span>
                </button>
                <p className="text-xs text-[#F3D998]/75">
                  100% Silk Mark Certified · +91 98204 11809
                </p>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </header>
  );
};
