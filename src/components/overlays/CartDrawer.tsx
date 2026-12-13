import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { formatINR } from '../../data/mockData';
import { isCutoutImageSrc } from '../../context/CartContext';
import type { CartItem } from '../../types/store';
import { SilkImage } from '../ui/SilkImage';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onProceedToBuy: () => void;
}

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToBuy,
}) => {
  // Lock scroll cleanly while bag drawer is open and support Escape close
  useEffect(() => {
    if (!isOpen) return;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [isOpen, onClose]);

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.priceINR * item.quantity, 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-[#2B080E]/60 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.42, ease: LUXURY_EASE }}
            role="dialog"
            aria-modal="true"
            aria-label="Your Saree Bag"
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l-2 border-[#C9963B] bg-[#FFFDF9] text-[#2B080E] shadow-2xl"
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-[#E6D2AE] bg-[#3E0711] px-5 sm:px-6 py-4 text-[#F9F1E9]">
              <div>
                <h2 className="font-serif text-2xl font-medium text-[#F6E2AE]">
                  Your Saree Bag
                </h2>
                <p className="text-xs text-[#F9F1E9]/80">
                  {totalCount} saree{totalCount === 1 ? '' : 's'} / piece{totalCount === 1 ? '' : 's'} selected
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close bag drawer"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#E4B765]/50 text-[#F3D998] hover:bg-[#520a18] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-12">
                  <div className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-[#E4B765]/60 bg-[#F9F1E9] text-[#3E0711]">
                    <ShoppingBag className="h-6 w-6 stroke-[1.4]" />
                  </div>
                  <h3 className="mt-5 font-serif text-2xl font-medium text-[#3E0711]">
                    Your Bag Is Empty
                  </h3>
                  <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#5C4D46]">
                    Explore our Bridal Edit, Kanjivaram, Banarasi, and Yeola Paithani drapes to reserve your piece.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-6 min-h-[44px] rounded-full bg-[#3E0711] px-7 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#F9F1E9] hover:bg-[#570d1b] cursor-pointer"
                  >
                    Browse Sarees
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-[#E4B765]/35">
                  {items.map((item) => (
                    <li key={item.id} className="flex gap-4 py-5 first:pt-0">
                      <div className="aspect-[3/4] w-20 shrink-0 overflow-hidden rounded-xl border border-[#E4B765]/40 bg-[#F5E9DC] p-1">
                        {isCutoutImageSrc(item.image) ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-contain object-bottom"
                          />
                        ) : (
                          <SilkImage
                            src={item.image}
                            alt={item.name}
                            fallbackGradient={item.fallbackGradient}
                            imgClassName={item.imageFilterClass}
                            objectPosition="center 15%"
                            className="h-full w-full"
                          />
                        )}
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-serif text-lg font-medium leading-snug text-[#3E0711] line-clamp-2">
                              {item.name}
                            </h3>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.id)}
                              aria-label={`Remove ${item.name}`}
                              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#6E5A5D] hover:bg-[#F5E9DC] hover:text-[#8F1922] cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <p className="mt-0.5 truncate text-xs text-[#6E5A5D]">
                            {item.weaveType} · {item.shadeName}
                          </p>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center rounded-full border border-[#C9963B]/65 bg-[#F9F1E9]">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.id, -1)}
                              aria-label={`Decrease quantity of ${item.name}`}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-l-full text-[#3E0711] hover:bg-[#EFE4DA] cursor-pointer"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="tabular-price w-8 text-center text-xs font-semibold text-[#2B080E]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.id, 1)}
                              aria-label={`Increase quantity of ${item.name}`}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-r-full text-[#3E0711] hover:bg-[#EFE4DA] cursor-pointer"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <span className="tabular-price text-sm font-semibold text-[#2B080E]">
                            {formatINR(item.priceINR * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer Price Summary & Primary Proceed to Buy */}
            {items.length > 0 && (
              <div className="border-t border-[#E6D2AE] bg-[#F9F1E9] px-5 sm:px-6 pt-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
                <div className="space-y-1.5 text-xs text-[#5C4D46]">
                  <div className="flex items-center justify-between">
                    <span>Subtotal</span>
                    <span className="tabular-price font-semibold text-[#2B080E]">
                      {formatINR(subtotal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Free Insured Delivery</span>
                    <span className="font-semibold text-[#166534]">FREE</span>
                  </div>
                </div>

                <div className="mt-3 flex items-baseline justify-between border-t border-[#C9963B]/35 pt-3">
                  <span className="font-serif text-xl font-semibold text-[#3E0711]">
                    Total
                  </span>
                  <span className="tabular-price text-xl font-bold text-[#3E0711]">
                    {formatINR(subtotal)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onProceedToBuy}
                  className="mt-4 inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[#3E0711] px-6 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#F9F1E9] shadow-md transition-colors hover:bg-[#520a18] cursor-pointer"
                >
                  Proceed to Buy · {formatINR(subtotal)}
                </button>

                <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-[#6E4E52]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#C6923B]" />
                  <span>No login required · Instant guest checkout</span>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
