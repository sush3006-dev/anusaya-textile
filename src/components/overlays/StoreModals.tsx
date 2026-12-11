import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Heart, Search, Trash2, User, X } from 'lucide-react';
import { catalogSarees, formatINR } from '../../data/mockData';
import { tryTheLookByMood, type MoodSlug } from '../../data/tryTheLookData';
import { SilkImage } from '../ui/SilkImage';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProduct: (catalogId: string) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  onSelectProduct,
}) => {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return catalogSarees.slice(0, 4);
    return catalogSarees.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.weaveType.toLowerCase().includes(q) ||
        s.shadeName.toLowerCase().includes(q) ||
        s.origin.toLowerCase().includes(q) ||
        s.sku.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-start justify-center bg-[#211315]/65 p-4 pt-16 sm:pt-24 backdrop-blur-[2px]"
        >
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Search Anusaya Textile catalog"
            className="w-full max-w-2xl rounded-2xl border-2 border-[#D8A955] bg-[#FFFDF9] p-6 shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-[#E4B765]/60 pb-3.5">
              <Search className="h-5 w-5 text-[#3E0711]" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Kanjivaram, Banarasi, Paithani, Emerald, or SKU..."
                className="flex-1 bg-transparent text-base text-[#211315] placeholder:text-[#6E5A5D] focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="inline-flex h-9 w-9 items-center justify-center text-[#3E0711] hover:bg-[#F1E5D8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5">
              <p className="text-xs tracking-[0.14em] text-[#6E5A5D]">
                {query.trim()
                  ? `${results.length} Matching Weave${results.length === 1 ? '' : 's'}`
                  : 'Curated Highlights'}
              </p>

              {results.length === 0 ? (
                <p className="py-10 text-center text-sm text-[#6E5A5D]">
                  No handloom sarees matched “{query}”. Try searching Kanjivaram, Banarasi, Paithani, or Ivory.
                </p>
              ) : (
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {results.map((saree) => (
                    <button
                      key={saree.id}
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectProduct(saree.id);
                      }}
                      className="flex items-center gap-3.5 border border-[#E4B765]/40 bg-[#F9F1E9] p-2.5 text-left transition-colors hover:border-[#3E0711] hover:bg-[#F1E5D8]/60"
                    >
                      <div className="aspect-[3/4] w-14 shrink-0 overflow-hidden">
                        <SilkImage
                          src={saree.image}
                          alt={saree.name}
                          fallbackGradient={saree.fallbackGradient}
                          imgClassName={saree.imageFilterClass}
                          objectPosition="center 15%"
                          className="h-full w-full"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="block text-[11px] text-[#6E5A5D]">
                          {saree.weaveType} · {saree.shadeName}
                        </span>
                        <span className="block truncate font-serif text-lg font-medium text-[#3E0711]">
                          {saree.name}
                        </span>
                        <span className="tabular-price text-xs font-semibold text-[#211315]">
                          {formatINR(saree.priceINR)}
                        </span>
                      </div>
                    </button>
                  ))}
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
}

export const AccountModal: React.FC<AccountModalProps> = ({ isOpen, onClose }) => {
  const [phone, setPhone] = useState('');
  const [submitted, setSubmitted] = useState(false);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#211315]/65 p-4 backdrop-blur-[2px]"
        >
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Patron Account Access"
            className="w-full max-w-md rounded-2xl border-2 border-[#D8A955] bg-[#FFFDF9] p-7 text-[#2B1014] shadow-2xl"
          >
            <div className="flex items-start justify-between">
              <div className="inline-flex h-10 w-10 items-center justify-center border border-[#E4B765] bg-[#3E0711] text-[#E4B765]">
                <User className="h-5 w-5" />
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close patron account dialog"
                className="inline-flex h-9 w-9 items-center justify-center text-[#3E0711] hover:bg-[#F1E5D8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h3 className="mt-5 font-serif text-3xl font-medium text-[#3E0711]">
              Anusaya Patron Circle
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#6E5A5D]">
              Access your saved Silk Mark certificates, trousseau consultations, and insured shipment tracking via your mobile number.
            </p>

            {submitted ? (
              <div className="mt-6 border border-[#E4B765]/70 bg-[#F1E5D8] p-4 text-xs">
                <p className="font-semibold text-[#3E0711]">
                  Private Access Link Sent
                </p>
                <p className="mt-1 text-[#6E5A5D]">
                  We have prepared an OTP verification code for +91 {phone}. You may also message our Pune concierge directly for order lookups.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setPhone('');
                    onClose();
                  }}
                  className="mt-4 bg-[#3E0711] px-4 py-2 text-xs font-medium text-[#F9F1E9]"
                >
                  Done
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (phone.length === 10) setSubmitted(true);
                }}
                className="mt-6 space-y-4"
              >
                <div>
                  <label className="block text-xs font-medium text-[#3E0711]">
                    10-Digit Mobile Number
                  </label>
                  <div className="mt-1.5 flex border border-[#E4B765]/75 bg-[#F9F1E9]">
                    <span className="tabular-price flex items-center border-r border-[#E4B765]/40 px-3 text-sm text-[#6E5A5D]">
                      +91
                    </span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder="98204 11809"
                      className="tabular-price flex-1 bg-transparent px-3.5 py-2.5 text-sm focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={phone.length < 10}
                  className="w-full bg-[#3E0711] py-3.5 text-xs font-medium tracking-[0.08em] text-[#F9F1E9] transition-colors hover:bg-[#570d1b] disabled:opacity-50"
                >
                  Request WhatsApp OTP
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
