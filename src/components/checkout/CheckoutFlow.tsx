import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Building2,
  Check,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  Minus,
  PackageCheck,
  Plus,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trash2,
  Truck,
} from 'lucide-react';
import { formatINR } from '../../data/mockData';
import {
  estimatePincodeDelivery,
  INDIAN_STATES,
  isCutoutImageSrc,
  normalizeIndianState,
  useCart,
  type CheckoutPaymentMethod,
  type ConfirmedOrderReceipt,
  type SavedDeliveryAddress,
} from '../../context/CartContext';
import {
  placeCheckoutOrder,
  type OnlineChannel,
} from '../../lib/payments/checkout';
import {
  isPrimarySareeCartItem,
  trackSareeEvent,
} from '../../lib/analytics/trackSareeEvent';
import {
  loadOrCreateUserProfile,
  mergeProfileIntoDraftAddress,
  PROFILE_GENDER_OPTIONS,
  type ProfileGender,
} from '../../lib/supabase/profiles';
import { OnlinePaymentModal } from './OnlinePaymentModal';
import { OrderConfirmedCelebration } from './OrderConfirmedCelebration';
import { SilkImage } from '../ui/SilkImage';

interface CheckoutFlowProps {
  onBackHome: () => void;
  onTrackOrder?: (orderNumber: string) => void;
}

type CheckoutStep = 1 | 2 | 3;

export const CheckoutFlow: React.FC<CheckoutFlowProps> = ({
  onBackHome,
  onTrackOrder,
}) => {
  const {
    cartItems,
    savedAddress,
    setSavedAddress,
    authUser,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  // Check if a previously saved address is already complete so returning buyers can jump right to review or edit anytime
  const isAddressComplete = (addr: SavedDeliveryAddress): boolean =>
    Boolean(
      addr.fullName.trim().length >= 2 &&
      /^[6-9]\d{9}$/.test(addr.mobile.trim()) &&
      /^[1-8]\d{5}$/.test(addr.pincode.trim()) &&
      addr.houseNo.trim().length >= 1 &&
      addr.streetArea.trim().length >= 3 &&
      addr.city.trim().length >= 2 &&
      addr.state.trim().length >= 2
    );

  const [draftAddress, setDraftAddress] = useState<SavedDeliveryAddress>(() => ({
    ...savedAddress,
    fullName: savedAddress.fullName || authUser?.fullName || '',
  }));
  const [addressConfirmed, setAddressConfirmed] = useState<boolean>(() =>
    isAddressComplete(savedAddress)
  );
  const [summaryConfirmed, setSummaryConfirmed] = useState<boolean>(false);
  const [activeStep, setActiveStep] = useState<CheckoutStep>(() =>
    isAddressComplete(savedAddress) ? 2 : 1
  );
  const [addressErrors, setAddressErrors] = useState<
    Partial<Record<keyof SavedDeliveryAddress, string>>
  >({});

  // Debounced 6-digit Indian Pincode auto-detection (District & State via api.postalpincode.in)
  const [isLookingUpPin, setIsLookingUpPin] = useState(false);
  const [pinLookupError, setPinLookupError] = useState<string | null>(null);
  const [pinOfficeBadge, setPinOfficeBadge] = useState<string | null>(null);

  // Track checkout start once per checkout session
  const trackedCheckoutStartRef = useRef(false);
  useEffect(() => {
    if (trackedCheckoutStartRef.current || cartItems.length === 0) return;
    trackedCheckoutStartRef.current = true;

    for (const item of cartItems) {
      if (isPrimarySareeCartItem(item)) {
        void trackSareeEvent({
          sareeId: item.catalogId || item.id,
          sareeTitle: item.name,
          sareePrice: item.priceINR,
          eventType: 'start_checkout',
          userId: authUser?.id || null,
        });
      }
    }
  }, [authUser?.id, cartItems]);

  // Load authenticated user's public.profiles row (creating fallback if missing) & pre-fill Delivery Address
  useEffect(() => {
    if (!authUser?.id) return;

    let cancelled = false;
    void loadOrCreateUserProfile().then((res) => {
      if (cancelled) return;
      if (!res.ok) return;

      const profile = res.profile;
      if (!profile) {
        if (authUser.fullName) {
          setDraftAddress((prev) =>
            prev.fullName.trim() ? prev : { ...prev, fullName: authUser.fullName }
          );
        }
        return;
      }

      setDraftAddress((prev) => mergeProfileIntoDraftAddress(prev, profile));
      setSavedAddress((prev) => mergeProfileIntoDraftAddress(prev, profile));
    });

    return () => {
      cancelled = true;
    };
  }, [authUser?.id, authUser?.fullName, setSavedAddress]);

  useEffect(() => {
    if (activeStep !== 1) return;

    const clean = draftAddress.pincode.trim();
    if (clean.length < 6) {
      setPinLookupError(null);
      setPinOfficeBadge(null);
      setIsLookingUpPin(false);
      return;
    }

    if (!/^[1-8][0-9]{5}$/.test(clean)) {
      setPinLookupError('Please enter a valid 6-digit Indian PIN code.');
      setPinOfficeBadge(null);
      setIsLookingUpPin(false);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setIsLookingUpPin(true);
      setPinLookupError(null);

      try {
        const res = await fetch(`https://api.postalpincode.in/pincode/${clean}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error('Postal API request failed');

        const json = (await res.json()) as Array<{
          Status: string;
          PostOffice: Array<{ District: string; State: string }> | null;
        }>;
        const first = json?.[0];

        if (!first || first.Status !== 'Success' || !first.PostOffice?.length) {
          setPinLookupError(
            'Pincode not found in India Post directory. Please verify or enter City & State manually.'
          );
          setPinOfficeBadge(null);
          return;
        }

        const primary = first.PostOffice[0];
        const district = primary.District.replace(/\s+District$/i, '').trim();
        const state = normalizeIndianState(primary.State);

        setDraftAddress((prev) => ({
          ...prev,
          city: district || prev.city,
          state: state || prev.state,
        }));
        setAddressErrors((prev) => ({
          ...prev,
          pincode: undefined,
          city: undefined,
          state: undefined,
        }));
        setPinOfficeBadge(`Deliverable to ${district}, ${state}`);
      } catch (err) {
        if ((err as { name?: string })?.name === 'AbortError') return;
        setPinOfficeBadge(null);
      } finally {
        if (!controller.signal.aborted) {
          setIsLookingUpPin(false);
        }
      }
    }, 320);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [draftAddress.pincode, activeStep]);

  // Payment state (Pay Online selected by default; isolated via checkout payment adapter)
  const [paymentMethod, setPaymentMethod] = useState<CheckoutPaymentMethod>('online');
  const [onlineModalOpen, setOnlineModalOpen] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  // Order confirmation receipt
  const [confirmedReceipt, setConfirmedReceipt] =
    useState<ConfirmedOrderReceipt | null>(null);

  const totalCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const subtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.priceINR * item.quantity, 0),
    [cartItems]
  );

  const pinEstimate = useMemo(
    () => estimatePincodeDelivery(draftAddress.pincode),
    [draftAddress.pincode]
  );

  const handleSaveAddress = (e?: React.FormEvent) => {
    e?.preventDefault();
    const errs: Partial<Record<keyof SavedDeliveryAddress, string>> = {};

    if (draftAddress.fullName.trim().length < 2) {
      errs.fullName = 'Please enter your full name.';
    }
    if (!/^[6-9]\d{9}$/.test(draftAddress.mobile.trim())) {
      errs.mobile = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (!/^[1-8]\d{5}$/.test(draftAddress.pincode.trim())) {
      errs.pincode = 'Enter a valid 6-digit Indian PIN code.';
    }
    if (!draftAddress.houseNo.trim()) {
      errs.houseNo = 'Enter Flat / House No. or Building name.';
    }
    if (draftAddress.streetArea.trim().length < 3) {
      errs.streetArea = 'Enter Street, Area, or Landmark.';
    }
    if (draftAddress.city.trim().length < 2) {
      errs.city = 'Enter City / Town.';
    }
    if (!draftAddress.state.trim()) {
      errs.state = 'Select your State.';
    }

    setAddressErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSavedAddress({ ...draftAddress });
    setAddressConfirmed(true);
    setActiveStep(2);
  };

  const handleContinueToPayment = () => {
    if (cartItems.length === 0) return;
    setSummaryConfirmed(true);
    setPaymentError(null);
    setActiveStep(3);
  };

  const resolvedEta = pinEstimate.valid
    ? pinEstimate.etaText.replace('Estimated Delivery in ', '')
    : '3–5 business days';

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0 || placingOrder) return;
    if (!addressConfirmed) {
      setActiveStep(1);
      return;
    }

    if (!authUser) {
      setPaymentError('Please sign in with Google before placing your order.');
      return;
    }

    setPaymentError(null);

    if (paymentMethod === 'online') {
      setOnlineModalOpen(true);
      return;
    }

    // Cash on Delivery (COD): insert directly into Supabase `orders` table
    setPlacingOrder(true);
    try {
      const result = await placeCheckoutOrder({
        user: authUser,
        address: draftAddress,
        items: cartItems,
        totalAmount: subtotal,
        paymentMethod: 'cod',
        estimatedDelivery: resolvedEta,
      });

      if (!result.ok || !result.receipt) {
        setPaymentError(result.error || 'Could not place your COD order. Please try again.');
        return;
      }

      clearCart();
      setConfirmedReceipt(result.receipt);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setPaymentError('Unable to reach order service. Please try again.');
    } finally {
      setPlacingOrder(false);
    }
  };

  const handleDemoOnlineConfirm = async (
    channel: OnlineChannel,
    detail: string
  ): Promise<{ ok: boolean; error?: string }> => {
    if (cartItems.length === 0) {
      return { ok: false, error: 'Your shopping bag is empty.' };
    }

    const result = await placeCheckoutOrder({
      user: authUser,
      address: draftAddress,
      items: cartItems,
      totalAmount: subtotal,
      paymentMethod: 'online',
      onlineChannel: channel,
      onlineChannelDetail: detail,
      estimatedDelivery: resolvedEta,
    });

    if (!result.ok || !result.receipt) {
      return {
        ok: false,
        error: result.error || 'Unable to confirm order in database. Please try again.',
      };
    }

    setOnlineModalOpen(false);
    clearCart();
    setConfirmedReceipt(result.receipt);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return { ok: true };
  };

  // ORDER CONFIRMED CELEBRATION VIEW
  if (confirmedReceipt) {
    return (
      <OrderConfirmedCelebration
        receipt={confirmedReceipt}
        onContinueExploring={onBackHome}
        onTrackOrder={onTrackOrder}
      />
    );
  }

  const renderMobileStickyAction = () => {
    if (cartItems.length === 0) return null;

    let label = 'Save & Continue';
    let onAction: () => void = () => handleSaveAddress();

    if (activeStep === 2) {
      label = 'Continue to Payment';
      onAction = handleContinueToPayment;
    } else if (activeStep === 3) {
      label = placingOrder
        ? 'Placing Order...'
        : `Place Order · ${formatINR(subtotal)}`;
      onAction = () => void handlePlaceOrder();
    }

    return (
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#C9963B]/45 bg-[#FFFDF9]/96 px-4 pt-2.5 pb-[calc(0.65rem+env(safe-area-inset-bottom))] shadow-[0_-10px_28px_rgba(43,8,14,0.12)] backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="block font-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7A6356]">
              Total Payable
            </span>
            <span className="tabular-price font-sans text-lg font-bold text-[#3E0711]">
              {formatINR(subtotal)}
            </span>
          </div>
          <button
            type="button"
            disabled={placingOrder}
            onClick={onAction}
            className="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-full bg-[#3E0711] px-5 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#F9F1E9] shadow-md transition-colors hover:bg-[#520a18] disabled:opacity-65 cursor-pointer whitespace-nowrap"
          >
            {label}
          </button>
        </div>
      </div>
    );
  };

  return (
    <section
      aria-label="Anusaya Secure Checkout"
      className="w-full overflow-x-clip bg-[#F9F3EE] pt-7 pb-28 lg:pb-16 px-4 sm:px-6 lg:px-12"
    >
      <div className="mx-auto max-w-[1320px]">
        {/* Focused Checkout Title & 3-Step Visual Indicator */}
        <div className="mb-6 flex flex-col gap-4 border-b border-[#E4B765]/35 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="block font-sans text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#9A702C]">
              STEP-BY-STEP ATELIER CHECKOUT
            </span>
            <h1 className="mt-0.5 font-serif text-2xl sm:text-3xl font-medium text-[#2B080E]">
              Complete Your Order
            </h1>
          </div>

          {/* 3-Step Visual Indicator */}
          <nav aria-label="Checkout progress" className="flex items-center gap-2 sm:gap-3">
            {(
              [
                { num: 1 as CheckoutStep, label: 'Address', done: addressConfirmed && activeStep !== 1 },
                { num: 2 as CheckoutStep, label: 'Summary', done: summaryConfirmed && activeStep === 3 },
                { num: 3 as CheckoutStep, label: 'Payment', done: false },
              ] as const
            ).map((stepObj, idx) => {
              const isCurrent = activeStep === stepObj.num;
              const isUnlocked =
                stepObj.num === 1 ||
                (stepObj.num === 2 && addressConfirmed) ||
                (stepObj.num === 3 && addressConfirmed && summaryConfirmed);

              return (
                <React.Fragment key={stepObj.num}>
                  {idx > 0 && (
                    <span aria-hidden="true" className="h-px w-4 sm:w-6 bg-[#C9963B]/45" />
                  )}
                  <button
                    type="button"
                    disabled={!isUnlocked}
                    onClick={() => {
                      if (isUnlocked) setActiveStep(stepObj.num);
                    }}
                    className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3 py-1 font-sans text-xs font-medium transition-colors ${isCurrent
                      ? 'bg-[#3E0711] text-[#F9F1E9]'
                      : stepObj.done
                        ? 'border border-[#C9963B]/60 bg-white text-[#3E0711] cursor-pointer'
                        : 'border border-[#E5D9D0] bg-[#FDF9F5] text-[#8C7A70] cursor-not-allowed'
                      }`}
                  >
                    <span
                      className={`flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold ${isCurrent
                        ? 'bg-[#E4B765] text-[#2B080E]'
                        : stepObj.done
                          ? 'bg-[#3E0711] text-[#E4B765]'
                          : 'bg-[#EADFD6] text-[#5C4D46]'
                        }`}
                    >
                      {stepObj.done ? <Check className="h-2.5 w-2.5" /> : stepObj.num}
                    </span>
                    <span>{stepObj.label}</span>
                  </button>
                </React.Fragment>
              );
            })}
          </nav>
        </div>

        {/* Empty Bag Guard */}
        {cartItems.length === 0 ? (
          <div className="mx-auto max-w-lg rounded-2xl border border-[#C9963B]/45 bg-[#FFFDF9] p-8 text-center shadow-sm">
            <h2 className="font-serif text-2xl text-[#3E0711]">Your Bag Is Currently Empty</h2>
            <p className="mt-2 font-sans text-sm text-[#5C4D46]">
              Explore our Bridal Edit, Silk collections, or curated looks to add a saree to your bag.
            </p>
            <button
              type="button"
              onClick={onBackHome}
              className="mt-6 inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#3E0711] px-7 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#F9F1E9] hover:bg-[#520a18] cursor-pointer"
            >
              Browse Sarees
            </button>
          </div>
        ) : (
          /* Desktop 8 / 4 Columns Flipkart-Style Accordion & Price Card */
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
            {/* LEFT 8 COLS: 3 Collapsible Checkout Steps */}
            <div className="space-y-4 lg:col-span-8">
              {/* STEP 1: DELIVERY ADDRESS */}
              <div className="overflow-hidden rounded-2xl border border-[#C9963B]/45 bg-[#FFFDF9] shadow-[0_8px_24px_rgba(43,8,14,0.05)]">
                <div
                  className={`flex items-center justify-between gap-3 px-5 py-4 ${activeStep === 1 ? 'bg-[#3E0711] text-[#F9F1E9]' : 'bg-[#FFFDF9] text-[#2B080E]'
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded font-sans text-xs font-bold ${activeStep === 1
                        ? 'bg-[#E4B765] text-[#2B080E]'
                        : 'bg-[#F5E9DC] text-[#3E0711]'
                        }`}
                    >
                      1
                    </span>
                    <div>
                      <h2 className="font-sans text-sm font-semibold uppercase tracking-[0.12em]">
                        Delivery Address
                      </h2>
                    </div>
                    {addressConfirmed && activeStep !== 1 && (
                      <Check className="h-4 w-4 text-[#166534]" />
                    )}
                  </div>

                  {activeStep !== 1 && (
                    <button
                      type="button"
                      onClick={() => setActiveStep(1)}
                      className="inline-flex min-h-[38px] items-center rounded-full border border-[#C9963B]/60 px-4 font-sans text-xs font-semibold text-[#3E0711] hover:bg-[#F9F1E9] cursor-pointer"
                    >
                      Change
                    </button>
                  )}
                </div>

                {activeStep !== 1 && addressConfirmed ? (
                  <div className="border-t border-[#F2E9E1] px-5 py-3.5 text-xs text-[#5C4D46]">
                    <span className="font-semibold text-[#2B080E]">{draftAddress.fullName}</span>
                    {' · '}
                    <span className="tabular-price">+91 {draftAddress.mobile}</span>
                    <p className="mt-1 leading-relaxed">
                      {draftAddress.houseNo}, {draftAddress.streetArea}, {draftAddress.city},{' '}
                      {draftAddress.state} —{' '}
                      <strong className="tabular-price text-[#3E0711]">
                        {draftAddress.pincode}
                      </strong>
                    </p>
                  </div>
                ) : activeStep === 1 ? (
                  <form onSubmit={handleSaveAddress} className="space-y-4 p-5 sm:p-6">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="chk-fullname"
                          className="block font-sans text-xs font-semibold text-[#3E0711]"
                        >
                          Full Name *
                        </label>
                        <input
                          id="chk-fullname"
                          type="text"
                          value={draftAddress.fullName}
                          onChange={(e) =>
                            setDraftAddress((p) => ({ ...p, fullName: e.target.value }))
                          }
                          placeholder="e.g. Ananya Deshmukh"
                          className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DFC498] bg-[#F9F1E9]/60 px-3.5 py-2.5 text-sm text-[#2B080E] focus:border-[#3E0711] focus:outline-none"
                        />
                        {addressErrors.fullName && (
                          <p className="mt-1 text-xs text-[#8F1922]">{addressErrors.fullName}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="chk-mobile"
                          className="flex items-center justify-between gap-2 font-sans text-xs font-semibold text-[#3E0711]"
                        >
                          <span>10-Digit Mobile Number *</span>
                        </label>
                        <input
                          id="chk-mobile"
                          type="tel"
                          inputMode="numeric"
                          value={draftAddress.mobile}
                          onChange={(e) =>
                            setDraftAddress((p) => ({
                              ...p,
                              mobile: e.target.value.replace(/\D/g, '').slice(0, 10),
                            }))
                          }
                          placeholder="98XXXXXXXX"
                          className="tabular-price mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DFC498] bg-[#F9F1E9]/60 px-3.5 py-2.5 text-sm text-[#2B080E] focus:border-[#3E0711] focus:outline-none"
                        />
                        {addressErrors.mobile && (
                          <p className="mt-1 text-xs text-[#8F1922]">{addressErrors.mobile}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="chk-pincode"
                          className="block font-sans text-xs font-semibold text-[#3E0711]"
                        >
                          6-Digit Pincode *
                        </label>
                        <div className="relative mt-1.5">
                          <input
                            id="chk-pincode"
                            type="text"
                            inputMode="numeric"
                            value={draftAddress.pincode}
                            onChange={(e) =>
                              setDraftAddress((p) => ({
                                ...p,
                                pincode: e.target.value.replace(/\D/g, '').slice(0, 6),
                              }))
                            }
                            placeholder="411001"
                            className="tabular-price min-h-[44px] w-full rounded-xl border border-[#DFC498] bg-[#F9F1E9]/60 px-3.5 py-2.5 pr-9 text-sm text-[#2B080E] focus:border-[#3E0711] focus:outline-none"
                          />
                          {isLookingUpPin && (
                            <Loader2 className="absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 animate-spin text-[#C9963B]" />
                          )}
                        </div>
                        {pinLookupError ? (
                          <p className="mt-1 text-xs text-[#8F1922]">{pinLookupError}</p>
                        ) : pinOfficeBadge ? (
                          <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[#166534]">
                            <Truck className="h-3 w-3 shrink-0" />
                            <span>{pinOfficeBadge}</span>
                          </p>
                        ) : pinEstimate.valid ? (
                          <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[#166534]">
                            <Truck className="h-3 w-3 shrink-0" />
                            <span>{pinEstimate.etaText}</span>
                          </p>
                        ) : null}
                        {addressErrors.pincode && (
                          <p className="mt-1 text-xs text-[#8F1922]">{addressErrors.pincode}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="chk-house"
                          className="block font-sans text-xs font-semibold text-[#3E0711]"
                        >
                          Flat / House No. &amp; Building *
                        </label>
                        <input
                          id="chk-house"
                          type="text"
                          value={draftAddress.houseNo}
                          onChange={(e) =>
                            setDraftAddress((p) => ({ ...p, houseNo: e.target.value }))
                          }
                          placeholder="Flat 402, Shreerang Heights"
                          className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DFC498] bg-[#F9F1E9]/60 px-3.5 py-2.5 text-sm text-[#2B080E] focus:border-[#3E0711] focus:outline-none"
                        />
                        {addressErrors.houseNo && (
                          <p className="mt-1 text-xs text-[#8F1922]">{addressErrors.houseNo}</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="chk-street"
                        className="block font-sans text-xs font-semibold text-[#3E0711]"
                      >
                        Street / Area / Landmark *
                      </label>
                      <input
                        id="chk-street"
                        type="text"
                        value={draftAddress.streetArea}
                        onChange={(e) =>
                          setDraftAddress((p) => ({ ...p, streetArea: e.target.value }))
                        }
                        placeholder="Prabhat Road, Near Deccan Gymkhana"
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DFC498] bg-[#F9F1E9]/60 px-3.5 py-2.5 text-sm text-[#2B080E] focus:border-[#3E0711] focus:outline-none"
                      />
                      {addressErrors.streetArea && (
                        <p className="mt-1 text-xs text-[#8F1922]">{addressErrors.streetArea}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="chk-city"
                          className="block font-sans text-xs font-semibold text-[#3E0711]"
                        >
                          City / District *
                        </label>
                        <input
                          id="chk-city"
                          type="text"
                          value={draftAddress.city}
                          onChange={(e) =>
                            setDraftAddress((p) => ({ ...p, city: e.target.value }))
                          }
                          placeholder="Panvel, Navi Mumbai"
                          className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DFC498] bg-[#F9F1E9]/60 px-3.5 py-2.5 text-sm text-[#2B080E] focus:border-[#3E0711] focus:outline-none"
                        />
                        {addressErrors.city && (
                          <p className="mt-1 text-xs text-[#8F1922]">{addressErrors.city}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="chk-state"
                          className="block font-sans text-xs font-semibold text-[#3E0711]"
                        >
                          State *
                        </label>
                        <select
                          id="chk-state"
                          value={draftAddress.state}
                          onChange={(e) =>
                            setDraftAddress((p) => ({ ...p, state: e.target.value }))
                          }
                          className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DFC498] bg-[#F9F1E9]/60 px-3.5 py-2.5 text-sm text-[#2B080E] focus:border-[#3E0711] focus:outline-none"
                        >
                          {INDIAN_STATES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="max-w-xs">
                      <label
                        htmlFor="chk-gender"
                        className="block font-sans text-xs font-semibold text-[#3E0711]"
                      >
                        Gender <span className="font-normal text-[#6E5A5D]">(Optional)</span>
                      </label>
                      <select
                        id="chk-gender"
                        value={draftAddress.gender || 'prefer_not_to_say'}
                        onChange={(e) =>
                          setDraftAddress((p) => ({
                            ...p,
                            gender: e.target.value as ProfileGender,
                          }))
                        }
                        className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#DFC498] bg-[#F9F1E9]/60 px-3.5 py-2 text-sm text-[#2B080E] focus:border-[#3E0711] focus:outline-none"
                      >
                        {PROFILE_GENDER_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center rounded-full bg-[#3E0711] px-8 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#F9F1E9] shadow-sm transition-colors hover:bg-[#520a18] cursor-pointer"
                      >
                        Save &amp; Deliver Here
                      </button>
                    </div>
                  </form>
                ) : null}
              </div>

              {/* STEP 2: ORDER SUMMARY */}
              <div className="overflow-hidden rounded-2xl border border-[#C9963B]/45 bg-[#FFFDF9] shadow-[0_8px_24px_rgba(43,8,14,0.05)]">
                <div
                  className={`flex items-center justify-between gap-3 px-5 py-4 ${activeStep === 2 ? 'bg-[#3E0711] text-[#F9F1E9]' : 'bg-[#FFFDF9] text-[#2B080E]'
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded font-sans text-xs font-bold ${activeStep === 2
                        ? 'bg-[#E4B765] text-[#2B080E]'
                        : 'bg-[#F5E9DC] text-[#3E0711]'
                        }`}
                    >
                      2
                    </span>
                    <h2 className="font-sans text-sm font-semibold uppercase tracking-[0.12em]">
                      Order Summary
                    </h2>
                    {summaryConfirmed && activeStep === 3 && (
                      <Check className="h-4 w-4 text-[#166534]" />
                    )}
                  </div>

                  {activeStep === 3 && (
                    <button
                      type="button"
                      onClick={() => setActiveStep(2)}
                      className="inline-flex min-h-[38px] items-center rounded-full border border-[#C9963B]/60 px-4 font-sans text-xs font-semibold text-[#3E0711] hover:bg-[#F9F1E9] cursor-pointer"
                    >
                      Change
                    </button>
                  )}
                </div>

                {activeStep === 3 && summaryConfirmed ? (
                  <div className="border-t border-[#F2E9E1] px-5 py-3.5 text-xs text-[#5C4D46]">
                    <span className="font-semibold text-[#2B080E]">
                      {totalCount} item{totalCount > 1 ? 's' : ''} selected
                    </span>
                    {' · '}
                    <span className="tabular-price font-semibold text-[#3E0711]">
                      {formatINR(subtotal)}
                    </span>
                    {' · '}
                    <span>Free Insured Delivery</span>
                  </div>
                ) : activeStep === 2 ? (
                  <div className="p-5 sm:p-6">
                    <ul className="divide-y divide-[#F2E9E1]">
                      {cartItems.map((item) => (
                        <li
                          key={item.id}
                          className="flex flex-col gap-3 py-4 first:pt-0 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="flex items-start gap-3.5">
                            <div className="aspect-[3/4] w-16 shrink-0 overflow-hidden rounded-xl border border-[#E4B765]/35 bg-[#F5E9DC] p-1">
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

                            <div className="min-w-0">
                              <h3 className="font-serif text-lg font-medium leading-snug text-[#2B080E]">
                                {item.name}
                              </h3>
                              <p className="mt-0.5 font-sans text-xs text-[#6E5A5D]">
                                {item.weaveType} · {item.shadeName}
                              </p>
                              <p className="tabular-price mt-1.5 font-sans text-sm font-semibold text-[#3E0711]">
                                {formatINR(item.priceINR * item.quantity)}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-3 sm:justify-end">
                            <div className="inline-flex items-center rounded-full border border-[#C9963B]/60 bg-[#F9F1E9]">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.id, -1)}
                                aria-label={`Decrease quantity of ${item.name}`}
                                className="inline-flex h-10 w-10 items-center justify-center text-[#3E0711] hover:bg-[#EFE4DA] rounded-l-full cursor-pointer"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="tabular-price w-8 text-center font-sans text-xs font-semibold text-[#2B080E]">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.id, 1)}
                                aria-label={`Increase quantity of ${item.name}`}
                                className="inline-flex h-10 w-10 items-center justify-center text-[#3E0711] hover:bg-[#EFE4DA] rounded-r-full cursor-pointer"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => removeItem(item.id)}
                              aria-label={`Remove ${item.name}`}
                              className="inline-flex min-h-[40px] items-center gap-1 rounded-full px-3 font-sans text-xs font-medium text-[#7A6356] hover:bg-[#F5EDE6] hover:text-[#8F1922] cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Remove</span>
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-4 flex flex-col gap-3 border-t border-[#F2E9E1] pt-4 sm:flex-row sm:items-center sm:justify-between">
                      <p className="font-sans text-xs text-[#5C4D46]">
                        Delivery: <strong className="text-[#166534]">FREE Insured Shipping</strong>
                      </p>
                      <button
                        type="button"
                        onClick={handleContinueToPayment}
                        className="hidden lg:inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#3E0711] px-8 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#F9F1E9] shadow-sm transition-colors hover:bg-[#520a18] cursor-pointer"
                      >
                        Continue to Payment
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>

              {/* STEP 3: PAYMENT OPTIONS */}
              <div className="overflow-hidden rounded-2xl border border-[#C9963B]/45 bg-[#FFFDF9] shadow-[0_8px_24px_rgba(43,8,14,0.05)]">
                <div
                  className={`flex items-center gap-3 px-5 py-4 ${activeStep === 3 ? 'bg-[#3E0711] text-[#F9F1E9]' : 'bg-[#FFFDF9] text-[#2B080E]'
                    }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded font-sans text-xs font-bold ${activeStep === 3
                      ? 'bg-[#E4B765] text-[#2B080E]'
                      : 'bg-[#F5E9DC] text-[#3E0711]'
                      }`}
                  >
                    3
                  </span>
                  <h2 className="font-sans text-sm font-semibold uppercase tracking-[0.12em]">
                    Payment Options
                  </h2>
                </div>

                {activeStep === 3 && (
                  <div className="space-y-3.5 p-5 sm:p-6">
                    {/* Option 1: Pay Online (UPI / Credit & Debit Card / Net Banking) */}
                    <div
                      className={`rounded-xl border p-4 transition-colors ${
                        paymentMethod === 'online'
                          ? 'border-[#3E0711] bg-[#F9F1E9]/70'
                          : 'border-[#E5D9D0] bg-white'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setPaymentMethod('online');
                          setPaymentError(null);
                        }}
                        className="flex w-full min-h-[44px] items-start justify-between gap-3 text-left cursor-pointer"
                      >
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-sans text-sm font-semibold text-[#2B080E]">
                              Pay Online (UPI / Credit &amp; Debit Card / Net Banking)
                            </span>
                            <span className="inline-flex items-center rounded-full border border-[#C9963B]/55 bg-[#E4B765]/22 px-2.5 py-0.5 font-sans text-[10px] font-semibold text-[#3E0711]">
                              Instant Confirmation · Prototype Gateway
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-[#5C4D46]">
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#DFC498]/70 bg-[#FFFDF9] px-2.5 py-0.5">
                              <Smartphone className="h-3 w-3 text-[#3E0711]" />
                              <span>UPI</span>
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#DFC498]/70 bg-[#FFFDF9] px-2.5 py-0.5">
                              <CreditCard className="h-3 w-3 text-[#3E0711]" />
                              <span>Cards</span>
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#DFC498]/70 bg-[#FFFDF9] px-2.5 py-0.5">
                              <Building2 className="h-3 w-3 text-[#3E0711]" />
                              <span>Net Banking</span>
                            </span>
                          </div>
                        </div>

                        <span
                          className={`mt-1 h-4 w-4 shrink-0 rounded-full border-2 ${
                            paymentMethod === 'online'
                              ? 'border-[#3E0711] bg-[#3E0711] shadow-[inset_0_0_0_3px_#FFFDF9]'
                              : 'border-[#C9963B]'
                          }`}
                        />
                      </button>

                      {paymentMethod === 'online' && (
                        <p className="mt-3 border-t border-[#E6D2AE]/60 pt-2.5 font-sans text-xs text-[#5C4D46]">
                          Opens Anusaya Secure Checkout so you can complete a quick demo payment via UPI QR, Card, or Net Banking.
                        </p>
                      )}
                    </div>

                    {/* Option 2: Cash on Delivery (COD) */}
                    <div
                      className={`rounded-xl border p-4 transition-colors ${
                        paymentMethod === 'cod'
                          ? 'border-[#3E0711] bg-[#F9F1E9]/70'
                          : 'border-[#E5D9D0] bg-white'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setPaymentMethod('cod');
                          setPaymentError(null);
                        }}
                        className="flex w-full min-h-[40px] items-center justify-between gap-3 text-left cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2.5 font-sans text-sm font-semibold text-[#2B080E]">
                          <PackageCheck className="h-4 w-4 shrink-0 text-[#3E0711]" />
                          <span>Cash on Delivery (COD)</span>
                        </span>
                        <span
                          className={`h-4 w-4 shrink-0 rounded-full border-2 ${
                            paymentMethod === 'cod'
                              ? 'border-[#3E0711] bg-[#3E0711] shadow-[inset_0_0_0_3px_#FFFDF9]'
                              : 'border-[#C9963B]'
                          }`}
                        />
                      </button>

                      {paymentMethod === 'cod' && (
                        <p className="mt-2.5 border-t border-[#E6D2AE]/60 pt-2.5 font-sans text-xs text-[#5C4D46]">
                          Pay safely in cash or via UPI at your doorstep when your insured handloom saree arrives.
                        </p>
                      )}
                    </div>

                    {paymentError && (
                      <div
                        role="alert"
                        className="flex items-start gap-2 rounded-xl border border-[#8F1922]/30 bg-[#FEF2F2] px-3.5 py-2.5 text-xs text-[#8F1922]"
                      >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{paymentError}</span>
                      </div>
                    )}

                    <div className="pt-2 hidden lg:flex items-center justify-between gap-4">
                      <span className="inline-flex items-center gap-1.5 font-sans text-xs text-[#6E5A5D]">
                        <Lock className="h-3.5 w-3.5 text-[#C9963B]" />
                        <span>Safe &amp; Encrypted Checkout</span>
                      </span>

                      <button
                        type="button"
                        disabled={placingOrder}
                        onClick={() => void handlePlaceOrder()}
                        className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#3E0711] px-8 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#F9F1E9] shadow-md transition-colors hover:bg-[#520a18] disabled:cursor-wait disabled:opacity-70 cursor-pointer"
                      >
                        {placingOrder ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin text-[#E4B765]" />
                            <span>Placing Order...</span>
                          </>
                        ) : (
                          <span>Place Order · {formatINR(subtotal)}</span>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT 4 COLS: Sticky Price Details & Silk Mark Authenticity Card */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
              <div className="rounded-2xl border border-[#C9963B]/45 bg-[#FFFDF9] p-5 sm:p-6 shadow-[0_8px_24px_rgba(43,8,14,0.05)]">
                <p className="border-b border-[#F2E9E1] pb-3 font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#7A6356]">
                  Price Details
                </p>

                <div className="mt-4 space-y-3 font-sans text-sm text-[#2B080E]">
                  <div className="flex items-center justify-between">
                    <span>
                      Price ({totalCount} item{totalCount > 1 ? 's' : ''})
                    </span>
                    <span className="tabular-price font-medium">{formatINR(subtotal)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Insured Pan-India Delivery</span>
                    <span className="font-semibold text-[#166534]">FREE</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Archival Mulmul Packaging</span>
                    <span className="font-semibold text-[#166534]">FREE</span>
                  </div>
                </div>

                <div className="mt-4 flex items-baseline justify-between border-t border-dashed border-[#C9963B]/55 pt-4">
                  <span className="font-serif text-xl font-semibold text-[#3E0711]">
                    Total Payable
                  </span>
                  <span className="tabular-price font-sans text-xl font-bold text-[#3E0711]">
                    {formatINR(subtotal)}
                  </span>
                </div>

                <p className="mt-2 font-sans text-[11px] font-medium text-[#166534]">
                  Complimentary insured shipping &amp; inclusive of all taxes
                </p>
              </div>

              <div className="rounded-2xl border border-[#E5D9D0] bg-[#FDF9F5] p-4 space-y-2.5 text-xs text-[#5C4D46]">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#C9963B] mt-0.5" />
                  <span>
                    <strong className="text-[#3E0711]">100% Silk Mark Certified:</strong> Genuine pit-loom silk &amp; tested zari guarantee.
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Sparkles className="h-4 w-4 shrink-0 text-[#C9963B] mt-0.5" />
                  <span>
                    <strong className="text-[#3E0711]">7-Day Easy Exchange:</strong> Simple doorstep pickup across India.
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin className="h-4 w-4 shrink-0 text-[#C9963B] mt-0.5" />
                  <span>
                    Verified Google Checkout — your delivery details and order receipt are preserved safely.
                  </span>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>

      {renderMobileStickyAction()}

      <OnlinePaymentModal
        isOpen={onlineModalOpen}
        totalAmountINR={subtotal}
        customerEmail={authUser?.email}
        customerPhone={draftAddress.mobile}
        onCancel={() => setOnlineModalOpen(false)}
        onConfirmDemoPay={handleDemoOnlineConfirm}
      />
    </section>
  );
};
