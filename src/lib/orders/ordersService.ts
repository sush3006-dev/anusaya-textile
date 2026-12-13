import { estimatePincodeDelivery, isCutoutImageSrc } from '../../context/CartContext';
import { UNIFIED_SEARCH_CATALOG } from '../../data/searchCatalog';
import { getSupabaseBrowserClient } from '../supabase/client';
import type { CartItem } from '../../types/store';

export type OrderStatus =
  | 'confirmed'
  | 'quality_check'
  | 'packed'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface TrackingEvent {
  status?: string;
  title?: string;
  message?: string;
  description?: string;
  location?: string;
  timestamp?: string;
  created_at?: string;
}

export interface OrderItemSnapshot {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  weave?: string;
  category?: string;
}

export interface OrderShippingSnapshot {
  fullName?: string;
  phone?: string;
  pincode?: string;
  district?: string;
  state?: string;
  addressLine1?: string;
  addressLine2?: string;
}

export interface CustomerOrderRecord {
  id: string;
  order_number: string;
  user_id?: string | null;
  customer_name: string;
  customer_email?: string | null;
  customer_phone?: string | null;
  shipping_address: OrderShippingSnapshot;
  items: OrderItemSnapshot[];
  total_amount: number;
  payment_method: 'online' | 'cod' | string;
  payment_status: string;
  order_status: OrderStatus | string;
  transaction_ref?: string | null;
  courier_name?: string | null;
  courier_partner?: string | null;
  awb_number?: string | null;
  tracking_url?: string | null;
  estimated_delivery?: string | null;
  cancellation_reason?: string | null;
  cancelled_at?: string | null;
  tracking_events?: TrackingEvent[] | null;
  created_at: string;
}

export const ORDER_TIMELINE_STAGES: Array<{
  key: Exclude<OrderStatus, 'cancelled'>;
  label: string;
  shortDesc: string;
}> = [
  {
    key: 'confirmed',
    label: 'Confirmed',
    shortDesc: 'Order verified and reserved at our Panvel flagship store.',
  },
  {
    key: 'quality_check',
    label: 'Quality Check',
    shortDesc: 'Pure silk weave & zari inspection with numbered Silk Mark seal.',
  },
  {
    key: 'packed',
    label: 'Packed',
    shortDesc: 'Wrapped in breathable mulmul inside an heirloom keepsake box.',
  },
  {
    key: 'shipped',
    label: 'Shipped',
    shortDesc: 'Handed over to insured courier partner with AWB tracking.',
  },
  {
    key: 'delivered',
    label: 'Delivered',
    shortDesc: 'Safely delivered to your doorstep.',
  },
];

export const CANCELLATION_REASON_PRESETS = [
  'Ordered by mistake',
  'Change of plans / dates',
  'Need a different saree',
  'Delivery timeline doesn’t match event',
  'Other',
] as const;

export function normalizeOrderStatus(raw: unknown): OrderStatus {
  const s = String(raw || 'confirmed')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '_');
  if (
    s === 'confirmed' ||
    s === 'quality_check' ||
    s === 'packed' ||
    s === 'shipped' ||
    s === 'delivered' ||
    s === 'cancelled'
  ) {
    return s;
  }
  return 'confirmed';
}

export function getStatusDisplayLabel(status: string): string {
  switch (normalizeOrderStatus(status)) {
    case 'quality_check':
      return 'Quality Check';
    case 'packed':
      return 'Packed';
    case 'shipped':
      return 'Shipped';
    case 'delivered':
      return 'Delivered';
    case 'cancelled':
      return 'Cancelled';
    case 'confirmed':
    default:
      return 'Confirmed';
  }
}

export function isOrderCancellable(status: string): boolean {
  const norm = normalizeOrderStatus(status);
  return norm === 'confirmed' || norm === 'quality_check';
}

export function isOrderPastCancellationWindow(status: string): boolean {
  const norm = normalizeOrderStatus(status);
  return norm === 'packed' || norm === 'shipped' || norm === 'delivered';
}

export function getEstimatedDeliveryText(order: CustomerOrderRecord): string {
  if (order.estimated_delivery?.trim()) {
    return order.estimated_delivery.trim();
  }
  const pin = order.shipping_address?.pincode || '';
  const est = estimatePincodeDelivery(pin);
  if (est.valid) {
    return est.etaText.replace('Estimated Delivery in ', '');
  }
  return '3–5 business days';
}

export const ORDER_SELECT_COLUMNS =
  'id, order_number, user_id, customer_name, customer_email, customer_phone, shipping_address, items, total_amount, payment_method, payment_status, order_status, transaction_ref, courier_partner, awb_number, tracking_url, estimated_delivery, cancellation_reason, cancelled_at, tracking_events, created_at';

export function isMissingOrderColumnError(
  err: { code?: string; message?: string } | null
): boolean {
  if (!err) return false;
  return err.code === '42703' || err.code === 'PGRST204';
}

export function normalizeOrderRow(rawInput: Record<string, unknown> | null | undefined): CustomerOrderRecord {
  const raw = rawInput && typeof rawInput === 'object' ? rawInput : {};
  const shippingRaw =
    raw.shipping_address && typeof raw.shipping_address === 'object'
      ? (raw.shipping_address as OrderShippingSnapshot)
      : {};

  const itemsRaw = Array.isArray(raw.items)
    ? raw.items
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .map((item, idx) => ({
          id: String(item.id || `item-${idx}`),
          name: String(item.name || 'Handloom Silk Saree'),
          price: Number(item.price) || 0,
          quantity: Math.max(1, Number(item.quantity) || 1),
          image: typeof item.image === 'string' ? item.image : undefined,
          weave:
            typeof item.weave === 'string'
              ? item.weave
              : typeof item.weaveType === 'string'
                ? item.weaveType
                : undefined,
          category:
            typeof item.category === 'string'
              ? item.category
              : typeof item.occasion === 'string'
                ? item.occasion
                : undefined,
        }))
    : [];

  const eventsRaw = Array.isArray(raw.tracking_events)
    ? raw.tracking_events.filter(
        (ev): ev is TrackingEvent => Boolean(ev && typeof ev === 'object')
      )
    : null;

  return {
    id: String(raw.id || ''),
    order_number: String(raw.order_number || ''),
    user_id: typeof raw.user_id === 'string' ? raw.user_id : null,
    customer_name: String(raw.customer_name || shippingRaw.fullName || 'Patron'),
    customer_email: typeof raw.customer_email === 'string' ? raw.customer_email : null,
    customer_phone:
      typeof raw.customer_phone === 'string'
        ? raw.customer_phone
        : shippingRaw.phone || null,
    shipping_address: shippingRaw,
    items: itemsRaw,
    total_amount: Number(raw.total_amount) || 0,
    payment_method: String(raw.payment_method || 'cod'),
    payment_status: String(raw.payment_status || 'pending'),
    order_status: normalizeOrderStatus(raw.order_status),
    transaction_ref:
      typeof raw.transaction_ref === 'string' ? raw.transaction_ref : null,
    courier_name:
      typeof raw.courier_partner === 'string'
        ? raw.courier_partner
        : typeof raw.courier_name === 'string'
          ? raw.courier_name
          : null,
    courier_partner:
      typeof raw.courier_partner === 'string'
        ? raw.courier_partner
        : typeof raw.courier_name === 'string'
          ? raw.courier_name
          : null,
    awb_number: typeof raw.awb_number === 'string' ? raw.awb_number : null,
    tracking_url: typeof raw.tracking_url === 'string' ? raw.tracking_url : null,
    estimated_delivery:
      typeof raw.estimated_delivery === 'string' ? raw.estimated_delivery : null,
    cancellation_reason:
      typeof raw.cancellation_reason === 'string' ? raw.cancellation_reason : null,
    cancelled_at: typeof raw.cancelled_at === 'string' ? raw.cancelled_at : null,
    tracking_events: eventsRaw,
    created_at:
      typeof raw.created_at === 'string' ? raw.created_at : new Date().toISOString(),
  };
}

export async function fetchMyOrders(): Promise<{
  ok: boolean;
  orders: CustomerOrderRecord[];
  error?: string;
}> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    return {
      ok: false,
      orders: [],
      error: 'Supabase is not configured in this environment.',
    };
  }

  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session?.user) {
    return {
      ok: false,
      orders: [],
      error: 'Please sign in with Google to view your orders.',
    };
  }

  let { data, error } = await supabase
    .from('orders')
    .select(ORDER_SELECT_COLUMNS)
    .order('created_at', { ascending: false });

  if (error && isMissingOrderColumnError(error)) {
    const fallback = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });
    data = fallback.data as typeof data;
    error = fallback.error;
  }

  if (error) {
    console.error('[Orders] Fetch orders error:', error);
    return {
      ok: false,
      orders: [],
      error: 'Unable to complete this request right now. Please try again.',
    };
  }

  const orders = (Array.isArray(data) ? data : []).map((row) =>
    normalizeOrderRow(row as Record<string, unknown>)
  );

  return { ok: true, orders };
}

export async function trackOrderPublic(
  orderNumber: string,
  phone: string
): Promise<{
  ok: boolean;
  order?: CustomerOrderRecord;
  error?: string;
}> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    return {
      ok: false,
      error: 'Supabase is not configured in this environment.',
    };
  }

  const cleanOrderNum = orderNumber.trim().toUpperCase();
  const digits = phone.replace(/\D/g, '');
  const cleanPhone =
    digits.length > 10 && digits.startsWith('91') ? digits.slice(-10) : digits;

  if (!cleanOrderNum || !/^[6-9]\d{9}$/.test(cleanPhone)) {
    return {
      ok: false,
      error: 'Please enter a valid Order Number (e.g. ANS-2026-1234) and 10-digit mobile number.',
    };
  }

  const { data, error } = await supabase.rpc('track_order_public', {
    p_order_number: cleanOrderNum,
    p_phone: cleanPhone,
  });

  if (error) {
    console.error('[Orders] track_order_public error:', error);
    return {
      ok: false,
      error: 'No matching order found for those details.',
    };
  }

  const candidate = Array.isArray(data) ? data[0] : data;
  if (!candidate || typeof candidate !== 'object') {
    return {
      ok: false,
      error: 'No matching order found for those details.',
    };
  }

  const record = normalizeOrderRow(candidate as Record<string, unknown>);
  if (!record.order_number) {
    return {
      ok: false,
      error: 'No matching order found for those details.',
    };
  }

  return { ok: true, order: record };
}

export async function cancelMyOrder(
  order: CustomerOrderRecord,
  reason: string
): Promise<{
  ok: boolean;
  updatedOrder?: CustomerOrderRecord;
  refundNote?: string;
  error?: string;
}> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    return {
      ok: false,
      error: 'Supabase is not configured in this environment.',
    };
  }

  const cleanReason = reason.trim();
  if (!cleanReason) {
    return { ok: false, error: 'Please select or enter a cancellation reason.' };
  }

  const { data, error } = await supabase.rpc('cancel_my_order', {
    p_order_id: order.id,
    p_reason: cleanReason,
  });

  if (error) {
    console.error('[Orders] cancel_my_order error:', error);
    return {
      ok: false,
      error: 'Unable to complete this request right now. Please try again.',
    };
  }

  const rpcRow = Array.isArray(data) ? data[0] : data;
  let updatedOrder: CustomerOrderRecord;
  if (rpcRow && typeof rpcRow === 'object' && 'order_number' in rpcRow) {
    updatedOrder = normalizeOrderRow(rpcRow as Record<string, unknown>);
  } else {
    const existingEvents = Array.isArray(order.tracking_events)
      ? order.tracking_events
      : [];
    updatedOrder = {
      ...order,
      order_status: 'cancelled',
      cancellation_reason: cleanReason,
      cancelled_at: new Date().toISOString(),
      tracking_events: [
        ...existingEvents,
        {
          status: 'cancelled',
          title: 'Order Cancelled',
          message: `Cancelled by patron (${cleanReason}).`,
          timestamp: new Date().toISOString(),
        },
      ],
    };
  }

  // Send optional cancellation notice email without blocking UI
  if (updatedOrder.customer_email) {
    void fetch('/api/orders/send-confirmation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventType: 'cancelled',
        cancellationReason: cleanReason,
        orderNumber: updatedOrder.order_number,
        customerName: updatedOrder.customer_name,
        customerEmail: updatedOrder.customer_email,
        items: updatedOrder.items,
        totalAmount: updatedOrder.total_amount,
        paymentMethod: updatedOrder.payment_method,
        transactionRef: updatedOrder.transaction_ref,
        shippingAddress: updatedOrder.shipping_address,
      }),
    }).catch(() => {});
  }

  const refundNote =
    updatedOrder.payment_method === 'online'
      ? updatedOrder.payment_status === 'paid_demo'
        ? 'Demo payment reversed — no real funds were charged.'
        : 'Your refund to the original payment method will be processed within 5–7 business days.'
      : 'Cash on Delivery order cancelled — no payment is due.';

  return { ok: true, updatedOrder, refundNote };
}

export function resolveOrderItemVisual(item?: OrderItemSnapshot): {
  image: string;
  weave: string;
  isCutout: boolean;
  fallbackGradient: string;
} {
  const match = item
    ? UNIFIED_SEARCH_CATALOG.find(
        (cat) => cat.id === item.id || cat.title.toLowerCase() === item.name.toLowerCase()
      )
    : undefined;
  const image =
    item?.image || match?.image || '/images/royal-heritage/1.webp';
  return {
    image,
    weave: match?.weave || 'Handloom Pure Silk',
    isCutout: match?.isCutout ?? isCutoutImageSrc(image),
    fallbackGradient:
      match?.fallbackGradient ||
      'linear-gradient(135deg, #3E0711 0%, #7C1D2F 100%)',
  };
}

export function mapOrderItemsToCart(items: OrderItemSnapshot[]): CartItem[] {
  return items.map((item) => {
    const match = UNIFIED_SEARCH_CATALOG.find(
      (cat) => cat.id === item.id || cat.title.toLowerCase() === item.name.toLowerCase()
    );
    const imgSrc =
      item.image ||
      match?.image ||
      '/images/royal-heritage/1.webp';
    const cutout = match?.isCutout ?? isCutoutImageSrc(imgSrc);
    const resolvedCatalogId =
      match?.target.type === 'pdp'
        ? match.target.catalogId
        : 'kanjivaram-devayani-maroon';

    return {
      id: match?.id || item.id,
      catalogId: resolvedCatalogId,
      name: item.name,
      sku: match?.sku || item.id.toUpperCase().slice(0, 12),
      weaveType: match?.weave || 'Handloom Silk',
      shadeName: match?.colors[0] || match?.origin || 'Signature Shade',
      priceINR: item.price || match?.priceINR || 0,
      quantity: Math.max(1, item.quantity || 1),
      image: imgSrc,
      imageFilterClass: cutout ? '!object-contain bg-[#F5E9DC] p-1' : undefined,
      fallbackGradient:
        match?.fallbackGradient ||
        'linear-gradient(135deg, #3E0711 0%, #7C1D2F 100%)',
    };
  });
}
