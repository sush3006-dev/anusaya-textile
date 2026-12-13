import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Heart,
  MapPin,
  MessageCircle,
  Play,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  ZoomIn,
} from 'lucide-react';
import { catalogSarees, formatINR } from '../../data/mockData';
import { trackSareeEvent } from '../../lib/analytics/trackSareeEvent';
import type { CartItem, CatalogSaree } from '../../types/store';
import { SilkImage } from '../ui/SilkImage';

interface ProductDetailPageProps {
  saree: CatalogSaree;
  wishlistIds: string[];
  onBackHome: () => void;
  onSelectRelated: (catalogId: string) => void;
  onAddToCart: (item: CartItem, openCheckout?: boolean) => void;
  onToggleWishlist: (catalogId: string) => void;
}

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

function resolveIndianPinDelivery(pin: string): {
  cityLabel: string;
  etaText: string;
  dispatchNote: string;
} {
  const prefix3 = pin.slice(0, 3);
  const prefix2 = pin.slice(0, 2);
  let cityLabel = 'India Express Zone';
  let days = 4;

  if (prefix3 === '410') {
    cityLabel = 'Panvel, Navi Mumbai / Raigad, Maharashtra';
    days = 1;
  } else if (prefix3 === '411' || prefix3 === '412') {
    cityLabel = 'Pune, Maharashtra';
    days = 2;
  } else if (prefix2 === '40') {
    cityLabel = 'Mumbai Metropolitan, Maharashtra';
    days = 2;
  } else if (prefix3 === '560') {
    cityLabel = 'Bengaluru, Karnataka';
    days = 3;
  } else if (prefix2 === '11') {
    cityLabel = 'New Delhi NCR';
    days = 3;
  } else if (prefix3 === '500') {
    cityLabel = 'Hyderabad, Telangana';
    days = 3;
  } else if (prefix3 === '600') {
    cityLabel = 'Chennai, Tamil Nadu';
    days = 3;
  } else if (prefix3 === '380') {
    cityLabel = 'Ahmedabad, Gujarat';
    days = 3;
  } else if (prefix3 === '700') {
    cityLabel = 'Kolkata, West Bengal';
    days = 4;
  } else {
    days = 5;
  }

  const eta = new Date();
  eta.setDate(eta.getDate() + days);
  const formattedDate = eta.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  return {
    cityLabel,
    etaText: `Estimated delivery by ${formattedDate}`,
    dispatchNote: 'Complimentary insured Air Express shipping · Silk Mark keepsake packaging',
  };
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  saree,
  wishlistIds,
  onBackHome,
  onSelectRelated,
  onAddToCart,
  onToggleWishlist,
}) => {
  const [activeSlotIdx, setActiveSlotIdx] = useState(0);
  const [selectedSwatchIdx, setSelectedSwatchIdx] = useState(0);
  const [openAccordion, setOpenAccordion] = useState<string>('specs');

  // Cursor-tracking hover zoom state
  const [zoomActive, setZoomActive] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });

  // Pin-code delivery checker state
  const [pinCode, setPinCode] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [pinResult, setPinResult] = useState<ReturnType<typeof resolveIndianPinDelivery> | null>(
    null
  );
  const [justAdded, setJustAdded] = useState(false);

  // Reset local view state when navigating between sarees & track saree view
  useEffect(() => {
    setActiveSlotIdx(0);
    setSelectedSwatchIdx(0);
    setOpenAccordion('specs');
    setZoomActive(false);
    setJustAdded(false);

    void trackSareeEvent({
      sareeId: saree.id,
      sareeTitle: saree.name,
      sareePrice: saree.priceINR,
      eventType: 'view_saree',
    });
  }, [saree.id, saree.name, saree.priceINR]);

  const activeSlot = saree.gallery[activeSlotIdx] || saree.gallery[0];
  const selectedSwatch = saree.swatches[selectedSwatchIdx] || saree.swatches[0];
  const isWishlisted = wishlistIds.includes(saree.id);

  const relatedSarees = catalogSarees
    .filter((item) => item.id !== saree.id)
    .slice(0, 4);

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (activeSlot.isReel) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({
      x: Math.max(0, Math.min(100, x)),
      y: Math.max(0, Math.min(100, y)),
    });
  };

  const handleCheckPin = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = pinCode.trim();
    if (!/^[1-8][0-9]{5}$/.test(clean)) {
      setPinResult(null);
      setPinError('Please enter a valid 6-digit Indian PIN code (e.g., 411001 or 400001).');
      return;
    }
    setPinError(null);
    setPinResult(resolveIndianPinDelivery(clean));
  };

  const buildCartPayload = (): CartItem => ({
    id: `${saree.id}-${selectedSwatch.name}`,
    catalogId: saree.id,
    name: saree.name,
    sku: saree.sku,
    weaveType: saree.weaveType,
    shadeName: selectedSwatch.name,
    priceINR: saree.priceINR,
    quantity: 1,
    image: saree.image,
    imageFilterClass: saree.imageFilterClass,
    fallbackGradient: saree.fallbackGradient,
  });

  const handleAdd = () => {
    onAddToCart(buildCartPayload(), false);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1800);
  };

  const handleBuyNow = () => {
    onAddToCart(buildCartPayload(), true);
  };

  const whatsappUrl = `https://wa.me/919820411809?text=${encodeURIComponent(
    `Namaste Anusaya Textile, I am interested in "${saree.name}" (SKU: ${saree.sku}, Shade: ${selectedSwatch.name}). Could you share a daylight drape preview and blouse pairing notes?`
  )}`;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: LUXURY_EASE }}
      className="bg-cream-royal w-full pt-16 lg:pt-[72px] pb-24"
    >
      {/* Crisp Editorial Breadcrumb Bar */}
      <div className="border-b border-[#DFC597] bg-[#FFFDF9]/85">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-3.5 sm:px-8 lg:px-12">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#6E5A5D]">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 font-medium text-[#3E0711] hover:opacity-75"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Home</span>
            </button>
            <span aria-hidden="true">/</span>
            <span>{saree.weaveType}</span>
            <span aria-hidden="true" className="hidden sm:inline">/</span>
            <span className="hidden sm:inline text-[#211315] truncate max-w-xs">
              {saree.name}
            </span>
          </nav>

          <span className="tabular-price text-xs text-[#6E5A5D]">
            SKU: {saree.sku}
          </span>
        </div>
      </div>

      {/* Main 3-Column PDP Stage */}
      <div className="mx-auto max-w-[1440px] px-4 pt-8 sm:px-8 lg:px-12 lg:pt-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* LEFT COLUMN (1-2 cols on desktop): 5 Selectable Vertical Thumbnails */}
          <div className="order-2 lg:order-1 lg:col-span-2">
            <div className="no-scrollbar flex flex-row lg:flex-col gap-3 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0">
              {saree.gallery.map((slot, idx) => {
                const isActive = idx === activeSlotIdx;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => setActiveSlotIdx(idx)}
                    className={`group relative flex lg:flex-row flex-col items-center gap-2.5 shrink-0 w-24 lg:w-full rounded-xl border p-1.5 text-left transition-all ${
                      isActive
                        ? 'border-[#420810] bg-[#FFFDF9] shadow-sm'
                        : 'border-[#DFC597] bg-[#FFFDF9]/65 hover:border-[#420810]/60'
                    }`}
                  >
                    <div className="relative aspect-[3/4] w-full lg:w-14 shrink-0 overflow-hidden rounded-lg bg-[#240307]">
                      <SilkImage
                        src={slot.image}
                        alt={slot.label}
                        fallbackGradient={saree.fallbackGradient}
                        imgClassName={slot.imageClass}
                        objectPosition={slot.objectPosition || 'center 15%'}
                        className="h-full w-full"
                      />
                      {slot.isReel && (
                        <span className="absolute inset-0 flex items-center justify-center bg-[#240309]/45">
                          <Play className="h-3.5 w-3.5 fill-[#E4B765] text-[#E4B765]" />
                        </span>
                      )}
                    </div>
                    <span
                      className={`text-[11px] leading-tight ${
                        isActive ? 'font-semibold text-[#3E0711]' : 'text-[#6E5A5D]'
                      }`}
                    >
                      {slot.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* CENTER COLUMN (5 cols on desktop): Large 3:4 Portrait Stage with Cursor-Tracking Hover Zoom */}
          <div className="order-1 lg:order-2 lg:col-span-5">
            <div
              onMouseEnter={() => !activeSlot.isReel && setZoomActive(true)}
              onMouseLeave={() => setZoomActive(false)}
              onMouseMove={handleStageMouseMove}
              className={`relative aspect-[3/4] w-full overflow-hidden rounded-2xl border-2 border-[#D8A955] bg-[#240307] shadow-[0_20px_44px_-22px_rgba(66,8,16,0.3)] ${
                activeSlot.isReel ? 'cursor-default' : 'lg:cursor-zoom-in'
              }`}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSlot.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="h-full w-full"
                >
                  {activeSlot.isReel ? (
                    <motion.div
                      animate={{
                        scale: [1.02, 1.12, 1.03],
                        y: ['0%', '-2.5%', '0%'],
                      }}
                      transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
                      className="h-full w-full"
                    >
                      <SilkImage
                        src={activeSlot.image}
                        alt={`${saree.name} — ${activeSlot.label}`}
                        fallbackGradient={saree.fallbackGradient}
                        imgClassName={activeSlot.imageClass}
                        objectPosition={activeSlot.objectPosition || 'center 15%'}
                        loading="eager"
                        className="h-full w-full"
                      />
                    </motion.div>
                  ) : (
                    <div
                      className="h-full w-full transition-transform duration-150 ease-out"
                      style={
                        zoomActive
                          ? {
                              transform: 'scale(2.05)',
                              transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                            }
                          : undefined
                      }
                    >
                      <SilkImage
                        src={activeSlot.image}
                        alt={`${saree.name} — ${activeSlot.label}`}
                        fallbackGradient={saree.fallbackGradient}
                        imgClassName={activeSlot.imageClass}
                        objectPosition={activeSlot.objectPosition || 'center 15%'}
                        loading="eager"
                        className="h-full w-full"
                      />
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Wishlist Toggle Top Right */}
              <button
                type="button"
                onClick={() => onToggleWishlist(saree.id)}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                className="absolute top-4 right-4 z-10 inline-flex h-10 w-10 items-center justify-center border border-[#E4B765]/70 bg-[#F9F1E9]/92 text-[#3E0711] transition-colors hover:bg-[#3E0711] hover:text-[#F9F1E9]"
              >
                <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>

              {/* Bottom Caption & Desktop Hover Zoom Cue */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#210308]/85 via-[#210308]/35 to-transparent p-4 text-[#F9F1E9]">
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <span className="text-[11px] tracking-[0.14em] text-[#E4B765]">
                      {activeSlot.label}
                    </span>
                    <p className="mt-0.5 text-xs text-[#F9F1E9]/90">{activeSlot.caption}</p>
                  </div>
                  {!activeSlot.isReel && (
                    <span className="hidden lg:inline-flex items-center gap-1 text-[11px] text-[#E4B765] whitespace-nowrap shrink-0">
                      <ZoomIn className="h-3.5 w-3.5" />
                      <span>{zoomActive ? 'Inspecting Zari' : 'Hover to zoom'}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN (5 cols on desktop): Sticky Conversion-Focused Buy Box */}
          <div className="order-3 lg:col-span-5 lg:sticky lg:top-[132px] rounded-2xl border border-[#DFC597] bg-[#FFFDF9] p-6 sm:p-7 shadow-[0_14px_34px_-20px_rgba(66,8,16,0.18)]">
            {/* Weave Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D8A955] bg-[#FBF4EC] px-3.5 py-1 text-xs font-semibold text-[#420810]">
              <span>Handloom {saree.weaveType}</span>
              <span aria-hidden="true">·</span>
              <span>{saree.stockNote}</span>
            </div>

            <h1 className="mt-4 font-serif text-3xl sm:text-4xl font-semibold leading-[1.1] text-[#420810]">
              {saree.name}
            </h1>
            <p className="mt-1.5 text-sm text-[#6E4E52]">{saree.subtitle}</p>

            {/* Tabular INR Price */}
            <div className="mt-5 flex items-baseline gap-3 border-y border-[#E6D2AE] py-4">
              <span className="tabular-price text-2xl sm:text-[28px] font-semibold text-[#420810]">
                {formatINR(saree.priceINR)}
              </span>
              <span className="text-xs text-[#6E4E52]">
                Inclusive of all taxes · Free insured shipping
              </span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#2B1014]/90">
              {saree.description}
            </p>

            {/* Color / Shade Swatch Selector */}
            <div className="mt-6">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#420810]">
                  Shade: <span className="font-normal text-[#6E4E52]">{selectedSwatch.name}</span>
                </span>
                <span className="text-[#8B5E2A]">{saree.origin}</span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                {saree.swatches.map((swatch, idx) => {
                  const isSelected = idx === selectedSwatchIdx;
                  return (
                    <button
                      key={swatch.name}
                      type="button"
                      onClick={() => setSelectedSwatchIdx(idx)}
                      aria-label={`Select shade ${swatch.name}`}
                      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs transition-colors ${
                        isSelected
                          ? 'border-[#420810] bg-[#FBF4EC] font-semibold text-[#420810]'
                          : 'border-[#DFC597] bg-[#FFFDF9] text-[#6E4E52] hover:border-[#420810]/60'
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-full border border-[#D8A955]"
                        style={{ backgroundColor: swatch.hex }}
                      />
                      <span className="whitespace-nowrap">{swatch.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive Pin-Code Delivery Checker */}
            <div className="mt-6 rounded-xl border border-[#DFC597] bg-[#FBF4EC] p-4">
              <label
                htmlFor="pincode-input"
                className="flex items-center gap-2 text-xs font-semibold text-[#420810]"
              >
                <MapPin className="h-3.5 w-3.5 text-[#C6923B]" />
                <span>Check Pan-India Insured Delivery</span>
              </label>

              <form onSubmit={handleCheckPin} className="mt-2.5 flex gap-2">
                <input
                  id="pincode-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={pinCode}
                  onChange={(e) => {
                    setPinCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                    if (pinError) setPinError(null);
                  }}
                  placeholder="Enter 6-digit PIN (e.g. 411001)"
                  className="tabular-price flex-1 rounded-lg border border-[#D8A955]/80 bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#2B1014] placeholder:text-[#6E4E52]/70 focus:border-[#420810] focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#420810] px-4 py-2 text-xs font-semibold tracking-[0.04em] text-[#F5DC9B] transition-colors hover:bg-[#5E0E1A] whitespace-nowrap shrink-0"
                >
                  Check
                </button>
              </form>

              {pinError && (
                <p className="mt-2 text-xs text-[#8F1922]">{pinError}</p>
              )}

              {pinResult && (
                <div className="mt-3 border-t border-[#E6D2AE] pt-3 text-xs">
                  <p className="font-semibold text-[#420810]">
                    {pinResult.etaText} · {pinResult.cityLabel}
                  </p>
                  <p className="mt-0.5 text-[#6E4E52]">{pinResult.dispatchNote}</p>
                </div>
              )}
            </div>

            {/* Primary & Secondary Action Stack */}
            <div className="mt-6 space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={handleAdd}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border-2 border-[#3E0711] bg-transparent px-5 py-3 text-sm font-semibold tracking-[0.04em] text-[#3E0711] transition-colors hover:bg-[#F5E9DC] cursor-pointer"
                >
                  {justAdded ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>Added to Bag</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4" />
                      <span>Add to Bag</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#3E0711] px-5 py-3 text-sm font-semibold tracking-[0.04em] text-[#F9F1E9] shadow-md transition-colors hover:bg-[#570d1b] cursor-pointer"
                >
                  <span>Buy Now · {formatINR(saree.priceINR)}</span>
                </button>
              </div>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-full border border-[#420810]/65 bg-transparent px-6 py-3 text-sm font-medium text-[#420810] transition-colors hover:bg-[#FBF4EC]"
              >
                <MessageCircle className="h-4 w-4 text-[#8B5E2A]" />
                <span>Ask on WhatsApp (Video Drape / Stylist)</span>
              </a>
            </div>

            {/* Quiet Provenance Strip */}
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#6E5A5D]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#3E0711]" />
                Silk Mark Certified
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#3E0711]" />
                {saree.specs.weaveTime}
              </span>
            </div>

            {/* Clean Collapsible Accordions */}
            <div className="mt-8 divide-y divide-[#E4B765]/45 border-y border-[#E4B765]/45">
              {/* 1. Saree & Blouse Specifications */}
              <div>
                <button
                  type="button"
                  onClick={() =>
                    setOpenAccordion((curr) => (curr === 'specs' ? '' : 'specs'))
                  }
                  className="flex w-full items-center justify-between py-4 text-left"
                >
                  <span className="font-serif text-xl font-medium text-[#3E0711]">
                    Saree & Blouse Specifications
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#3E0711] transition-transform duration-300 ${
                      openAccordion === 'specs' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {openAccordion === 'specs' && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <dl className="space-y-2.5 pb-5 text-xs sm:text-[13px]">
                        <div className="grid grid-cols-3 gap-2">
                          <dt className="font-medium text-[#3E0711]">Length</dt>
                          <dd className="col-span-2 text-[#6E5A5D]">{saree.specs.length}</dd>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          <dt className="font-medium text-[#3E0711]">Blouse Piece</dt>
                          <dd className="col-span-2 text-[#6E5A5D]">{saree.specs.blouse}</dd>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          <dt className="font-medium text-[#3E0711]">Fabric</dt>
                          <dd className="col-span-2 text-[#6E5A5D]">{saree.fabric}</dd>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          <dt className="font-medium text-[#3E0711]">Origin</dt>
                          <dd className="col-span-2 text-[#6E5A5D]">{saree.specs.origin}</dd>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          <dt className="font-medium text-[#3E0711]">Drape Weight</dt>
                          <dd className="col-span-2 text-[#6E5A5D]">{saree.specs.weight}</dd>
                        </div>
                        <p className="mt-3 border-t border-[#E4B765]/30 pt-3 text-xs italic text-[#6E5A5D]">
                          Note on Handloom Provenance: {saree.specs.disclaimer}
                        </p>
                      </dl>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* 2. Fabric Care */}
              <div>
                <button
                  type="button"
                  onClick={() =>
                    setOpenAccordion((curr) => (curr === 'care' ? '' : 'care'))
                  }
                  className="flex w-full items-center justify-between py-4 text-left"
                >
                  <span className="font-serif text-xl font-medium text-[#3E0711]">
                    Fabric Care
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#3E0711] transition-transform duration-300 ${
                      openAccordion === 'care' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {openAccordion === 'care' && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <ul className="space-y-2 pb-5 text-xs sm:text-[13px] text-[#6E5A5D] list-disc pl-4">
                        {saree.fabricCare.map((line, i) => (
                          <li key={i}>{line}</li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* 3. Shipping & Returns */}
              <div>
                <button
                  type="button"
                  onClick={() =>
                    setOpenAccordion((curr) => (curr === 'shipping' ? '' : 'shipping'))
                  }
                  className="flex w-full items-center justify-between py-4 text-left"
                >
                  <span className="font-serif text-xl font-medium text-[#3E0711]">
                    Shipping & Returns
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#3E0711] transition-transform duration-300 ${
                      openAccordion === 'shipping' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {openAccordion === 'shipping' && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <ul className="space-y-2 pb-5 text-xs sm:text-[13px] text-[#6E5A5D] list-disc pl-4">
                        {saree.shippingNotes.map((line, i) => (
                          <li key={i}>{line}</li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        {/* Companion Weaves Row */}
        <div className="mt-20 border-t border-[#E4B765]/40 pt-14">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs tracking-[0.18em] text-[#6E5A5D]">Continue Exploring</p>
              <h2 className="mt-1 font-serif text-3xl sm:text-4xl font-medium text-[#3E0711]">
                Companion Handloom Weaves
              </h2>
            </div>
            <button
              type="button"
              onClick={onBackHome}
              className="text-xs font-medium text-[#3E0711] underline decoration-[#E4B765] underline-offset-4 hover:opacity-75"
            >
              Back to All Sarees
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedSarees.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectRelated(item.id)}
                className="group flex flex-col text-left"
              >
                <div className="aspect-[3/4] w-full overflow-hidden border border-[#E4B765]/35 bg-[#F1E5D8]">
                  <SilkImage
                    src={item.image}
                    alt={item.name}
                    fallbackGradient={item.fallbackGradient}
                    imgClassName={`${item.imageFilterClass || ''} group-hover:scale-[1.04]`}
                    objectPosition="center 15%"
                    className="h-full w-full"
                  />
                </div>
                <span className="mt-3 text-xs text-[#6E5A5D]">
                  {item.weaveType} · {item.stockNote}
                </span>
                <span className="mt-1 font-serif text-xl font-medium text-[#3E0711] group-hover:text-[#6E5A5D] transition-colors">
                  {item.name}
                </span>
                <span className="tabular-price mt-1 text-sm font-semibold text-[#211315]">
                  {formatINR(item.priceINR)}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
