import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  PackageOpen,
  RefreshCw,
  RotateCcw,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { formatINR } from '../../data/mockData';
import { isCutoutImageSrc, useCart } from '../../context/CartContext';
import {
  cancelMyOrder,
  fetchMyOrders,
  isOrderCancellable,
  isOrderPastCancellationWindow,
  mapOrderItemsToCart,
  normalizeOrderStatus,
  type CustomerOrderRecord,
} from '../../lib/orders/ordersService';
import type { CartItem } from '../../types/store';
import { GoogleMarkIcon } from '../overlays/GoogleAuthModal';
import { SilkImage } from '../ui/SilkImage';
import { CancelOrderModal } from './CancelOrderModal';
import {
  OrderStatusBadge,
  OrderTrackingTimeline,
} from './OrderTrackingTimeline';

interface OrdersPortalPageProps {
  initialTab?: 'my-orders' | 'track';
  initialOrderNumber?: string;
  onBackHome: () => void;
  onTabChange?: (tab: 'my-orders' | 'track') => void;
  onReorderItems: (items: CartItem[]) => void;
  onRedirectAdmin?: () => void;
}

function formatOrderDate(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '';
  return dt.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export const OrdersPortalPage: React.FC<OrdersPortalPageProps> = ({
  initialTab = 'my-orders',
  initialOrderNumber = '',
  onBackHome,
  onTabChange,
  onReorderItems,
  onRedirectAdmin,
}) => {
  const { authUser, authLoading, isAdmin, roleLoading, signInWithGoogle } = useCart();

  // Strict role separation: admin users are redirected straight to /admin
  useEffect(() => {
    if (!authLoading && !roleLoading && isAdmin && onRedirectAdmin) {
      onRedirectAdmin();
    }
  }, [authLoading, isAdmin, onRedirectAdmin, roleLoading]);

  const [activeTab, setActiveTab] = useState<'my-orders' | 'track'>(initialTab);
  const [orders, setOrders] = useState<CustomerOrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);

  const [selectedOrderForTrack, setSelectedOrderForTrack] =
    useState<CustomerOrderRecord | null>(null);
  const [cancelTargetOrder, setCancelTargetOrder] =
    useState<CustomerOrderRecord | null>(null);
  const [cancelBanner, setCancelBanner] = useState<{
    orderNumber: string;
    refundNote: string;
  } | null>(null);

  const [copiedOrderId, setCopiedOrderId] = useState<string | null>(null);
  const [connectingGoogle, setConnectingGoogle] = useState(false);
  const [googleError, setGoogleError] = useState<string | null>(null);

  const trackingAnchorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const loadOrders = useCallback(async () => {
    if (!authUser) {
      setOrders([]);
      return;
    }
    setLoadingOrders(true);
    setOrdersError(null);
    const res = await fetchMyOrders();
    setLoadingOrders(false);
    if (!res.ok) {
      setOrdersError(res.error || 'Unable to load orders.');
      return;
    }
    setOrders(res.orders);
    if (res.orders.length > 0) {
      setSelectedOrderForTrack((prev) => {
        if (prev) {
          return res.orders.find((o) => o.id === prev.id) || prev;
        }
        if (initialOrderNumber) {
          return (
            res.orders.find(
              (o) =>
                o.order_number.toUpperCase() ===
                initialOrderNumber.trim().toUpperCase()
            ) || null
          );
        }
        return null;
      });
    }
  }, [authUser, initialOrderNumber]);

  useEffect(() => {
    if (authLoading || roleLoading || isAdmin) return;
    void loadOrders();
  }, [authLoading, isAdmin, loadOrders, roleLoading]);

  const switchTab = (tab: 'my-orders' | 'track') => {
    setActiveTab(tab);
    onTabChange?.(tab);
  };

  const handleCopyOrderNumber = (order: CustomerOrderRecord) => {
    void navigator.clipboard?.writeText(order.order_number).catch(() => {});
    setCopiedOrderId(order.id);
    window.setTimeout(() => {
      setCopiedOrderId((curr) => (curr === order.id ? null : curr));
    }, 1800);
  };

  const handleSelectOrderToTrack = (order: CustomerOrderRecord) => {
    setSelectedOrderForTrack(order);
    window.requestAnimationFrame(() => {
      trackingAnchorRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });
  };

  const handleReorder = (order: CustomerOrderRecord) => {
    const cartPayload = mapOrderItemsToCart(order.items);
    if (cartPayload.length > 0) {
      onReorderItems(cartPayload);
    }
  };

  const handleConfirmCancel = async (
    order: CustomerOrderRecord,
    reason: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const res = await cancelMyOrder(order, reason);
    if (!res.ok || !res.updatedOrder) {
      return { ok: false, error: res.error || 'Failed to cancel order.' };
    }

    const updated = res.updatedOrder;
    setOrders((prev) =>
      prev.map((row) => (row.id === updated.id ? updated : row))
    );
    setSelectedOrderForTrack((prev) =>
      prev && prev.id === updated.id ? updated : prev
    );
    setCancelTargetOrder(null);
    setCancelBanner({
      orderNumber: updated.order_number,
      refundNote:
        res.refundNote ||
        'Your order has been cancelled and your atelier reservation has been updated.',
    });
    void loadOrders();
    return { ok: true };
  };

  const handleGoogleSignIn = async () => {
    if (connectingGoogle) return;
    setConnectingGoogle(true);
    setGoogleError(null);
    const { error } = await signInWithGoogle(false);
    if (error) {
      setGoogleError(error);
      setConnectingGoogle(false);
    }
  };

  return (
    <section
      aria-label="My Orders and Live Order Tracking"
      className="min-h-screen w-full overflow-x-clip bg-[#F9F3EE] pt-24 pb-20 px-4 sm:px-6 lg:px-12"
    >
      <div className="mx-auto max-w-5xl">
        {/* Top Breadcrumb + Section Switcher */}
        <div className="flex flex-col gap-4 border-b border-[#E4B765]/35 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex min-h-[40px] items-center gap-1.5 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#3E0711] hover:opacity-75 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Storefront</span>
            </button>
            <p className="mt-2 font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A702C]">
              अनुसया टेक्सटाईल · ORDER CONCIERGE
            </p>
            <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-medium text-[#3E0711]">
              {activeTab === 'my-orders' ? 'My Heirloom Orders' : 'Track Your Order'}
            </h1>
          </div>

          {/* Crisp Two-Tab Pill Switcher */}
          <div
            role="tablist"
            aria-label="Orders navigation"
            className="inline-grid grid-cols-2 rounded-full border border-[#C9963B]/55 bg-[#EFE4DA] p-1 self-start sm:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'my-orders'}
              onClick={() => switchTab('my-orders')}
              className={`min-h-[40px] rounded-full px-4 sm:px-5 font-sans text-xs font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                activeTab === 'my-orders'
                  ? 'bg-[#3E0711] text-[#F9F1E9] shadow-xs'
                  : 'text-[#3E0711] hover:bg-[#FFFDF9]/70'
              }`}
            >
              My Orders
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'track'}
              onClick={() => switchTab('track')}
              className={`min-h-[40px] rounded-full px-4 sm:px-5 font-sans text-xs font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                activeTab === 'track'
                  ? 'bg-[#3E0711] text-[#F9F1E9] shadow-xs'
                  : 'text-[#3E0711] hover:bg-[#FFFDF9]/70'
              }`}
            >
              Track Order
            </button>
          </div>
        </div>

        {/* Cancellation Confirmation Toast Banner */}
        {cancelBanner && (
          <div
            role="status"
            className="mt-6 flex items-start gap-3 rounded-2xl border border-[#C9963B]/65 bg-[#FFFDF9] p-4 text-xs shadow-sm"
          >
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#166534]" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-[#3E0711]">
                Order {cancelBanner.orderNumber} has been cancelled.
              </p>
              <p className="mt-0.5 text-[#5C4D46]">{cancelBanner.refundNote}</p>
            </div>
            <button
              type="button"
              onClick={() => setCancelBanner(null)}
              className="font-sans text-xs font-semibold text-[#9A702C] hover:text-[#3E0711] cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* TAB 1: MY ORDERS (Signed-in patron orders) */}
        {activeTab === 'my-orders' ? (
          <div className="mt-6 space-y-6">
            {authLoading ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-[#C9963B]/35 bg-[#FFFDF9] py-16 text-center">
                <Loader2 className="h-7 w-7 animate-spin text-[#C9963B]" />
                <p className="mt-3 font-sans text-xs text-[#6E5A5D]">
                  Checking your patron session...
                </p>
              </div>
            ) : !authUser ? (
              <div className="rounded-2xl border-2 border-[#C9963B]/55 bg-[#FFFDF9] p-6 sm:p-10 text-center shadow-[0_12px_32px_rgba(43,8,14,0.06)]">
                <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A702C]">
                  PATRON ORDERS
                </p>
                <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-medium text-[#3E0711]">
                  Sign in with Google to view your orders
                </h2>
                <p className="mx-auto mt-2 max-w-md font-sans text-xs sm:text-sm leading-relaxed text-[#5C4D46]">
                  Access your complete Anusaya Textile purchase history, download receipts, reorder drapes, or manage cancellations.
                </p>

                {googleError && (
                  <p role="alert" className="mt-3 font-sans text-xs text-[#8F1922]">
                    {googleError}
                  </p>
                )}

                <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <button
                    type="button"
                    disabled={connectingGoogle}
                    onClick={() => void handleGoogleSignIn()}
                    className="inline-flex min-h-[48px] items-center justify-center gap-3 rounded-full border border-[#C9963B] bg-[#3E0711] px-7 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#F9F1E9] shadow-md hover:bg-[#520a18] disabled:opacity-75 cursor-pointer"
                  >
                    {connectingGoogle ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin text-[#E4B765]" />
                        <span>Connecting to Google...</span>
                      </>
                    ) : (
                      <>
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white">
                          <GoogleMarkIcon className="h-3.5 w-3.5" />
                        </span>
                        <span>Continue with Google</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => switchTab('track')}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#C9963B]/70 bg-transparent px-6 font-sans text-xs font-semibold uppercase tracking-[0.12em] text-[#3E0711] hover:bg-[#F5E9DC] cursor-pointer"
                  >
                    <Truck className="h-4 w-4 text-[#C9963B]" />
                    <span>Track Without Sign-In</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-sans text-xs text-[#5C4D46]">
                    Signed in as{' '}
                    <strong className="text-[#3E0711]">{authUser.email}</strong>
                  </p>
                  <button
                    type="button"
                    disabled={loadingOrders}
                    onClick={() => void loadOrders()}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#C9963B]/60 bg-[#FFFDF9] px-3.5 font-sans text-xs font-semibold text-[#3E0711] hover:bg-[#F5E9DC] disabled:opacity-50 cursor-pointer"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${loadingOrders ? 'animate-spin' : ''}`}
                    />
                    <span>Refresh</span>
                  </button>
                </div>

                {ordersError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-[#8F1922]/30 bg-[#FEF2F2] p-4 text-xs text-[#8F1922]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{ordersError}</span>
                  </div>
                )}

                {loadingOrders && orders.length === 0 ? (
                  <div className="space-y-4">
                    {[0, 1].map((skeleton) => (
                      <div
                        key={skeleton}
                        className="h-44 animate-pulse rounded-2xl border border-[#DFC498]/50 bg-[#FFFDF9]/80"
                      />
                    ))}
                  </div>
                ) : orders.length === 0 ? (
                  <div className="rounded-2xl border border-[#C9963B]/45 bg-[#FFFDF9] p-8 sm:p-12 text-center shadow-[0_8px_24px_rgba(43,8,14,0.05)]">
                    <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#F5E9DC] text-[#3E0711]">
                      <PackageOpen className="h-7 w-7" />
                    </div>
                    <h2 className="mt-4 font-serif text-2xl font-medium text-[#3E0711]">
                      No heirloom orders yet
                    </h2>
                    <p className="mx-auto mt-1.5 max-w-md font-sans text-xs sm:text-sm text-[#5C4D46]">
                      Once you place an order, it will appear here with live tracking updates and one-click reordering.
                    </p>
                    <button
                      type="button"
                      onClick={onBackHome}
                      className="mt-6 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#3E0711] px-7 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#F9F1E9] hover:bg-[#520a18] cursor-pointer"
                    >
                      <ShoppingBag className="h-4 w-4 text-[#E4B765]" />
                      <span>Explore Collections</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {orders.map((order) => {
                      const canCancel = isOrderCancellable(order.order_status);
                      const pastCancel = isOrderPastCancellationWindow(
                        order.order_status
                      );
                      const isCancelled =
                        normalizeOrderStatus(order.order_status) === 'cancelled';
                      const isSelectedForTrack =
                        selectedOrderForTrack?.id === order.id;

                      return (
                        <article
                          key={order.id}
                          className={`overflow-hidden rounded-2xl border bg-[#FFFDF9] transition-shadow shadow-[0_8px_24px_rgba(43,8,14,0.05)] ${
                            isSelectedForTrack
                              ? 'border-[#3E0711] ring-1 ring-[#C9963B]/60'
                              : 'border-[#C9963B]/45'
                          }`}
                        >
                          {/* Order Card Header Strip */}
                          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE4DA] bg-[#FDF9F5] px-5 py-4">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span className="tabular-price font-serif text-lg sm:text-xl font-semibold text-[#3E0711]">
                                {order.order_number}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleCopyOrderNumber(order)}
                                aria-label={`Copy order number ${order.order_number}`}
                                className="inline-flex min-h-[28px] items-center gap-1 rounded-full border border-[#C9963B]/55 bg-white px-2.5 font-sans text-[11px] font-medium text-[#3E0711] hover:bg-[#F5E9DC] cursor-pointer"
                              >
                                {copiedOrderId === order.id ? (
                                  <>
                                    <Check className="h-3 w-3 text-[#166534]" />
                                    <span>Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3 w-3 text-[#9A702C]" />
                                    <span>Copy</span>
                                  </>
                                )}
                              </button>
                              <OrderStatusBadge status={order.order_status} />
                            </div>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5C4D46]">
                              <span>Placed {formatOrderDate(order.created_at)}</span>
                              <span className="tabular-price font-semibold text-[#3E0711]">
                                {formatINR(order.total_amount)}
                              </span>
                              <span>
                                {order.payment_method === 'online'
                                  ? 'Paid Online'
                                  : 'Cash on Delivery'}
                              </span>
                            </div>
                          </div>

                          {/* Ordered Sarees Preview */}
                          <div className="p-5">
                            <ul className="divide-y divide-[#F2E9E1]">
                              {order.items.map((item, idx) => {
                                const imgSrc =
                                  item.image || '/images/royal-heritage/1.webp';
                                const cutout = isCutoutImageSrc(imgSrc);
                                return (
                                  <li
                                    key={`${order.id}-${item.id}-${idx}`}
                                    className="flex items-center gap-3.5 py-3 first:pt-0 last:pb-0"
                                  >
                                    <div className="aspect-[3/4] w-13 shrink-0 overflow-hidden rounded-lg border border-[#E4B765]/35 bg-[#F5E9DC] p-1">
                                      {cutout ? (
                                        <img
                                          src={imgSrc}
                                          alt={item.name}
                                          className="h-full w-full object-contain object-bottom"
                                        />
                                      ) : (
                                        <SilkImage
                                          src={imgSrc}
                                          alt={item.name}
                                          fallbackGradient="linear-gradient(135deg, #3E0711 0%, #7C1D2F 100%)"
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
                                        Qty: {item.quantity}
                                      </p>
                                    </div>

                                    <span className="tabular-price font-sans text-sm font-semibold text-[#3E0711]">
                                      {formatINR(item.price * item.quantity)}
                                    </span>
                                  </li>
                                );
                              })}
                            </ul>

                            {/* Card Action Bar */}
                            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFE4DA] pt-4">
                              <div className="flex flex-wrap items-center gap-2.5">
                                <button
                                  type="button"
                                  onClick={() => handleSelectOrderToTrack(order)}
                                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#3E0711] px-4 font-sans text-xs font-semibold text-[#F9F1E9] hover:bg-[#520a18] cursor-pointer"
                                >
                                  <Truck className="h-3.5 w-3.5 text-[#E4B765]" />
                                  <span>
                                    {isSelectedForTrack ? 'Viewing Timeline' : 'Track Order'}
                                  </span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleReorder(order)}
                                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#C9963B]/70 bg-[#FFFDF9] px-4 font-sans text-xs font-semibold text-[#3E0711] hover:bg-[#F5E9DC] cursor-pointer"
                                >
                                  <RotateCcw className="h-3.5 w-3.5 text-[#9A702C]" />
                                  <span>Reorder</span>
                                </button>
                              </div>

                              {canCancel && (
                                <button
                                  type="button"
                                  onClick={() => setCancelTargetOrder(order)}
                                  className="inline-flex min-h-[40px] items-center rounded-full border border-[#8F1922]/40 px-4 font-sans text-xs font-semibold text-[#8F1922] hover:bg-[#FEF2F2] cursor-pointer"
                                >
                                  Cancel Order
                                </button>
                              )}

                              {pastCancel && (
                                <p className="inline-flex items-center gap-1.5 text-xs text-[#5C4D46]">
                                  <Mail className="h-3.5 w-3.5 shrink-0 text-[#C9963B]" />
                                  <span>
                                    In dispatch/transit — contact{' '}
                                    <a
                                      href="mailto:concierge@anusayatextile.in"
                                      className="font-semibold text-[#3E0711] underline decoration-[#C9963B]"
                                    >
                                      concierge@anusayatextile.in
                                    </a>
                                  </span>
                                </p>
                              )}

                              {isCancelled && order.cancellation_reason && (
                                <p className="text-xs text-[#8F1922]">
                                  Cancelled: {order.cancellation_reason}
                                </p>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}

                {/* Inline Live Tracking Timeline Below Selected Order */}
                {selectedOrderForTrack && (
                  <div ref={trackingAnchorRef} className="pt-2 scroll-mt-24">
                    <OrderTrackingTimeline
                      selectedOrder={selectedOrderForTrack}
                      showPublicLookup={false}
                      onRequestCancel={(order) => setCancelTargetOrder(order)}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        ) : (
          /* TAB 2: PUBLIC / DIRECT TRACK ORDER */
          <div className="mt-6">
            <OrderTrackingTimeline
              selectedOrder={selectedOrderForTrack}
              initialLookupOrderNumber={initialOrderNumber}
              showPublicLookup={true}
              onOrderFound={(found) => setSelectedOrderForTrack(found)}
              onRequestCancel={(order) => setCancelTargetOrder(order)}
            />
          </div>
        )}
      </div>

      <CancelOrderModal
        order={cancelTargetOrder}
        onClose={() => setCancelTargetOrder(null)}
        onConfirmCancel={handleConfirmCancel}
      />
    </section>
  );
};
