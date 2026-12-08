import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { formatINR } from '../../data/mockData';
import type { CartItem } from '../../types/store';
import { SilkImage } from '../ui/SilkImage';

interface CartDrawerProps {
  isOpen: boolean;
  startInCheckout: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
}

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  startInCheckout,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}) => {
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [paymentMode, setPaymentMode] = useState<'upi' | 'card'>('upi');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerPin, setCustomerPin] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [orderRef, setOrderRef] = useState('');
  const [confirmedTotal, setConfirmedTotal] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setStep(startInCheckout && items.length > 0 ? 'checkout' : 'bag');
      setFormError(null);
    }
  }, [isOpen, startInCheckout, items.length]);

  const subtotal = items.reduce((sum, item) => sum + item.priceINR * item.quantity, 0);

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || customerPhone.trim().length < 10 || !/^[1-8][0-9]{5}$/.test(customerPin.trim())) {
      setFormError('Please provide your full name, 10-digit mobile number, and 6-digit PIN code.');
      return;
    }
    setFormError(null);
    const ref = `AT-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrderRef(ref);
    setConfirmedTotal(subtotal);
    onClearCart();
    setStep('confirmed');
  };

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
            className="fixed inset-0 z-50 bg-[#211315]/60 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.42, ease: LUXURY_EASE }}
            aria-label="Shopping Bag"
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l-2 border-[#D8A955] bg-[#FFFDF9] text-[#2B1014] shadow-2xl"
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-[#E6D2AE] bg-[#420810] px-6 py-5 text-[#FBF4EC]">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#F6E2AE]">
                  {step === 'bag'
                    ? 'Your Saree Bag'
                    : step === 'checkout'
                      ? 'Express Checkout'
                      : 'Order Confirmed'}
                </h2>
                {step === 'bag' && (
                  <p className="text-xs text-[#FBF4EC]/75">
                    {items.reduce((acc, i) => acc + i.quantity, 0)} piece(s) selected
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close bag drawer"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D8A955]/50 text-[#F3D998] hover:bg-[#5E0E1A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {step === 'confirmed' ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-8">
                  <div className="inline-flex h-14 w-14 items-center justify-center border border-[#E4B765] bg-[#3E0711] text-[#E4B765]">
                    <CheckCircle2 className="h-7 w-7" />
                  </div>
                  <p className="mt-5 text-xs tracking-[0.18em] text-[#6E5A5D]">
                    Order Reference · {orderRef}
                  </p>
                  <h3 className="mt-2 font-serif text-3xl font-medium text-[#3E0711]">
                    Thank You, {customerName}
                  </h3>
                  <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#6E5A5D]">
                    Your heirloom handloom order ({formatINR(confirmedTotal)}) is reserved at our Pune atelier. Our stylist will share your dispatch tracking & Silk Mark certificate shortly.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-8 bg-[#3E0711] px-7 py-3.5 text-xs font-medium tracking-[0.08em] text-[#F9F1E9] hover:bg-[#570d1b]"
                  >
                    Continue Exploring
                  </button>
                </div>
              ) : step === 'checkout' ? (
                <form id="express-checkout-form" onSubmit={handleConfirmOrder} className="space-y-5">
                  <div className="border border-[#E4B765]/55 bg-[#F1E5D8]/60 p-4 text-xs">
                    <div className="flex items-center justify-between font-medium text-[#3E0711]">
                      <span>Order Total ({items.length} item{items.length > 1 ? 's' : ''})</span>
                      <span className="tabular-price text-base font-semibold">
                        {formatINR(subtotal)}
                      </span>
                    </div>
                    <p className="mt-1 text-[#6E5A5D]">
                      Complimentary insured pan-India courier included
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#3E0711]">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Meera Deshmukh"
                      className="mt-1.5 w-full border border-[#E4B765]/75 bg-[#F9F1E9] px-3.5 py-2.5 text-sm focus:border-[#3E0711] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#3E0711]">
                        Mobile (WhatsApp)
                      </label>
                      <input
                        type="tel"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                        placeholder="98XXXXXXXX"
                        className="tabular-price mt-1.5 w-full border border-[#E4B765]/75 bg-[#F9F1E9] px-3.5 py-2.5 text-sm focus:border-[#3E0711] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#3E0711]">
                        Delivery PIN Code
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={customerPin}
                        onChange={(e) => setCustomerPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="411001"
                        className="tabular-price mt-1.5 w-full border border-[#E4B765]/75 bg-[#F9F1E9] px-3.5 py-2.5 text-sm focus:border-[#3E0711] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-[#3E0711]">
                      Payment Method
                    </span>
                    <div className="mt-2 grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setPaymentMode('upi')}
                        className={`border px-3 py-3 text-xs font-medium transition-colors ${
                          paymentMode === 'upi'
                            ? 'border-[#3E0711] bg-[#3E0711] text-[#F9F1E9]'
                            : 'border-[#E4B765]/65 text-[#3E0711]'
                        }`}
                      >
                        UPI (GPay / PhonePe)
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMode('card')}
                        className={`border px-3 py-3 text-xs font-medium transition-colors ${
                          paymentMode === 'card'
                            ? 'border-[#3E0711] bg-[#3E0711] text-[#F9F1E9]'
                            : 'border-[#E4B765]/65 text-[#3E0711]'
                        }`}
                      >
                        Credit / Debit Card
                      </button>
                    </div>
                  </div>

                  {formError && <p className="text-xs text-[#8F1922]">{formError}</p>}

                  <button
                    type="button"
                    onClick={() => setStep('bag')}
                    className="text-xs font-medium text-[#3E0711] underline decoration-[#E4B765] underline-offset-4"
                  >
                    ← Return to Bag
                  </button>
                </form>
              ) : items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-12">
                  <div className="inline-flex h-14 w-14 items-center justify-center border border-[#E4B765]/60 bg-[#F1E5D8] text-[#3E0711]">
                    <ShoppingBag className="h-6 w-6 stroke-[1.4]" />
                  </div>
                  <h3 className="mt-5 font-serif text-2xl font-medium text-[#3E0711]">
                    Your Bag Is Empty
                  </h3>
                  <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#6E5A5D]">
                    Explore our single-loom Kanjivaram, Banarasi, and Yeola Paithani weaves to reserve your piece.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-6 bg-[#3E0711] px-6 py-3 text-xs font-medium tracking-[0.06em] text-[#F9F1E9] hover:bg-[#570d1b]"
                  >
                    Browse Sarees
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-[#E4B765]/35">
                  {items.map((item) => (
                    <li key={item.id} className="flex gap-4 py-5 first:pt-0">
                      <div className="aspect-[3/4] w-20 shrink-0 overflow-hidden border border-[#E4B765]/50">
                        <SilkImage
                          src={item.image}
                          alt={item.name}
                          fallbackGradient={item.fallbackGradient}
                          imgClassName={item.imageFilterClass}
                          objectPosition="center 15%"
                          className="h-full w-full"
                        />
                      </div>

                      <div className="flex flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-serif text-lg font-medium leading-snug text-[#3E0711]">
                              {item.name}
                            </h3>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.id)}
                              aria-label={`Remove ${item.name}`}
                              className="p-1 text-[#6E5A5D] hover:text-[#3E0711]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <p className="mt-0.5 text-xs text-[#6E5A5D]">
                            {item.weaveType} · {item.shadeName}
                          </p>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center border border-[#E4B765]/70 bg-[#F9F1E9]">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.id, -1)}
                              aria-label="Decrease quantity"
                              className="inline-flex h-8 w-8 items-center justify-center text-[#3E0711] hover:bg-[#F1E5D8]"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="tabular-price w-8 text-center text-xs font-medium text-[#211315]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.id, 1)}
                              aria-label="Increase quantity"
                              className="inline-flex h-8 w-8 items-center justify-center text-[#3E0711] hover:bg-[#F1E5D8]"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <span className="tabular-price text-sm font-semibold text-[#211315]">
                            {formatINR(item.priceINR * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer Totals & CTA */}
            {step === 'bag' && items.length > 0 && (
              <div className="border-t border-[#E6D2AE] bg-[#FBF4EC] px-6 py-5">
                <div className="flex items-center justify-between text-xs text-[#6E4E52]">
                  <span>Insured Pan-India Shipping</span>
                  <span className="font-semibold text-[#420810]">Complimentary</span>
                </div>
                <div className="mt-2.5 flex items-baseline justify-between">
                  <span className="font-serif text-xl font-semibold text-[#420810]">Subtotal</span>
                  <span className="tabular-price text-xl font-semibold text-[#420810]">
                    {formatINR(subtotal)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#6E4E52]">
                  Inclusive of GST & archival keepsake packaging
                </p>

                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="mt-4 w-full rounded-full bg-[#420810] py-3.5 text-sm font-semibold tracking-[0.04em] text-[#F5DC9B] shadow-md transition-colors hover:bg-[#5E0E1A]"
                >
                  Proceed to Checkout
                </button>

                <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-[#6E4E52]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#C6923B]" />
                  <span>Silk Mark Guaranteed · 7-Day Easy Exchange</span>
                </div>
              </div>
            )}

            {step === 'checkout' && (
              <div className="border-t border-[#E6D2AE] bg-[#FBF4EC] px-6 py-5">
                <button
                  type="submit"
                  form="express-checkout-form"
                  className="bg-royal-gold w-full rounded-full py-3.5 text-sm font-semibold tracking-[0.04em] text-[#31050A] shadow-md"
                >
                  Confirm & Place Order ({formatINR(subtotal)})
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
