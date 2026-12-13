import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Award,
  Box,
  Check,
  MailCheck,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { formatINR } from '../../data/mockData';
import { isCutoutImageSrc, type ConfirmedOrderReceipt } from '../../context/CartContext';
import { SilkImage } from '../ui/SilkImage';

interface OrderConfirmedCelebrationProps {
  receipt: ConfirmedOrderReceipt;
  onContinueExploring: () => void;
  onTrackOrder?: (orderNumber: string) => void;
}

const CONFETTI_COLORS = ['#E4B765', '#C9963B', '#3E0711', '#FFF8EE'] as const;

const JOURNEY_STAGES = [
  {
    id: 0,
    title: 'Order Confirmed',
    statusLabel: 'Active now',
    detail: 'Your saree reservation is locked in our atelier ledger and assigned to our master weavers.',
    Icon: Check,
  },
  {
    id: 1,
    title: 'Silk Mark Quality Check',
    statusLabel: 'Next',
    detail: 'Pure mulberry silk & zari authenticity inspection with numbered Silk Mark certification.',
    Icon: Award,
  },
  {
    id: 2,
    title: 'Keepsake Box Packaging',
    statusLabel: 'Upcoming',
    detail: 'Archival breathable mulmul wrap & keepsake bridal box sealed for transit safety.',
    Icon: Box,
  },
  {
    id: 3,
    title: 'Insured Pan-India Dispatch',
    statusLabel: 'Upcoming',
    detail: 'Dispatched via priority insured courier with live tracking updates to your inbox.',
    Icon: Truck,
  },
] as const;

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

interface SilkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  color: string;
  rotation: number;
  vr: number;
  alpha: number;
  isCircle: boolean;
}

export const OrderConfirmedCelebration: React.FC<OrderConfirmedCelebrationProps> = ({
  receipt,
  onContinueExploring,
  onTrackOrder,
}) => {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selectedStage, setSelectedStage] = useState<number>(0);

  // 2.5-second antique-gold & deep-maroon silk confetti / golden shimmer burst
  useEffect(() => {
    if (shouldReduceMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const originX = window.innerWidth * 0.5;
    const originY = Math.min(window.innerHeight * 0.24, 210);
    const particles: SilkParticle[] = Array.from({ length: 78 }, (_, idx) => {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.95;
      const speed = 3.2 + Math.random() * 7.8;
      return {
        x: originX + (Math.random() - 0.5) * 44,
        y: originY + (Math.random() - 0.5) * 20,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - Math.random() * 1.8,
        w: 5 + Math.random() * 6,
        h: 3 + Math.random() * 4,
        color: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.22,
        alpha: 0.95,
        isCircle: idx % 4 === 0,
      };
    });

    const durationMs = 2500;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (const p of particles) {
        p.vy += 0.16;
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vr;

        const fade = progress > 0.65 ? Math.max(0, 1 - (progress - 0.65) / 0.35) : 1;
        ctx.save();
        ctx.globalAlpha = p.alpha * fade;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        if (p.isCircle) {
          ctx.beginPath();
          ctx.arc(0, 0, p.w * 0.42, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
      }

      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [shouldReduceMotion]);

  const itemCount = receipt.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <section
      aria-label="Order Confirmation Celebration"
      className="relative min-h-[calc(100vh-120px)] w-full overflow-x-clip bg-[#F9F1E9] px-4 py-10 sm:px-6 sm:py-14 lg:px-12"
    >
      {/* Subtle Golden Ambient Studio Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_50%_18%,rgba(228,183,101,0.22)_0%,transparent_70%)]"
      />

      {/* 2.5s Silk Confetti / Shimmer Canvas */}
      {!shouldReduceMotion && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-40"
        />
      )}

      <div className="relative z-10 mx-auto max-w-3xl">
        {/* Handcrafted Gold Lotus Seal + Animated SVG Stroke Checkmark */}
        <div className="flex flex-col items-center text-center">
          <div className="relative flex h-28 w-28 items-center justify-center">
            {/* Expanding Lotus-Inspired Gold Outer Ring */}
            <motion.div
              aria-hidden="true"
              initial={shouldReduceMotion ? { opacity: 0.7, scale: 1 } : { opacity: 0, scale: 0.55 }}
              animate={{ opacity: [0, 0.85, 0.55], scale: [0.55, 1.12, 1] }}
              transition={{ duration: 1.0, ease: LUXURY_EASE }}
              className="absolute inset-0 rounded-full border border-dashed border-[#C9963B]/75 shadow-[0_0_40px_rgba(228,183,101,0.45)]"
            />
            <motion.div
              aria-hidden="true"
              initial={shouldReduceMotion ? { opacity: 0.5, scale: 1 } : { opacity: 0, scale: 0.7 }}
              animate={{ opacity: 0.65, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.1, ease: LUXURY_EASE }}
              className="absolute inset-2 rounded-full border border-[#E4B765]/70"
            />

            {/* Deep Maroon & Gold Medallion */}
            <motion.div
              initial={shouldReduceMotion ? { scale: 1 } : { scale: 0.72, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.55, ease: LUXURY_EASE }}
              className="relative flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#E4B765] bg-[#3E0711] shadow-[0_14px_34px_rgba(62,7,17,0.34)]"
            >
              <svg
                viewBox="0 0 40 40"
                className="h-10 w-10"
                fill="none"
                aria-hidden="true"
              >
                <motion.path
                  d="M11 21.5L17.2 27.5L29.5 13.5"
                  stroke="#E4B765"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.65, delay: 0.25, ease: LUXURY_EASE }}
                />
              </svg>
            </motion.div>
          </div>

          {/* Staggered Editorial Celebration Headline */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.22, ease: LUXURY_EASE }}
            className="mt-4"
          >
            <p className="inline-flex items-center gap-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9A702C]">
              <Sparkles className="h-3.5 w-3.5 text-[#C9963B]" />
              <span>अनुसया टेक्सटाईल · ORDER SEALED</span>
            </p>
            <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-medium tracking-[-0.01em] text-[#3E0711]">
              Your Heirloom Order is Confirmed!
            </h1>
            <p className="mx-auto mt-3 max-w-xl font-sans text-sm sm:text-base leading-relaxed text-[#5C4D46]">
              Thank you,{' '}
              <strong className="font-semibold text-[#2B080E]">
                {receipt.address.fullName}
              </strong>
              . Our master weavers in Maharashtra are preparing your drape with care.
            </p>
          </motion.div>

          {/* Animated Email Dispatched Pill */}
          {receipt.customerEmail && (
            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.4, ease: LUXURY_EASE }}
              className="mt-4 inline-flex max-w-full flex-col items-center gap-1"
            >
              <div className="inline-flex max-w-full flex-wrap items-center justify-center gap-2 rounded-full border border-[#C9963B]/60 bg-[#FFFDF9] px-4 py-2 text-xs text-[#3E0711] shadow-xs">
                <motion.span
                  animate={shouldReduceMotion ? undefined : { y: [0, -2, 0] }}
                  transition={{ duration: 1.6, repeat: 2, delay: 0.6 }}
                  className="inline-flex text-[#C9963B]"
                >
                  <MailCheck className="h-4 w-4" />
                </motion.span>
                <span className="truncate">
                  {receipt.emailMode === 'failed'
                    ? `Receipt saved for ${receipt.customerEmail} (email delivery queued)`
                    : (
                      <>
                        Confirmation receipt sent to{' '}
                        <strong className="font-semibold">{receipt.customerEmail}</strong>
                      </>
                    )}
                </span>
              </div>
            </motion.div>
          )}
        </div>

        {/* 4-Stage Interactive Live Order Journey Bar */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.48, ease: LUXURY_EASE }}
          className="mt-8 rounded-2xl border border-[#C9963B]/45 bg-[#FFFDF9] p-5 sm:p-6 shadow-[0_12px_32px_rgba(43,8,14,0.06)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#EFE4DA]">
            <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9A702C]">
              Live Order Journey
            </span>
            <span className="font-sans text-xs font-medium text-[#3E0711]">
              Estimated Delivery: <strong>{receipt.estimatedDelivery}</strong>
            </span>
          </div>

          {/* Progress Rail */}
          <div className="relative mt-5">
            <div className="hidden sm:block absolute top-5 left-[10%] right-[10%] h-1 rounded-full bg-[#EFE4DA]">
              <motion.div
                initial={{ width: shouldReduceMotion ? '14%' : '0%' }}
                animate={{ width: '14%' }}
                transition={{ duration: 0.9, delay: 0.6, ease: LUXURY_EASE }}
                className="h-full rounded-full bg-gradient-to-r from-[#3E0711] via-[#C9963B] to-[#E4B765]"
              />
            </div>

            <div className="relative grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-2">
              {JOURNEY_STAGES.map((stage) => {
                const Icon = stage.Icon;
                const isActive = stage.id === 0;
                const isSelected = selectedStage === stage.id;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => setSelectedStage(stage.id)}
                    className={`flex flex-col items-center rounded-xl p-2 text-center transition-colors cursor-pointer ${
                      isSelected ? 'bg-[#F9F1E9]' : 'hover:bg-[#F9F1E9]/60'
                    }`}
                  >
                    <span
                      className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 transition-transform ${
                        isActive
                          ? 'border-[#E4B765] bg-[#3E0711] text-[#E4B765] shadow-[0_0_16px_rgba(228,183,101,0.55)]'
                          : 'border-[#DFC498] bg-[#FFFDF9] text-[#7A6356]'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span
                      className={`mt-2 font-sans text-xs font-semibold leading-snug ${
                        isActive ? 'text-[#3E0711]' : 'text-[#5C4D46]'
                      }`}
                    >
                      {stage.title}
                    </span>
                    <span
                      className={`mt-0.5 font-sans text-[10px] uppercase tracking-[0.12em] ${
                        isActive ? 'font-bold text-[#9A702C]' : 'text-[#8C7A70]'
                      }`}
                    >
                      {stage.statusLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="mt-4 rounded-xl border border-[#EFE4DA] bg-[#FDF9F5] px-4 py-2.5 text-center font-sans text-xs text-[#5C4D46]">
            <strong className="text-[#3E0711]">
              {JOURNEY_STAGES[selectedStage].title}:
            </strong>{' '}
            {JOURNEY_STAGES[selectedStage].detail}
          </p>
        </motion.div>

        {/* Clean Royal Heirloom Order Summary Card */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.6, ease: LUXURY_EASE }}
          className="mt-6 rounded-2xl border-2 border-[#C9963B]/55 bg-[#FFFDF9] p-6 sm:p-8 shadow-[0_24px_56px_-18px_rgba(43,8,14,0.12)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6D2AE]/70 pb-4">
            <div>
              <span className="block font-sans text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#9A702C]">
                Order Number
              </span>
              <span className="tabular-price font-serif text-2xl font-semibold text-[#3E0711]">
                {receipt.orderId}
              </span>
            </div>

            {receipt.transactionRef && (
              <div className="rounded-full border border-[#C9963B]/50 bg-[#F9F1E9] px-3.5 py-1.5 text-xs">
                <span className="text-[#6E5A5D]">Transaction ID: </span>
                <strong className="tabular-price font-semibold text-[#3E0711]">
                  {receipt.transactionRef}
                </strong>
              </div>
            )}
          </div>

          {/* Delivery & Payment Details */}
          <div className="mt-5 grid grid-cols-1 gap-4 border-b border-[#E6D2AE]/70 pb-5 sm:grid-cols-2">
            <div className="rounded-xl border border-[#EFE4DA] bg-[#FDF9F5] p-4">
              <p className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#9A702C]">
                Delivery Address
              </p>
              <p className="mt-1.5 font-sans text-sm font-semibold text-[#2B080E]">
                {receipt.address.fullName}
              </p>
              <p className="mt-1 font-sans text-xs leading-relaxed text-[#5C4D46]">
                {receipt.address.houseNo}, {receipt.address.streetArea},{' '}
                {receipt.address.city}, {receipt.address.state} —{' '}
                <span className="tabular-price font-semibold">
                  {receipt.address.pincode}
                </span>
              </p>
              <p className="tabular-price mt-1 font-sans text-xs font-medium text-[#3E0711]">
                Mobile: +91 {receipt.address.mobile}
              </p>
            </div>

            <div className="rounded-xl border border-[#EFE4DA] bg-[#FDF9F5] p-4">
              <p className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#9A702C]">
                Payment &amp; Total
              </p>
              <p className="mt-1.5 font-sans text-sm font-semibold text-[#2B080E]">
                {receipt.paymentSummary}
              </p>
              <p className="mt-1 font-sans text-xs text-[#5C4D46]">
                {receipt.paymentStatus === 'paid_demo'
                  ? 'Total Paid (Demo Gateway):'
                  : 'Total Payable on Delivery:'}{' '}
                <strong className="tabular-price text-sm text-[#3E0711]">
                  {formatINR(receipt.totalAmountINR)}
                </strong>
              </p>
              <p className="mt-2 inline-flex items-center gap-1.5 font-sans text-[11px] font-medium text-[#8B5E2A]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#C9963B]" />
                <span>Silk Mark Certified · Complimentary Insured Dispatch</span>
              </p>
            </div>
          </div>

          {/* Itemized Sarees Ordered */}
          <div className="mt-5">
            <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7A6356]">
              Ordered Sarees ({itemCount})
            </p>
            <ul className="mt-3 divide-y divide-[#EFE4DA]">
              {receipt.items.map((item) => (
                <li key={item.id} className="flex items-center gap-3.5 py-3.5">
                  <div className="aspect-[3/4] w-14 shrink-0 overflow-hidden rounded-lg border border-[#E4B765]/35 bg-[#F5E9DC] p-1">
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

                  <div className="min-w-0 flex-1">
                    <p className="font-serif text-base font-medium text-[#2B080E] line-clamp-1">
                      {item.name}
                    </p>
                    <p className="font-sans text-xs text-[#6E5A5D]">
                      {item.weaveType} · Qty: {item.quantity}
                    </p>
                  </div>

                  <span className="tabular-price font-sans text-sm font-semibold text-[#3E0711]">
                    {formatINR(item.priceINR * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            {onTrackOrder && (
              <button
                type="button"
                onClick={() => onTrackOrder(receipt.orderId)}
                className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-[#C9963B] bg-[#FFFDF9] px-7 py-3 font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#3E0711] transition-colors hover:bg-[#F5E9DC] cursor-pointer"
              >
                <Truck className="h-4 w-4 text-[#C9963B]" />
                <span>Track &amp; Manage Order</span>
              </button>
            )}
            <button
              type="button"
              onClick={onContinueExploring}
              className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-[#C9963B]/70 bg-[#3E0711] px-9 py-3 font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#F9F1E9] shadow-md transition-colors hover:bg-[#570d1b] cursor-pointer"
            >
              <span>Continue Exploring Collections</span>
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
