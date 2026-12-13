import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  AlertCircle,
  BadgeCheck,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Gift,
  Home,
  Loader2,
  Mail,
  MapPin,
  Package,
  Search,
  Sparkles,
  Truck,
  XCircle,
} from 'lucide-react';
import { formatINR } from '../../data/mockData';
import {
  getEstimatedDeliveryText,
  getStatusDisplayLabel,
  isOrderCancellable,
  isOrderPastCancellationWindow,
  normalizeOrderStatus,
  resolveOrderItemVisual,
  trackOrderPublic,
  type CustomerOrderRecord,
  type OrderStatus,
  type TrackingEvent,
} from '../../lib/orders/ordersService';

interface OrderTrackingTimelineProps {
  selectedOrder: CustomerOrderRecord | null;
  initialLookupOrderNumber?: string;
  showPublicLookup?: boolean;
  onOrderFound?: (order: CustomerOrderRecord) => void;
  onRequestCancel?: (order: CustomerOrderRecord) => void;
}

const TRACK_MILESTONES: Array<{
  key: Exclude<OrderStatus, 'cancelled'>;
  title: string;
  subtitle: string;
  activeCallout: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    key: 'confirmed',
    title: 'Order Confirmed',
    subtitle: 'Drape reserved in atelier ledger',
    activeCallout:
      'Your selected drape is sealed in our atelier ledger and queued for master-loom inspection.',
    Icon: BadgeCheck,
  },
  {
    key: 'quality_check',
    title: 'Silk Mark Check',
    subtitle: 'Handloom & pure zari inspection',
    activeCallout:
      'Our textile curators are verifying pure silk weave density, zari finish, and Silk Mark seal.',
    Icon: Sparkles,
  },
  {
    key: 'packed',
    title: 'Keepsake Packed',
    subtitle: 'Folded in muslin & heirloom box',
    activeCallout:
      'Folded carefully inside breathable archival mulmul and sealed in your keepsake bridal box.',
    Icon: Gift,
  },
  {
    key: 'shipped',
    title: 'In Transit',
    subtitle: 'Dispatched via insured courier',
    activeCallout:
      'Your insured parcel has left our Panvel flagship store and is traveling safely toward your doorstep.',
    Icon: Truck,
  },
  {
    key: 'delivered',
    title: 'Delivered',
    subtitle: 'Handed over with care',
    activeCallout:
      'Delivered safely. May your Anusaya drape grace every milestone ahead.',
    Icon: Home,
  },
];

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

function formatDateTimeLabel(iso: string | undefined): string {
  if (!iso) return '';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '';
  return dt.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export const OrderStatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const norm = normalizeOrderStatus(status);
  const label = getStatusDisplayLabel(norm);

  const toneClass =
    norm === 'cancelled'
      ? 'border-[#8F1922]/30 bg-[#FEF2F2] text-[#8F1922]'
      : norm === 'delivered'
        ? 'border-[#166534]/30 bg-[#F0FDF4] text-[#166534]'
        : norm === 'shipped' || norm === 'packed'
          ? 'border-[#C9963B]/60 bg-[#E4B765]/22 text-[#3E0711]'
          : 'border-[#3E0711]/25 bg-[#F5E9DC] text-[#3E0711]';

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 font-sans text-[11px] font-semibold uppercase tracking-[0.12em] ${toneClass}`}
    >
      {label}
    </span>
  );
};

export const OrderTrackingTimeline: React.FC<OrderTrackingTimelineProps> = ({
  selectedOrder,
  initialLookupOrderNumber = '',
  showPublicLookup = true,
  onOrderFound,
  onRequestCancel,
}) => {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const [lookupOrderNum, setLookupOrderNum] = useState(initialLookupOrderNumber);
  const [lookupPhone, setLookupPhone] = useState('');
  const [searching, setSearching] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [publicOrder, setPublicOrder] = useState<CustomerOrderRecord | null>(null);
  const [copiedNum, setCopiedNum] = useState(false);
  const [copiedAwb, setCopiedAwb] = useState(false);

  useEffect(() => {
    if (initialLookupOrderNumber) {
      setLookupOrderNum(initialLookupOrderNumber);
    }
  }, [initialLookupOrderNumber]);

  const activeOrder = selectedOrder || publicOrder;

  const handlePublicLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (searching) return;
    setSearching(true);
    setLookupError(null);

    const res = await trackOrderPublic(lookupOrderNum, lookupPhone);
    setSearching(false);

    if (!res.ok || !res.order) {
      setPublicOrder(null);
      setLookupError(res.error || 'Unable to locate order.');
      return;
    }

    setPublicOrder(res.order);
    onOrderFound?.(res.order);
  };

  const handleCopyText = (text: string, which: 'order' | 'awb') => {
    void navigator.clipboard?.writeText(text).catch(() => {});
    if (which === 'order') {
      setCopiedNum(true);
      window.setTimeout(() => setCopiedNum(false), 1800);
    } else {
      setCopiedAwb(true);
      window.setTimeout(() => setCopiedAwb(false), 1800);
    }
  };

  const renderTimeline = (order: CustomerOrderRecord) => {
    const normStatus = normalizeOrderStatus(order.order_status);
    const isCancelled = normStatus === 'cancelled';
    const currentIdx = TRACK_MILESTONES.findIndex((s) => s.key === normStatus);
    const activeStageIdx = currentIdx >= 0 ? currentIdx : 0;
    const progressPct = (activeStageIdx / (TRACK_MILESTONES.length - 1)) * 100;

    const primaryItem = order.items[0];
    const extraItemsCount = Math.max(0, order.items.length - 1);
    const totalQty = order.items.reduce((sum, item) => sum + (item.quantity || 1), 0);
    const visual = resolveOrderItemVisual(primaryItem);

    const destDistrict = order.shipping_address?.district || 'Your City';
    const destState = order.shipping_address?.state || 'India';
    const destPin = order.shipping_address?.pincode || '';
    const courierLabel = order.courier_partner || order.courier_name;

    const eventsList: TrackingEvent[] =
      Array.isArray(order.tracking_events) && order.tracking_events.length > 0
        ? order.tracking_events
        : [
            {
              status: 'confirmed',
              title: 'Order Confirmed',
              message: `Order verified and reserved at our Panvel flagship store.`,
              location: 'Panvel Flagship Store, Maharashtra',
              timestamp: order.created_at,
            },
            ...(isCancelled
              ? [
                  {
                    status: 'cancelled',
                    title: 'Order Cancelled',
                    message: order.cancellation_reason
                      ? `Cancelled by patron (${order.cancellation_reason}).`
                      : 'Cancelled by patron.',
                    timestamp: order.cancelled_at || new Date().toISOString(),
                  },
                ]
              : []),
          ];

    const chronologicalEvents = [...eventsList].sort((a, b) => {
      const ta = new Date(a.timestamp || a.created_at || 0).getTime();
      const tb = new Date(b.timestamp || b.created_at || 0).getTime();
      return tb - ta;
    });

    const activeStage = TRACK_MILESTONES[activeStageIdx];

    return (
      <div className="mt-6 overflow-hidden rounded-2xl border-2 border-[#C9963B]/60 bg-[#FFFDF9] shadow-[0_18px_44px_-14px_rgba(43,8,14,0.12)]">
        {/* Top Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4B765]/35 bg-[#3E0711] px-5 py-4 text-[#F9F1E9] sm:px-7">
          <div>
            <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E4B765]">
              Live Tracking Status · अनुसया टेक्सटाईल
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-2.5">
              <h3 className="tabular-price font-serif text-xl sm:text-2xl font-semibold text-[#F9F1E9]">
                {order.order_number}
              </h3>
              <button
                type="button"
                onClick={() => handleCopyText(order.order_number, 'order')}
                aria-label={`Copy order number ${order.order_number}`}
                className="inline-flex min-h-[28px] items-center gap-1 rounded-full border border-[#E4B765]/50 bg-[#2B080E]/60 px-2.5 font-sans text-[11px] font-medium text-[#E4B765] hover:bg-[#2B080E] cursor-pointer"
              >
                {copiedNum ? (
                  <>
                    <Check className="h-3 w-3" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Copy</span>
                  </>
                )}
              </button>
              <OrderStatusBadge status={order.order_status} />
            </div>
          </div>

          <div className="text-left sm:text-right">
            <span className="block font-sans text-[10.5px] uppercase tracking-[0.14em] text-[#F9F1E9]/75">
              {isCancelled ? 'Order State' : 'Estimated Delivery'}
            </span>
            <span className="font-sans text-sm font-semibold text-[#E4B765]">
              {isCancelled ? 'Cancelled' : getEstimatedDeliveryText(order)}
            </span>
          </div>
        </div>

        <div className="p-5 sm:p-7 space-y-6">
          {/* 1. ORDERED DRAPE SPOTLIGHT BOX */}
          <div className="flex flex-col gap-4 rounded-2xl border border-[#C9963B]/50 bg-[#F9F1E9] p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-5">
            {/* Left Portrait Thumbnail (88px x 112px) */}
            <div className="relative h-[112px] w-[88px] shrink-0 overflow-hidden rounded-xl border border-[#C9963B]/70 bg-[#FFFDF9] shadow-sm">
              <img
                src={visual.image}
                alt={primaryItem?.name || 'Ordered Silk Saree'}
                className={`h-full w-full ${
                  visual.isCutout
                    ? 'object-contain object-bottom p-1'
                    : 'object-cover object-top'
                }`}
              />
              {extraItemsCount > 0 && (
                <span className="tabular-price absolute right-1.5 bottom-1.5 rounded-full border border-[#E4B765]/75 bg-[#3E0711]/95 px-2 py-0.5 font-sans text-[10px] font-semibold text-[#E4B765] shadow-xs">
                  +{extraItemsCount} more
                </span>
              )}
            </div>

            {/* Right Saree Details & Destination Summary */}
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <h4 className="font-serif text-xl sm:text-2xl font-medium leading-snug text-[#3E0711]">
                    {primaryItem?.name || 'Anusaya Handloom Saree'}
                  </h4>
                  <p className="mt-0.5 font-sans text-xs text-[#6E5A5D]">
                    {visual.weave} · Qty: {totalQty}
                    {extraItemsCount > 0 ? ` (${order.items.length} drapes)` : ''}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="tabular-price font-serif text-xl font-semibold text-[#3E0711]">
                    {formatINR(order.total_amount)}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 font-sans text-[10.5px] font-semibold ${
                      order.payment_method === 'online'
                        ? 'border-[#166534]/30 bg-[#F0FDF4] text-[#166534]'
                        : 'border-[#C9963B]/55 bg-[#FFFDF9] text-[#3E0711]'
                    }`}
                  >
                    {order.payment_method === 'online'
                      ? 'Paid Online'
                      : 'Cash on Delivery'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 border-t border-[#E6D2AE]/70 pt-2 font-sans text-xs text-[#5C4D46]">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#C9963B]" />
                <span>
                  Delivering to{' '}
                  <strong className="font-semibold text-[#3E0711]">
                    {destDistrict}, {destState}
                    {destPin ? ` - ${destPin}` : ''}
                  </strong>
                </span>
              </div>
            </div>
          </div>

          {/* 2. ATELIER-TO-DOORSTEP ROUTE BAR */}
          {!isCancelled && (
            <div className="rounded-xl border border-[#DFC498]/80 bg-[#FDF9F5] px-4 py-3.5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2 shrink-0">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#3E0711] ring-2 ring-[#E4B765]" />
                  <div>
                    <span className="block font-sans text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#9A702C]">
                      Origin
                    </span>
                    <span className="font-sans text-xs font-semibold text-[#3E0711]">
                      Panvel Flagship Store, Maharashtra
                    </span>
                  </div>
                </div>

                {/* Animated Dotted Gold Route Line */}
                <div className="relative flex flex-1 items-center px-1 sm:px-4">
                  <div className="w-full border-t-2 border-dashed border-[#C9963B]/65" />
                  {!shouldReduceMotion && (
                    <motion.div
                      aria-hidden="true"
                      animate={{ left: ['4%', '92%'] }}
                      transition={{
                        duration: 2.8,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                      className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full border border-[#E4B765] bg-[#3E0711] shadow-xs"
                    >
                      <Truck className="h-2.5 w-2.5 text-[#E4B765]" />
                    </motion.div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0 sm:text-right">
                  <div className="sm:order-1">
                    <span className="block font-sans text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#9A702C]">
                      Destination · {getEstimatedDeliveryText(order)}
                    </span>
                    <span className="font-sans text-xs font-semibold text-[#3E0711]">
                      {destDistrict}, {destState}
                    </span>
                  </div>
                  <span className="h-2.5 w-2.5 rounded-full bg-[#C9963B] ring-2 ring-[#F9F1E9] sm:order-2" />
                </div>
              </div>
            </div>
          )}

          {/* 3. CANCELLED NOTICE OR CONNECTED GOLDEN THREAD JOURNEY TRACK */}
          {isCancelled ? (
            <div className="flex items-start gap-3 rounded-xl border border-[#8F1922]/30 bg-[#FEF2F2] p-4 text-xs leading-relaxed text-[#8F1922]">
              <XCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="text-sm font-semibold">This order was cancelled</p>
                {order.cancellation_reason && (
                  <p className="mt-1">Reason: {order.cancellation_reason}</p>
                )}
                <p className="mt-1 text-[#6B1222]">
                  {order.payment_method === 'online'
                    ? 'If paid online, refund tracking has been initiated (or reversed in prototype mode).'
                    : 'No Cash on Delivery collection is pending.'}
                </p>
              </div>
            </div>
          ) : (
            <div>
              {/* Desktop Connected Horizontal Progress Track */}
              <div className="hidden md:block pt-2 pb-1">
                <div className="relative px-4">
                  {/* Track Spanning Between Centers of Node 1 & Node 5 */}
                  <div
                    aria-hidden="true"
                    className="absolute top-[22px] left-[10%] right-[10%] h-1"
                  >
                    {/* Upcoming Dashed Gold/Taupe Line */}
                    <div className="h-full w-full border-t-2 border-dashed border-[#DFC498]" />

                    {/* Filled Antique-Gold Gradient Thread up to Active Stage */}
                    <motion.div
                      initial={{
                        width: shouldReduceMotion ? `${progressPct}%` : '0%',
                      }}
                      animate={{ width: `${progressPct}%` }}
                      transition={{ duration: 0.85, ease: LUXURY_EASE }}
                      className="absolute top-0 left-0 h-1 overflow-hidden rounded-full bg-gradient-to-r from-[#C9963B] via-[#E4B765] to-[#C9963B] shadow-[0_0_10px_rgba(228,183,101,0.55)]"
                    >
                      {!shouldReduceMotion && progressPct > 0 && (
                        <motion.div
                          animate={{ x: ['-100%', '200%'] }}
                          transition={{
                            duration: 2.2,
                            repeat: Infinity,
                            ease: 'linear',
                          }}
                          className="h-full w-1/2 bg-gradient-to-r from-transparent via-white/70 to-transparent"
                        />
                      )}
                    </motion.div>
                  </div>

                  {/* 5 Circular Milestone Nodes */}
                  <div className="relative z-10 grid grid-cols-5 gap-2">
                    {TRACK_MILESTONES.map((stage, idx) => {
                      const StageIcon = stage.Icon;
                      const isDeliveredFinal =
                        normStatus === 'delivered' && idx === 4;
                      const isCompleted =
                        idx < activeStageIdx || isDeliveredFinal;
                      const isCurrent =
                        idx === activeStageIdx && !isDeliveredFinal;

                      return (
                        <div
                          key={stage.key}
                          className="flex flex-col items-center text-center"
                        >
                          <div className="relative flex h-11 w-11 items-center justify-center">
                            {(isCurrent || isDeliveredFinal) &&
                              !shouldReduceMotion && (
                                <span
                                  aria-hidden="true"
                                  className="absolute inset-0 rounded-full bg-[#E4B765]/45 animate-ping"
                                />
                              )}
                            <span
                              className={`relative z-10 flex h-11 w-11 items-center justify-center rounded-full border-2 transition-all ${
                                isCurrent || isDeliveredFinal
                                  ? 'scale-110 border-[#E4B765] bg-[#3E0711] text-[#E4B765] shadow-[0_0_20px_rgba(228,183,101,0.65)]'
                                  : isCompleted
                                    ? 'border-[#E4B765] bg-[#3E0711] text-[#E4B765]'
                                    : 'border-[#DFC498] bg-[#FFFDF9] text-[#8C7A70]'
                              }`}
                            >
                              {isCompleted && !isDeliveredFinal ? (
                                <Check className="h-4.5 w-4.5" />
                              ) : (
                                <StageIcon className="h-4.5 w-4.5" />
                              )}
                            </span>
                          </div>

                          <p
                            className={`mt-2.5 font-sans text-xs font-semibold ${
                              isCompleted || isCurrent
                                ? 'text-[#3E0711]'
                                : 'text-[#7A6356]'
                            }`}
                          >
                            {stage.title}
                          </p>
                          <p className="mt-0.5 max-w-[140px] font-sans text-[10.5px] leading-snug text-[#6E5A5D]">
                            {stage.subtitle}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Mobile Vertical Connected Timeline */}
              <div className="space-y-0 md:hidden">
                {TRACK_MILESTONES.map((stage, idx) => {
                  const StageIcon = stage.Icon;
                  const isDeliveredFinal =
                    normStatus === 'delivered' && idx === 4;
                  const isCompleted = idx < activeStageIdx || isDeliveredFinal;
                  const isCurrent = idx === activeStageIdx && !isDeliveredFinal;
                  const hasNext = idx < TRACK_MILESTONES.length - 1;

                  return (
                    <div key={stage.key} className="flex gap-3.5">
                      <div className="flex flex-col items-center">
                        <div className="relative flex h-10 w-10 shrink-0 items-center justify-center">
                          {(isCurrent || isDeliveredFinal) &&
                            !shouldReduceMotion && (
                              <span
                                aria-hidden="true"
                                className="absolute inset-0 rounded-full bg-[#E4B765]/40 animate-ping"
                              />
                            )}
                          <span
                            className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 ${
                              isCurrent || isDeliveredFinal
                                ? 'border-[#E4B765] bg-[#3E0711] text-[#E4B765] shadow-[0_0_16px_rgba(228,183,101,0.55)]'
                                : isCompleted
                                  ? 'border-[#E4B765] bg-[#3E0711] text-[#E4B765]'
                                  : 'border-[#DFC498] bg-[#FFFDF9] text-[#8C7A70]'
                            }`}
                          >
                            {isCompleted && !isDeliveredFinal ? (
                              <Check className="h-4 w-4" />
                            ) : (
                              <StageIcon className="h-4 w-4" />
                            )}
                          </span>
                        </div>
                        {hasNext && (
                          <div
                            className={`my-1 w-0.5 flex-1 min-h-[24px] ${
                              idx < activeStageIdx
                                ? 'bg-gradient-to-b from-[#C9963B] to-[#E4B765]'
                                : 'border-l-2 border-dashed border-[#DFC498]'
                            }`}
                          />
                        )}
                      </div>

                      <div className={hasNext ? 'pb-5 pt-1' : 'pt-1'}>
                        <p
                          className={`font-sans text-xs font-semibold ${
                            isCompleted || isCurrent
                              ? 'text-[#3E0711]'
                              : 'text-[#7A6356]'
                          }`}
                        >
                          {stage.title}
                        </p>
                        <p className="mt-0.5 font-sans text-[11px] text-[#6E5A5D]">
                          {stage.subtitle}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Active Stage Status Callout Banner */}
              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#E4B765]/75 bg-[#F9F1E9] px-4 py-3 text-xs text-[#3E0711]">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#C9963B]" />
                <p className="leading-relaxed">
                  <strong className="font-semibold">{activeStage.title}:</strong>{' '}
                  <span className="text-[#5C4D46]">
                    {activeStage.activeCallout}
                  </span>
                </p>
              </div>
            </div>
          )}

          {/* 4. HIGHLIGHTED COURIER DISPATCH STRIP */}
          {(courierLabel || order.awb_number || order.tracking_url) && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#C9963B]/65 bg-[#F9F1E9] p-4 text-xs shadow-2xs">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#3E0711] text-[#E4B765]">
                  <Truck className="h-4.5 w-4.5" />
                </div>
                <div>
                  <p className="font-semibold text-[#3E0711]">
                    Courier Partner:{' '}
                    {courierLabel || 'Insured Luxury Courier'}
                  </p>
                  {order.awb_number && (
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <span className="tabular-price text-[#5C4D46]">
                        AWB:{' '}
                        <strong className="text-[#2B080E]">
                          {order.awb_number}
                        </strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyText(order.awb_number!, 'awb')}
                        className="inline-flex min-h-[24px] items-center gap-1 rounded-full border border-[#C9963B]/55 bg-white px-2 text-[10.5px] font-medium text-[#3E0711] hover:bg-[#EFE4DA] cursor-pointer"
                      >
                        {copiedAwb ? (
                          <>
                            <Check className="h-2.5 w-2.5 text-[#166534]" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-2.5 w-2.5 text-[#9A702C]" />
                            <span>Copy AWB</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {order.tracking_url && (
                <a
                  href={order.tracking_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#3E0711] px-4 font-sans text-xs font-semibold text-[#F9F1E9] hover:bg-[#520a18]"
                >
                  <span>Track on Courier Site</span>
                  <ExternalLink className="h-3.5 w-3.5 text-[#E4B765]" />
                </a>
              )}
            </div>
          )}

          {/* 5. ACTIVITY LOG + CONDITIONAL CANCEL / BUYER CARE */}
          <div className="border-t border-[#EFE4DA] pt-5">
            <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7A6356]">
              Tracking Timeline Updates
            </p>
            <ul className="mt-3 space-y-3">
              {chronologicalEvents.map((ev, index) => {
                const evTime = formatDateTimeLabel(
                  ev.timestamp || ev.created_at
                );
                const evCancelled =
                  String(ev.status || '').toLowerCase() === 'cancelled';
                return (
                  <li
                    key={`${ev.status || 'ev'}-${index}`}
                    className="flex items-start gap-3 text-xs"
                  >
                    <span
                      className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${
                        evCancelled ? 'bg-[#8F1922]' : 'bg-[#C9963B]'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-semibold text-[#2B080E]">
                          {ev.title ||
                            getStatusDisplayLabel(
                              ev.status || order.order_status
                            )}
                        </span>
                        {evTime && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-[#7A6356]">
                            <Clock className="h-3 w-3" />
                            <span>{evTime}</span>
                          </span>
                        )}
                      </div>
                      {(ev.message || ev.description) && (
                        <p className="mt-0.5 text-[#5C4D46]">
                          {ev.message || ev.description}
                        </p>
                      )}
                      {ev.location && (
                        <p className="mt-0.5 text-[11px] text-[#8C7A70]">
                          {ev.location}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>

            {(onRequestCancel && isOrderCancellable(order.order_status)) ||
            isOrderPastCancellationWindow(order.order_status) ? (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFE4DA] pt-4 text-xs">
                {onRequestCancel && isOrderCancellable(order.order_status) ? (
                  <button
                    type="button"
                    onClick={() => onRequestCancel(order)}
                    className="inline-flex min-h-[40px] items-center rounded-full border border-[#8F1922]/40 px-4 font-sans text-xs font-semibold text-[#8F1922] hover:bg-[#FEF2F2] cursor-pointer"
                  >
                    Cancel Order
                  </button>
                ) : (
                  <p className="inline-flex items-center gap-1.5 text-xs text-[#5C4D46]">
                    <Mail className="h-3.5 w-3.5 text-[#C9963B]" />
                    <span>
                      Already in dispatch/transit — contact{' '}
                      <a
                        href="mailto:concierge@anusayatextile.in"
                        className="font-semibold text-[#3E0711] underline decoration-[#C9963B]"
                      >
                        concierge@anusayatextile.in
                      </a>{' '}
                      for assistance.
                    </span>
                  </p>
                )}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div>
      {showPublicLookup && (
        <div className="rounded-2xl border border-[#C9963B]/50 bg-[#FFFDF9] p-5 sm:p-6 shadow-[0_8px_24px_rgba(43,8,14,0.05)]">
          <div className="flex items-center gap-2.5">
            <Package className="h-5 w-5 text-[#C9963B]" />
            <div>
              <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#3E0711]">
                Track Any Anusaya Order
              </h2>
              <p className="font-sans text-xs text-[#6E5A5D]">
                Enter your Order Number and the 10-digit mobile number used at delivery.
              </p>
            </div>
          </div>

          <form
            onSubmit={(e) => void handlePublicLookup(e)}
            className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12"
          >
            <div className="sm:col-span-5">
              <label
                htmlFor="track-order-number"
                className="block font-sans text-xs font-semibold text-[#3E0711]"
              >
                Order Number *
              </label>
              <input
                id="track-order-number"
                type="text"
                value={lookupOrderNum}
                onChange={(e) => {
                  setLookupOrderNum(e.target.value.toUpperCase());
                  if (lookupError) setLookupError(null);
                }}
                placeholder="ANS-2026-1234"
                className="tabular-price mt-1 min-h-[46px] w-full rounded-xl border border-[#DFC498] bg-[#F9F1E9]/60 px-3.5 text-sm uppercase text-[#2B080E] focus:border-[#3E0711] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-4">
              <label
                htmlFor="track-order-phone"
                className="block font-sans text-xs font-semibold text-[#3E0711]"
              >
                10-Digit Mobile *
              </label>
              <input
                id="track-order-phone"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={lookupPhone}
                onChange={(e) => {
                  setLookupPhone(e.target.value.replace(/\D/g, '').slice(0, 10));
                  if (lookupError) setLookupError(null);
                }}
                placeholder="98XXXXXXXX"
                className="tabular-price mt-1 min-h-[46px] w-full rounded-xl border border-[#DFC498] bg-[#F9F1E9]/60 px-3.5 text-sm text-[#2B080E] focus:border-[#3E0711] focus:outline-none"
              />
            </div>

            <div className="flex items-end sm:col-span-3">
              <button
                type="submit"
                disabled={searching}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#3E0711] px-5 font-sans text-xs font-semibold uppercase tracking-[0.12em] text-[#F9F1E9] shadow-sm transition-colors hover:bg-[#520a18] disabled:opacity-65 cursor-pointer"
              >
                {searching ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-[#E4B765]" />
                    <span>Searching...</span>
                  </>
                ) : (
                  <>
                    <Search className="h-3.5 w-3.5 text-[#E4B765]" />
                    <span>Track Order</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {lookupError && (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-xl border border-[#8F1922]/30 bg-[#FEF2F2] px-3.5 py-2.5 text-xs text-[#8F1922]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{lookupError}</span>
            </div>
          )}
        </div>
      )}

      {activeOrder && renderTimeline(activeOrder)}
    </div>
  );
};
