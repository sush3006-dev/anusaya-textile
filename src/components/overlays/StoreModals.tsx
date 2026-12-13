import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, ArrowRight, Heart, Loader2, LogOut, Package, RotateCcw, Search, ShieldCheck, Sparkles, Trash2, Truck, User, X } from 'lucide-react';
import { catalogSarees, formatINR } from '../../data/mockData';
import {
  QUICK_SEARCH_CHIPS,
  searchSarees,
  UNIFIED_SEARCH_CATALOG,
  type SearchCatalogItem,
} from '../../data/searchCatalog';
import { tryTheLookByMood, type MoodSlug } from '../../data/tryTheLookData';
import { useCart, type ProfileGender } from '../../context/CartContext';
import {
  loadOrCreateUserProfile,
  normalizeProfileGender,
  PROFILE_GENDER_OPTIONS,
  updateUserProfileGender,
} from '../../lib/supabase/profiles';
import type { CartItem } from '../../types/store';
import { SilkImage } from '../ui/SilkImage';
import { GoogleMarkIcon } from './GoogleAuthModal';

interface SearchModalProps {
  isOpen: boolean;
  cartItems?: CartItem[];
  onClose: () => void;
  onSelectProduct: (catalogId: string) => void;
  onSelectLook: (moodSlug: MoodSlug, lookIndex: number) => void;
  onAddToBag?: (item: SearchCatalogItem) => void;
  onBuyNow?: (item: SearchCatalogItem) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  cartItems = [],
  onClose,
  onSelectProduct,
  onSelectLook,
  onAddToBag,
  onBuyNow,
}) => {
  const [query, setQuery] = useState('');
  const [failedThumbnails, setFailedThumbnails] = useState<Record<string, boolean>>({});
  const inputRef = useRef<HTMLInputElement | null>(null);

  const results = useMemo(() => searchSarees(query), [query]);

  // Autofocus input, bind Escape key, and lock background scroll while modal is open
  useEffect(() => {
    if (!isOpen) return;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const focusTimer = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [isOpen, onClose]);

  const handleSelectItem = (item: SearchCatalogItem) => {
    onClose();
    if (item.target.type === 'pdp') {
      onSelectProduct(item.target.catalogId);
    } else {
      onSelectLook(item.target.moodSlug, item.target.lookIndex);
    }
  };

  const normalizedQuery = query.trim().toLowerCase();

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-start justify-center bg-[#2B080E]/65 p-3 sm:p-4 pt-6 sm:pt-16 backdrop-blur-[3px]"
        >
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Search Anusaya Textile catalog"
            className="flex w-full max-w-3xl max-h-[calc(100svh-3rem)] flex-col overflow-hidden rounded-2xl border-2 border-[#C9963B] bg-[#F9F1E9] p-4 sm:p-6 shadow-2xl"
          >
            {/* Search Input Bar */}
            <div className="flex items-center gap-2.5 border-b border-[#C9963B]/45 pb-3">
              <Search className="h-5 w-5 shrink-0 text-[#3E0711]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Haldi, Mehendi, Bridal Shalu, Paithani, or under 30k..."
                aria-label="Search sarees by title, weave, ceremony, color, SKU, or price"
                className="min-h-[44px] flex-1 bg-transparent text-[15px] sm:text-base text-[#2B080E] placeholder:text-[#6E5A5D] focus:outline-none"
              />
              {query.trim().length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="inline-flex h-11 w-11 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full text-[#3E0711] hover:bg-[#E4B765]/25 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="inline-flex h-11 w-11 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full text-[#3E0711] hover:bg-[#E4B765]/25 cursor-pointer"
              >
                <X className="h-5 w-5 sm:h-4 sm:w-4" />
              </button>
            </div>

            {/* Quick Discovery Filter Pills (Snap Horizontal Scroll on Mobile) */}
            <div
              role="group"
              aria-label="Quick saree ceremony and weave filters"
              className="mobile-scroll-fade sm:[mask-image:none] sm:[-webkit-mask-image:none] mt-3.5 flex flex-nowrap sm:flex-wrap items-center gap-2 overflow-x-auto no-scrollbar snap-x snap-mandatory sm:snap-none pb-1"
            >
              {QUICK_SEARCH_CHIPS.map((chip) => {
                const isSelected = normalizedQuery === chip.query.toLowerCase();
                return (
                  <button
                    key={chip.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setQuery(isSelected ? '' : chip.query)}
                    className={`snap-start inline-flex min-h-[44px] sm:min-h-[34px] shrink-0 items-center rounded-full border px-3.5 font-sans text-[12px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#3E0711] bg-[#3E0711] text-[#F9F1E9]'
                        : 'border-[#C9963B]/45 bg-[#FFFDF9] text-[#3E0711] hover:border-[#3E0711]/70 hover:bg-[#F5E9DC]'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>

            {/* Results Area */}
            <div className="mt-4 flex min-h-0 flex-1 flex-col">
              <div className="flex items-center justify-between gap-2 pb-2">
                <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6E5A5D]">
                  {query.trim()
                    ? `Showing ${results.length} saree${results.length === 1 ? '' : 's'} for “${query.trim()}”`
                    : `Curated Highlights · Indexing ${UNIFIED_SEARCH_CATALOG.length} Sarees`}
                </p>
              </div>

              {results.length === 0 ? (
                <div className="my-4 rounded-2xl border border-[#C9963B]/35 bg-[#FFFDF9] px-5 py-8 text-center">
                  <p className="font-serif text-2xl text-[#3E0711]">
                    No sarees matched “{query.trim()}”
                  </p>
                  <p className="mt-2 font-sans text-sm text-[#6E5A5D]">
                    Try another weave, ceremony, colour, or price filter such as under 30k.
                  </p>

                  <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setQuery('');
                        inputRef.current?.focus();
                      }}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#3E0711] px-5 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#F9F1E9] hover:bg-[#520a18] cursor-pointer"
                    >
                      Reset search
                    </button>
                    {(['Haldi', 'Mehendi', 'Wedding Shalu', 'Paithani'] as const).map(
                      (suggested) => (
                        <button
                          key={suggested}
                          type="button"
                          onClick={() => setQuery(suggested)}
                          className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#C9963B]/55 bg-[#F9F1E9] px-4 font-sans text-xs font-medium text-[#3E0711] hover:border-[#3E0711] cursor-pointer"
                        >
                          {suggested}
                        </button>
                      )
                    )}
                  </div>
                </div>
              ) : (
                <div className="mt-1 grid grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2 max-h-[calc(100svh-18rem)] sm:max-h-[56vh]">
                  {results.map((item) => {
                    const isInCart = cartItems.some(
                      (c) => c.sku === item.sku || c.name === item.title
                    );
                    return (
                      <div
                        key={item.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => handleSelectItem(item)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleSelectItem(item);
                          }
                        }}
                        className="group flex min-h-[96px] items-center gap-3.5 rounded-xl border border-[#C9963B]/40 bg-[#FFFDF9] p-2.5 text-left transition-all hover:border-[#3E0711] hover:bg-[#F5E9DC]/55 cursor-pointer"
                      >
                        {/* Thumbnail: Cutout Pedestal (object-contain) vs Full-Bleed Photo */}
                        <div className="aspect-[3/4] w-16 shrink-0 overflow-hidden rounded-lg border border-[#E4B765]/30 bg-[#F5E9DC]">
                          {item.isCutout ? (
                            !failedThumbnails[item.image] ? (
                              <img
                                src={item.image}
                                alt={item.title}
                                loading="lazy"
                                onError={() =>
                                  setFailedThumbnails((prev) => ({
                                    ...prev,
                                    [item.image]: true,
                                  }))
                                }
                                className="h-full w-full p-1 object-contain object-bottom transition-transform duration-300 group-hover:scale-105"
                              />
                            ) : (
                              <div
                                className="h-full w-full"
                                style={{ backgroundImage: item.fallbackGradient }}
                              />
                            )
                          ) : (
                            <SilkImage
                              src={item.image}
                              alt={item.title}
                              fallbackGradient={item.fallbackGradient}
                              objectPosition="center 15%"
                              className="h-full w-full"
                            />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {item.isNewBridal && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#3E0711] px-2 py-0.5 font-sans text-[10px] font-semibold uppercase tracking-[0.1em] text-[#E4B765]">
                                <Sparkles className="h-2.5 w-2.5" />
                                <span>{item.badgeText || 'New · Bridal'}</span>
                              </span>
                            )}
                            <span className="truncate font-sans text-[11px] text-[#6E5A5D]">
                              {item.origin}
                            </span>
                          </div>

                          <span className="mt-1 block font-serif text-[17px] font-medium leading-snug text-[#3E0711] line-clamp-2">
                            {item.title}
                          </span>

                          <div className="mt-1 flex items-center justify-between gap-2">
                            <span className="tabular-price font-sans text-xs font-semibold text-[#2B080E]">
                              {formatINR(item.priceINR)}
                            </span>
                            <span className="font-sans text-[10px] uppercase tracking-[0.1em] text-[#8C7A70]">
                              {item.sku}
                            </span>
                          </div>

                          {(onAddToBag || onBuyNow) && (
                            <div className="mt-2 flex items-center gap-2">
                              {onAddToBag && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onAddToBag(item);
                                  }}
                                  className="inline-flex min-h-[34px] items-center justify-center rounded-full border border-[#3E0711] px-3 font-sans text-[10px] font-semibold uppercase tracking-[0.08em] text-[#3E0711] hover:bg-[#F5E9DC] cursor-pointer"
                                >
                                  {isInCart ? '✓ In Bag' : 'Add to Bag'}
                                </button>
                              )}
                              {onBuyNow && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onBuyNow(item);
                                  }}
                                  className="inline-flex min-h-[34px] items-center justify-center rounded-full bg-[#3E0711] px-3 font-sans text-[10px] font-semibold uppercase tracking-[0.08em] text-[#F9F1E9] hover:bg-[#520a18] cursor-pointer"
                                >
                                  Buy Now
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface WishlistDrawerProps {
  isOpen: boolean;
  wishlistIds: string[];
  onClose: () => void;
  onRemove: (catalogId: string) => void;
  onSelectProduct: (catalogId: string) => void;
  onTryLook?: (moodSlug: MoodSlug, lookIndex: number) => void;
}

export const WishlistDrawer: React.FC<WishlistDrawerProps> = ({
  isOpen,
  wishlistIds,
  onClose,
  onRemove,
  onSelectProduct,
  onTryLook,
}) => {
  const savedSarees = catalogSarees.filter((s) => wishlistIds.includes(s.id));
  const savedLooks = useMemo(
    () =>
      [
        ...tryTheLookByMood['wedding-edit'],
        ...tryTheLookByMood['royal-heritage'],
        ...tryTheLookByMood['festive-mornings'],
        ...tryTheLookByMood['reception-party'],
        ...tryTheLookByMood['everyday-grace'],
      ].filter((look) => wishlistIds.includes(look.id)),
    [wishlistIds]
  );
  const totalSavedCount = savedSarees.length + savedLooks.length;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-[#211315]/60 backdrop-blur-[2px]"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Saved Wishlist"
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l-2 border-[#D8A955] bg-[#FFFDF9] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E6D2AE] bg-[#420810] px-6 py-5 text-[#FBF4EC]">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#F6E2AE]">
                  Saved Heirloom List
                </h2>
                <p className="text-xs text-[#FBF4EC]/75">{totalSavedCount} saved weave(s)</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close wishlist"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D8A955]/50 text-[#F3D998] hover:bg-[#5E0E1A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {totalSavedCount === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-12">
                  <Heart className="h-8 w-8 stroke-[1.3] text-[#3E0711]" />
                  <h3 className="mt-4 font-serif text-2xl font-medium text-[#3E0711]">
                    No Saved Sarees Yet
                  </h3>
                  <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#6E5A5D]">
                    Tap the heart icon on any handloom saree to curate your private trousseau shortlist.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-[#E4B765]/35">
                  {savedLooks.map((look) => (
                    <li key={look.id} className="flex gap-4 py-4 first:pt-0">
                      <div className="aspect-[3/4] w-20 shrink-0 overflow-hidden border border-[#E4B765]/50 bg-[#F6EFEA] p-1">
                        <img
                          src={look.modelImage}
                          alt={look.title}
                          className="h-full w-full object-contain object-center"
                        />
                      </div>
                      <div className="flex flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-serif text-lg font-medium text-[#3E0711]">
                              {look.title}
                            </h3>
                            <button
                              type="button"
                              onClick={() => onRemove(look.id)}
                              aria-label={`Remove ${look.title} from wishlist`}
                              className="p-1 text-[#6E5A5D] hover:text-[#3E0711]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <p className="text-xs text-[#6E5A5D]">
                            {look.weaveType}
                          </p>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <span className="tabular-price text-sm font-semibold text-[#211315]">
                            {formatINR(look.hotspots[0].price)}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              if (onTryLook) {
                                onTryLook(look.moodSlug, look.lookNumber - 1);
                              }
                            }}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#3E0711] underline decoration-[#E4B765] underline-offset-4"
                          >
                            <span>Try the Look</span>
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                  {savedSarees.map((saree) => (
                    <li key={saree.id} className="flex gap-4 py-4 first:pt-0">
                      <div className="aspect-[3/4] w-20 shrink-0 overflow-hidden border border-[#E4B765]/50">
                        <SilkImage
                          src={saree.image}
                          alt={saree.name}
                          fallbackGradient={saree.fallbackGradient}
                          imgClassName={saree.imageFilterClass}
                          objectPosition="center 15%"
                          className="h-full w-full"
                        />
                      </div>
                      <div className="flex flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-serif text-lg font-medium text-[#3E0711]">
                              {saree.name}
                            </h3>
                            <button
                              type="button"
                              onClick={() => onRemove(saree.id)}
                              aria-label={`Remove ${saree.name} from wishlist`}
                              className="p-1 text-[#6E5A5D] hover:text-[#3E0711]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <p className="text-xs text-[#6E5A5D]">
                            {saree.weaveType} · {saree.stockNote}
                          </p>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <span className="tabular-price text-sm font-semibold text-[#211315]">
                            {formatINR(saree.priceINR)}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onSelectProduct(saree.id);
                            }}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#3E0711] underline decoration-[#E4B765] underline-offset-4"
                          >
                            <span>View Saree</span>
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProceedToCheckout?: () => void;
  onOpenOrders?: (tab?: 'my-orders' | 'track') => void;
  onOpenAdmin?: () => void;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  isOpen,
  onClose,
  onProceedToCheckout,
  onOpenOrders,
  onOpenAdmin,
}) => {
  const { authUser, isAdmin, cartCount, signInWithGoogle, signOut } = useCart();
  const [connecting, setConnecting] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [genderPref, setGenderPref] = useState<ProfileGender>('prefer_not_to_say');
  const [savingGender, setSavingGender] = useState(false);
  const [genderSavedNote, setGenderSavedNote] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setConnecting(false);
    setSigningOut(false);
    setErrorMsg(null);
    setGenderSavedNote(false);

    if (!authUser || isAdmin) return;
    let active = true;
    void loadOrCreateUserProfile().then((res) => {
      if (!active || !res.ok || !res.profile) return;
      setGenderPref(normalizeProfileGender(res.profile.gender));
    });
    return () => {
      active = false;
    };
  }, [authUser, isAdmin, isOpen]);

  const handleGenderChange = async (nextGender: ProfileGender) => {
    setGenderPref(nextGender);
    setGenderSavedNote(false);
    setSavingGender(true);
    const res = await updateUserProfileGender(nextGender);
    setSavingGender(false);
    if (res.ok) {
      setGenderSavedNote(true);
      window.setTimeout(() => setGenderSavedNote(false), 1800);
    }
  };

  const handleGoogleSignIn = async () => {
    if (connecting) return;
    setConnecting(true);
    setErrorMsg(null);
    const { error } = await signInWithGoogle(false);
    if (error) {
      setErrorMsg(error);
      setConnecting(false);
    }
  };

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    await signOut();
    setSigningOut(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B080E]/68 p-3 sm:p-4 backdrop-blur-[3px]"
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Patron Account Access"
            className="w-full max-w-md rounded-2xl border-2 border-[#C9963B] bg-[#F9F1E9] p-6 sm:p-7 text-[#2B080E] shadow-2xl"
          >
            <div className="flex items-start justify-between">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#E4B765] bg-[#3E0711] text-[#E4B765]">
                <User className="h-5 w-5" />
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close patron account dialog"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#3E0711] transition-colors hover:bg-[#EFE4DA] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {authUser ? (
              <div className="mt-5">
                <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9A702C]">
                  SIGNED IN WITH GOOGLE
                </p>
                <div className="mt-3 flex items-center gap-3.5 rounded-xl border border-[#C9963B]/45 bg-[#FFFDF9] p-3.5">
                  {authUser.avatarUrl ? (
                    <img
                      src={authUser.avatarUrl}
                      alt={authUser.fullName || authUser.email}
                      referrerPolicy="no-referrer"
                      className="h-11 w-11 shrink-0 rounded-full border border-[#C9963B]/60 object-cover"
                    />
                  ) : (
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#3E0711] font-serif text-lg font-semibold text-[#E4B765]">
                      {(authUser.fullName || authUser.email || 'A').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate font-serif text-lg font-medium text-[#3E0711]">
                      {authUser.fullName || 'Anusaya Patron'}
                    </p>
                    <p className="truncate font-sans text-xs text-[#5C4D46]">
                      {authUser.email}
                    </p>
                  </div>
                </div>

                {!isAdmin && (
                  <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-[#EFE4DA] bg-[#FFFDF9]/80 px-3.5 py-2.5">
                    <label
                      htmlFor="acct-gender-pref"
                      className="font-sans text-[11px] font-medium text-[#5C4D46]"
                    >
                      Gender <span className="text-[#8C7A70]">(Optional)</span>
                    </label>
                    <div className="flex items-center gap-2">
                      {genderSavedNote && (
                        <span className="font-sans text-[10px] font-semibold text-[#166534]">
                          Saved
                        </span>
                      )}
                      <select
                        id="acct-gender-pref"
                        value={genderPref}
                        disabled={savingGender}
                        onChange={(e) =>
                          void handleGenderChange(e.target.value as ProfileGender)
                        }
                        className="min-h-[34px] rounded-lg border border-[#DFC498] bg-[#F9F1E9] px-2.5 py-1 font-sans text-xs text-[#3E0711] focus:border-[#3E0711] focus:outline-none"
                      >
                        {PROFILE_GENDER_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                <div className="mt-5 space-y-2.5">
                  {!isAdmin && onOpenOrders && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenOrders('my-orders');
                      }}
                      className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-[#C9963B] bg-[#3E0711] px-6 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#F9F1E9] shadow-sm transition-colors hover:bg-[#520a18] cursor-pointer"
                    >
                      <Package className="h-4 w-4 text-[#E4B765]" />
                      <span>My Orders &amp; Live Tracking</span>
                    </button>
                  )}

                  {isAdmin && onOpenAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenAdmin();
                      }}
                      className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-[#C9963B] bg-[#3E0711] px-6 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#F9F1E9] shadow-sm transition-colors hover:bg-[#520a18] cursor-pointer"
                    >
                      <ShieldCheck className="h-4 w-4 text-[#E4B765]" />
                      <span>Admin Dashboard</span>
                    </button>
                  )}

                  {!isAdmin && cartCount > 0 && onProceedToCheckout && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onProceedToCheckout();
                      }}
                      className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-[#C9963B]/70 bg-[#FFFDF9] px-6 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#3E0711] transition-colors hover:bg-[#F5E9DC] cursor-pointer"
                    >
                      <span>Proceed to Checkout ({cartCount})</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => void handleSignOut()}
                    disabled={signingOut}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#3E0711]/35 bg-transparent px-5 font-sans text-xs font-semibold uppercase tracking-[0.12em] text-[#3E0711] transition-colors hover:bg-[#EFE4DA] disabled:opacity-50 cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>{signingOut ? 'Signing out...' : 'Sign Out'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-5">
                <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9A702C]">
                  SIGN IN / REGISTER
                </p>
                <h3 className="mt-1 font-serif text-3xl font-medium text-[#3E0711]">
                  Anusaya Patron Circle
                </h3>
                <p className="mt-2 font-sans text-xs leading-relaxed text-[#5C4D46]">
                  Sign in with Google to save your curated sarees across sessions and complete checkout effortlessly.
                </p>

                {errorMsg && (
                  <div
                    role="alert"
                    className="mt-4 flex items-start gap-2 rounded-xl border border-[#8F1922]/30 bg-[#FEF2F2] px-3 py-2 text-xs text-[#8F1922]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="mt-5 space-y-3.5">
                  <button
                    type="button"
                    onClick={() => void handleGoogleSignIn()}
                    disabled={connecting}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-3 rounded-full border border-[#C9963B] bg-[#3E0711] px-6 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#F9F1E9] shadow-md transition-colors hover:bg-[#520a18] disabled:cursor-wait disabled:opacity-75 cursor-pointer"
                  >
                    {connecting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin text-[#E4B765]" />
                        <span>Connecting to Google...</span>
                      </>
                    ) : (
                      <>
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white shadow-xs">
                          <GoogleMarkIcon className="h-4 w-4" />
                        </span>
                        <span>Continue with Google</span>
                      </>
                    )}
                  </button>

                  {onOpenOrders && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenOrders('track');
                      }}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#C9963B]/65 bg-[#FFFDF9] px-5 font-sans text-xs font-semibold uppercase tracking-[0.12em] text-[#3E0711] transition-colors hover:bg-[#F5E9DC] cursor-pointer"
                    >
                      <Truck className="h-3.5 w-3.5 text-[#9A702C]" />
                      <span>Track an Order</span>
                    </button>
                  )}

                  <p className="text-center font-sans text-[11px] text-[#6E5A5D]">
                    By continuing, you agree to our Terms of Service and Privacy Policy.
                  </p>
                  <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#6E5A5D]">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#C9963B]" />
                    <span>Encrypted Google OAuth · Bag Preserved</span>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
