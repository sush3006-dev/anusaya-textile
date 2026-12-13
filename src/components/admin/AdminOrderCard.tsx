import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronDown,
  Copy,
  Gift,
  Home,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
  Truck,
  XCircle,
} from 'lucide-react';
import { formatINR } from '../../data/mockData';
import {
  ADMIN_STAGE_OPTIONS,
  COURIER_PARTNER_PRESETS,
  getNextQuickAdvanceStage,
  type AdminStatusUpdateInput,
} from '../../lib/orders/adminService';
import {
  getStatusDisplayLabel,
  normalizeOrderStatus,
  resolveOrderItemVisual,
  type CustomerOrderRecord,
  type OrderStatus,
} from '../../lib/orders/ordersService';

interface AdminOrderCardProps {
  order: CustomerOrderRecord;
  onUpdateStatus: (
    input: AdminStatusUpdateInput
  ) => Promise<{ ok: boolean; error?: string }>;
}

const ADMIN_JOURNEY_NODES: Array<{
  key: Exclude<OrderStatus, 'cancelled'>;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  { key: 'confirmed', label: 'Confirmed', Icon: BadgeCheck },
  { key: 'quality_check', label: 'Silk Mark Check', Icon: Sparkles },
  { key: 'packed', label: 'Keepsake Packed', Icon: Gift },
  { key: 'shipped', label: 'In Transit', Icon: Truck },
  { key: 'delivered', label: 'Delivered', Icon: Home },
];

function formatDateLabel(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '';
  return dt.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function normalizeIndianPhone10(
  rawPhone: string | null | undefined
): string | null {
  if (!rawPhone) return null;
  const digits = String(rawPhone).replace(/\D/g, '');
  if (digits.length === 10) return digits;
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits.length > 10 ? digits.slice(-10) : null;
}

function resolvePaymentPill(order: CustomerOrderRecord): {
  label: string;
  toneClass: string;
} {
  if (order.payment_method === 'online') {
    return {
      label:
        order.order_status === 'cancelled'
          ? 'Paid Online · Refund Watch'
          : 'Paid Online',
      toneClass:
        order.order_status === 'cancelled'
          ? 'border-[#FCA5A5]/45 bg-[#7F1D1D]/60 text-[#FECACA]'
          : 'border-[#86EFAC]/45 bg-[#14532D]/60 text-[#DCFCE7]',
    };
  }
  const paid =
    String(order.payment_status || '').toLowerCase() === 'paid' ||
    normalizeOrderStatus(order.order_status) === 'delivered';
  if (paid) {
    return {
      label: 'COD Paid',
      toneClass: 'border-[#86EFAC]/45 bg-[#14532D]/60 text-[#DCFCE7]',
    };
  }
  return {
    label: order.order_status === 'cancelled' ? 'COD Cancelled' : 'COD',
    toneClass: 'border-[#E4B765]/50 bg-[#2B080E]/75 text-[#E4B765]',
  };
}

export const AdminOrderCard: React.FC<AdminOrderCardProps> = ({
  order,
  onUpdateStatus,
}) => {
  const [statusDraft, setStatusDraft] = useState<OrderStatus>(() =>
    normalizeOrderStatus(order.order_status)
  );
  const [courierPartner, setCourierPartner] = useState(
    order.courier_partner || order.courier_name || ''
  );
  const [awbNumber, setAwbNumber] = useState(order.awb_number || '');
  const [timelineNote, setTimelineNote] = useState('');
  const [courierOpen, setCourierOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedOrder, setCopiedOrder] = useState(false);

  useEffect(() => {
    setStatusDraft(normalizeOrderStatus(order.order_status));
    setCourierPartner(order.courier_partner || order.courier_name || '');
    setAwbNumber(order.awb_number || '');
  }, [order]);

  const normStatus = normalizeOrderStatus(order.order_status);
  const isCancelled = normStatus === 'cancelled';
  const activeStageIndex = isCancelled
    ? -1
    : ADMIN_JOURNEY_NODES.findIndex((n) => n.key === normStatus);

  const safeItems = Array.isArray(order?.items) ? order.items : [];
  const primaryItem = safeItems[0];
  const extraCount = Math.max(0, safeItems.length - 1);
  const totalQty = safeItems.reduce(
    (sum, i) => sum + (Number(i?.quantity) || 1),
    0
  );
  const visual = resolveOrderItemVisual(primaryItem);
  const nextStage = getNextQuickAdvanceStage(order.order_status);
  const payPill = resolvePaymentPill(order);

  const rawPhone = order.customer_phone || order.shipping_address?.phone || '';
  const phone10 = normalizeIndianPhone10(rawPhone);
  const phoneDisplay = phone10 ? `+91 ${phone10}` : 'Not provided';
  const callHref = phone10 ? `tel:+91${phone10}` : null;
  const whatsappMessage = `Namaste ${
    order.customer_name?.trim() || 'Patron'
  }, warm greetings from Anusaya Textile, Panvel! Regarding your order ${
    order.order_number || ''
  } — please let us know if we can assist you with anything.`;
  const whatsappHref = phone10
    ? `https://wa.me/91${phone10}?text=${encodeURIComponent(whatsappMessage)}`
    : null;

  const addr = order.shipping_address || {};
  const destinationLine = `${addr.district || 'Panvel'}, ${
    addr.state || 'Maharashtra'
  }${addr.pincode ? ` - ${addr.pincode}` : ''}`;

  const stageTopPillClass =
    normStatus === 'cancelled'
      ? 'border-[#FCA5A5]/45 bg-[#7F1D1D]/70 text-[#FECACA]'
      : normStatus === 'delivered'
        ? 'border-[#86EFAC]/45 bg-[#14532D]/70 text-[#DCFCE7]'
        : 'border-[#E4B765]/55 bg-[#E4B765]/15 text-[#E4B765]';

  const submitUpdate = async (overrideStatus?: OrderStatus) => {
    if (saving) return;
    setSaving(true);
    setErrorMsg(null);

    const targetStatus = overrideStatus || statusDraft;
    if (targetStatus === 'shipped') {
      setCourierOpen(true);
    }

    const effectiveNote =
      timelineNote.trim() ||
      (targetStatus === 'shipped'
        ? 'Dispatched from Panvel Flagship Store, Maharashtra.'
        : '');

    const res = await onUpdateStatus({
      orderId: order.id,
      newStatus: targetStatus,
      courierPartner,
      awbNumber,
      trackingUrl: order.tracking_url || null,
      note: effectiveNote,
    });

    setSaving(false);
    if (!res.ok) {
      setErrorMsg(res.error || 'Unable to update order right now.');
      return;
    }

    setStatusDraft(targetStatus);
    setTimelineNote('');
  };

  return (
    <article className="overflow-hidden rounded-2xl border border-[#E4B765]/60 bg-gradient-to-b from-[#FFFDF9] to-[#FAF4EC] ring-1 ring-inset ring-[#E4B765]/20 shadow-[0_10px_30px_-12px_rgba(62,7,17,0.12)]">
      {/* Top Deep Maroon Command Band */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4B765]/35 bg-[#3E0711] px-5 py-3.5 text-[#F9F1E9]">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="tabular-price font-serif text-lg sm:text-xl font-semibold tracking-wide text-[#E4B765]">
            {order.order_number}
          </span>
          <button
            type="button"
            onClick={() => {
              void navigator.clipboard?.writeText(order.order_number).catch(() => {});
              setCopiedOrder(true);
              window.setTimeout(() => setCopiedOrder(false), 1600);
            }}
            className="inline-flex min-h-[26px] items-center gap-1 rounded-full border border-[#E4B765]/45 bg-[#2B080E]/65 px-2.5 font-sans text-[11px] font-medium text-[#F9F1E9] transition hover:border-[#E4B765] cursor-pointer"
          >
            {copiedOrder ? (
              <>
                <Check className="h-3 w-3 text-[#86EFAC]" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3 text-[#E4B765]" />
                <span>Copy</span>
              </>
            )}
          </button>

          <span
            className={`inline-flex items-center rounded-full border px-3 py-0.5 font-sans text-[10.5px] font-semibold uppercase tracking-[0.14em] ${stageTopPillClass}`}
          >
            {getStatusDisplayLabel(order.order_status)}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <span className="text-[#F9F1E9]/80">
            {formatDateLabel(order.created_at)}
          </span>
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${payPill.toneClass}`}
          >
            {payPill.label}
          </span>
        </div>
      </div>

      {/* Main Content */}
      <div className="space-y-5 p-5 sm:p-6">
        {/* Saree & Patron Row */}
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="flex min-w-0 flex-1 gap-4">
            <div className="relative h-[112px] w-[88px] shrink-0 overflow-hidden rounded-xl border border-[#E4B765]/60 bg-white p-1 shadow-xs">
              <img
                src={visual.image}
                alt={primaryItem?.name || 'Ordered Silk Saree'}
                width={88}
                height={112}
                loading="lazy"
                decoding="async"
                className={`h-full w-full rounded-lg ${
                  visual.isCutout
                    ? 'object-contain object-bottom'
                    : 'object-cover object-top'
                }`}
              />
              {extraCount > 0 && (
                <span className="tabular-price absolute right-1.5 bottom-1.5 rounded-full bg-[#3E0711] px-2 py-0.5 font-sans text-[10px] font-semibold text-[#E4B765]">
                  +{extraCount}
                </span>
              )}
            </div>

            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-serif text-lg sm:text-xl font-medium leading-snug text-[#3E0711] line-clamp-2">
                  {safeItems
                    .map(
                      (i) =>
                        `${i?.name || 'Handloom Silk Saree'} (${
                          Number(i?.quantity) || 1
                        })`
                    )
                    .join(', ') || 'Anusaya Handloom Saree'}
                </h3>
                <span className="tabular-price font-serif text-xl sm:text-2xl font-semibold text-[#3E0711]">
                  {formatINR(order.total_amount)}
                </span>
              </div>

              <p className="font-sans text-[11px] uppercase tracking-[0.14em] text-[#C9963B] font-semibold">
                Qty: {totalQty} · Panvel Flagship Store, Maharashtra
              </p>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-[#2B080E]">
                <span className="font-semibold text-[#3E0711]">
                  {order.customer_name}
                </span>
                <span className="tabular-price inline-flex items-center gap-1.5 text-[#5C4D46]">
                  <Phone className="h-3 w-3 text-[#C9963B]" />
                  <span>{phoneDisplay}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#5C4D46]">
                  <MapPin className="h-3 w-3 shrink-0 text-[#C9963B]" />
                  <span>{destinationLine}</span>
                </span>
              </div>

              {callHref && whatsappHref && (
                <div className="flex flex-wrap items-center gap-2 pt-1.5">
                  <a
                    href={callHref}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#C9963B]/70 bg-[#FAF4EC] px-3.5 font-sans text-[11px] font-semibold text-[#3E0711] transition-colors hover:bg-[#EFE4DA]"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#C9963B]" />
                    <span>Call</span>
                  </a>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#C9963B]/70 bg-[#FAF4EC] px-3.5 font-sans text-[11px] font-semibold text-[#3E0711] transition-colors hover:bg-[#F0FDF4] hover:border-[#15803D]/50 hover:text-[#166534]"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-[#15803D]" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Visual 5-Node Journey Stepper (or Cancellation Notice) */}
        {isCancelled ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-[#8F1922]/30 bg-[#FEF2F2] p-3.5 text-xs text-[#8F1922]">
            <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <div className="min-w-0">
              <p className="font-semibold">
                Reason: {order.cancellation_reason || 'Cancelled by patron'}
              </p>
              <p className="mt-0.5 text-[11px] text-[#6B1222]">
                {order.payment_method === 'online'
                  ? 'Refund watch: verify demo/online reversal.'
                  : 'COD cancelled — no collection needed.'}
              </p>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-[#E4B765]/45 bg-[#FFFDF9]/90 p-4 ring-1 ring-inset ring-[#E4B765]/15">
            <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
              {ADMIN_JOURNEY_NODES.map((node, index) => {
                const Icon = node.Icon;
                const isCompleted = index < activeStageIndex;
                const isActive = index === activeStageIndex;
                const isNext = index === activeStageIndex + 1;

                return (
                  <div
                    key={node.key}
                    className="relative flex flex-col items-center text-center"
                  >
                    {/* Connector line between nodes */}
                    {index > 0 && (
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute top-4 right-1/2 h-[2px] w-full -translate-y-1/2 ${
                          index <= activeStageIndex
                            ? 'bg-gradient-to-r from-[#3E0711] to-[#C9963B]'
                            : 'bg-[#E4B765]/30'
                        }`}
                      />
                    )}

                    <button
                      type="button"
                      disabled={saving || isActive}
                      onClick={() => void submitUpdate(node.key)}
                      title={`Set stage to ${node.label}`}
                      className={`relative z-10 flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border transition-all ${
                        isActive
                          ? 'border-2 border-[#E4B765] bg-[#3E0711] text-[#E4B765] ring-4 ring-[#E4B765]/30 shadow-md cursor-default'
                          : isCompleted
                            ? 'border-[#3E0711] bg-[#3E0711] text-[#E4B765] hover:opacity-90 cursor-pointer'
                            : isNext
                              ? 'border-[#C9963B] bg-[#FAF4EC] text-[#3E0711] ring-2 ring-[#E4B765]/35 hover:bg-[#3E0711] hover:text-[#E4B765] cursor-pointer'
                              : 'border-[#E4B765]/50 bg-white text-[#9A702C] hover:border-[#3E0711] hover:text-[#3E0711] cursor-pointer'
                      }`}
                    >
                      {isCompleted ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      )}
                    </button>

                    <span
                      className={`mt-1.5 font-sans text-[10px] sm:text-[11px] leading-tight ${
                        isActive
                          ? 'font-bold text-[#3E0711]'
                          : isCompleted
                            ? 'font-semibold text-[#3E0711]/85'
                            : isNext
                              ? 'font-semibold text-[#9A702C]'
                              : 'font-medium text-[#6E5A5D]'
                      }`}
                    >
                      {node.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Primary Action Row + Stage Dropdown + Collapsible Courier & AWB Drawer */}
        <div className="space-y-3 rounded-xl border border-[#E4B765]/40 bg-[#F9F1E9]/65 p-4">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            {nextStage ? (
              <button
                type="button"
                disabled={saving}
                onClick={() => void submitUpdate(nextStage.value)}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full border border-[#E4B765]/75 bg-gradient-to-r from-[#3E0711] to-[#560B19] px-5 font-sans text-xs font-semibold tracking-wide text-[#F9F1E9] shadow-sm transition hover:opacity-95 disabled:opacity-60 cursor-pointer"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#E4B765]" />
                    <span>Updating...</span>
                  </>
                ) : (
                  <>
                    <span>{nextStage.label}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#E4B765]" />
                  </>
                )}
              </button>
            ) : (
              <span className="inline-flex min-h-[40px] items-center rounded-full border border-[#E4B765]/55 bg-white px-4 font-sans text-xs font-semibold text-[#3E0711]">
                {isCancelled ? 'Order Cancelled' : 'Order Delivered'}
              </span>
            )}

            <div className="flex items-center gap-2">
              <select
                aria-label="Change order stage"
                disabled={saving}
                value={statusDraft}
                onChange={(e) => {
                  const nextVal = e.target.value as OrderStatus;
                  setStatusDraft(nextVal);
                  if (nextVal === 'shipped') {
                    setCourierOpen(true);
                  }
                }}
                className="min-h-[42px] rounded-full border border-[#E4B765]/65 bg-white px-3.5 font-sans text-xs font-medium text-[#2B080E] focus:border-[#3E0711] focus:outline-none"
              >
                {ADMIN_STAGE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              {(statusDraft !== normStatus || courierOpen) && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void submitUpdate()}
                  className="inline-flex min-h-[42px] shrink-0 items-center justify-center rounded-full border border-[#3E0711] bg-white px-4 font-sans text-xs font-semibold text-[#3E0711] transition-colors hover:bg-[#EFE4DA] disabled:opacity-60 cursor-pointer"
                >
                  Save
                </button>
              )}
            </div>
          </div>

          {/* Collapsible Courier & AWB Details Drawer */}
          <div className="border-t border-[#E4B765]/35 pt-2.5">
            <button
              type="button"
              aria-expanded={courierOpen}
              onClick={() => setCourierOpen((prev) => !prev)}
              className="flex w-full items-center justify-between gap-2 py-1 text-left font-sans text-xs font-semibold text-[#3E0711] hover:text-[#9A702C] cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Truck className="h-3.5 w-3.5 text-[#C9963B]" />
                <span>Courier &amp; AWB Details</span>
                {!courierOpen && (courierPartner || awbNumber) && (
                  <span className="tabular-price rounded-full border border-[#E4B765]/60 bg-white px-2.5 py-0.5 text-[10px] font-medium text-[#5C4D46]">
                    {[courierPartner, awbNumber].filter(Boolean).join(' · ')}
                  </span>
                )}
              </span>
              <ChevronDown
                className={`h-4 w-4 text-[#C9963B] transition-transform ${
                  courierOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {courierOpen && (
              <div className="mt-3 space-y-2.5">
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor={`courier-${order.id}`}
                      className="block font-sans text-[11px] font-semibold text-[#3E0711]"
                    >
                      Courier Partner
                    </label>
                    <input
                      id={`courier-${order.id}`}
                      type="text"
                      disabled={saving}
                      value={courierPartner}
                      onChange={(e) => setCourierPartner(e.target.value)}
                      placeholder="Blue Dart / Delhivery"
                      list={`courier-list-${order.id}`}
                      className="mt-1 min-h-[38px] w-full rounded-lg border border-[#E4B765]/60 bg-white px-3 text-xs text-[#2B080E] focus:border-[#3E0711] focus:outline-none"
                    />
                    <datalist id={`courier-list-${order.id}`}>
                      {COURIER_PARTNER_PRESETS.map((partner) => (
                        <option key={partner} value={partner} />
                      ))}
                    </datalist>
                  </div>

                  <div>
                    <label
                      htmlFor={`awb-${order.id}`}
                      className="block font-sans text-[11px] font-semibold text-[#3E0711]"
                    >
                      AWB Number
                    </label>
                    <input
                      id={`awb-${order.id}`}
                      type="text"
                      disabled={saving}
                      value={awbNumber}
                      onChange={(e) => setAwbNumber(e.target.value.toUpperCase())}
                      placeholder="e.g. BD90428172IN"
                      className="tabular-price mt-1 min-h-[38px] w-full rounded-lg border border-[#E4B765]/60 bg-white px-3 text-xs uppercase text-[#2B080E] focus:border-[#3E0711] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor={`note-${order.id}`}
                    className="block font-sans text-[11px] font-semibold text-[#3E0711]"
                  >
                    Timeline Note (Origin: Panvel Flagship Store, Maharashtra)
                  </label>
                  <input
                    id={`note-${order.id}`}
                    type="text"
                    disabled={saving}
                    value={timelineNote}
                    onChange={(e) => setTimelineNote(e.target.value)}
                    placeholder="Dispatched from Panvel Flagship Store, Maharashtra..."
                    className="mt-1 min-h-[38px] w-full rounded-lg border border-[#E4B765]/60 bg-white px-3 text-xs text-[#2B080E] focus:border-[#3E0711] focus:outline-none"
                  />
                </div>
              </div>
            )}
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-[#8F1922]/30 bg-[#FEF2F2] px-3 py-2 text-xs text-[#8F1922]"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>
      </div>
    </article>
  );
};
