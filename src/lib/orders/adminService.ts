import { UNIFIED_SEARCH_CATALOG, type SearchCatalogItem } from '../../data/searchCatalog';
import { getSupabaseBrowserClient } from '../supabase/client';
import {
  isMissingOrderColumnError,
  normalizeOrderRow,
  normalizeOrderStatus,
  ORDER_SELECT_COLUMNS,
  type CustomerOrderRecord,
  type OrderStatus,
} from './ordersService';

const CACHED_CATALOG_BY_ID = new Map<string, SearchCatalogItem>();
const CACHED_CATALOG_BY_TITLE = new Map<string, SearchCatalogItem>();

for (const entry of UNIFIED_SEARCH_CATALOG) {
  CACHED_CATALOG_BY_ID.set(entry.id.toLowerCase(), entry);
  if (entry.target.type === 'pdp') {
    CACHED_CATALOG_BY_ID.set(entry.target.catalogId.toLowerCase(), entry);
  }
  CACHED_CATALOG_BY_TITLE.set(entry.title.trim().toLowerCase(), entry);
}

export interface AdminKpiSummary {
  activeOrdersCount: number;
  confirmedSalesINR: number;
  readyToPackShipCount: number;
  cancelledCount: number;
  onlineRefundWatchCount: number;
}

export interface DailySalesPoint {
  dateKey: string;
  label: string;
  isToday: boolean;
  totalINR: number;
  compactLabel: string;
}

export type OrderStageBucketKey =
  | 'needs_packing'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export interface OrderStageBucket {
  key: OrderStageBucketKey;
  label: string;
  helperText: string;
  colorHex: string;
  count: number;
  pct: number;
}

export interface TopSellingSaree {
  key: string;
  name: string;
  weaveOrCategory: string;
  imageSrc: string;
  unitsSold: number;
  revenueINR: number;
  sharePct: number;
}

export interface SareeEventRecord {
  id?: string;
  saree_id: string;
  saree_title: string;
  saree_price: number | null;
  event_type: 'view_saree' | 'add_to_bag' | 'start_checkout' | string;
  user_id?: string | null;
  created_at?: string;
}

export type SareeInterestStatus =
  | 'strong_buyer'
  | 'high_views_check_price'
  | 'building_interest';

export interface SareeInterestRow {
  key: string;
  sareeTitle: string;
  imageSrc: string;
  priceINR: number | null;
  viewsCount: number;
  bagAndCheckoutCount: number;
  ordersBought: number;
  status: SareeInterestStatus;
  statusLabel: string;
}

export interface PatronGenderMixSummary {
  femaleCount: number;
  maleCount: number;
  otherCount: number;
  voluntaryTotal: number;
}

export interface AdminStatusUpdateInput {
  orderId: string;
  newStatus: OrderStatus;
  courierPartner: string;
  awbNumber: string;
  trackingUrl?: string | null;
  note: string;
}

export const ADMIN_STAGE_OPTIONS: Array<{
  value: OrderStatus;
  label: string;
}> = [
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'quality_check', label: 'Silk Mark Check' },
  { value: 'packed', label: 'Keepsake Packed' },
  { value: 'shipped', label: 'In Transit' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

export const COURIER_PARTNER_PRESETS = [
  'Blue Dart',
  'Delhivery',
  'DTDC',
  'India Post Speed Post',
] as const;

export function getNextQuickAdvanceStage(
  currentStatus: string
): { value: OrderStatus; label: string } | null {
  switch (normalizeOrderStatus(currentStatus)) {
    case 'confirmed':
      return { value: 'quality_check', label: 'Advance to Silk Mark Check' };
    case 'quality_check':
      return { value: 'packed', label: 'Advance to Keepsake Packed' };
    case 'packed':
      return { value: 'shipped', label: 'Advance to In Transit' };
    case 'shipped':
      return { value: 'delivered', label: 'Mark Delivered' };
    default:
      return null;
  }
}

export function computeAdminKpis(orders: CustomerOrderRecord[]): AdminKpiSummary {
  const safeOrders = Array.isArray(orders) ? orders : [];
  let activeOrdersCount = 0;
  let confirmedSalesINR = 0;
  let readyToPackShipCount = 0;
  let cancelledCount = 0;
  let onlineRefundWatchCount = 0;

  for (const order of safeOrders) {
    if (!order || typeof order !== 'object') continue;
    const status = normalizeOrderStatus(order.order_status);
    const amount = Number(order.total_amount) || 0;

    if (status === 'cancelled') {
      cancelledCount += 1;
      if (order.payment_method === 'online') {
        onlineRefundWatchCount += 1;
      }
      continue;
    }

    confirmedSalesINR += amount;

    if (status !== 'delivered') {
      activeOrdersCount += 1;
    }

    if (
      status === 'confirmed' ||
      status === 'quality_check' ||
      status === 'packed'
    ) {
      readyToPackShipCount += 1;
    }
  }

  return {
    activeOrdersCount,
    confirmedSalesINR,
    readyToPackShipCount,
    cancelledCount,
    onlineRefundWatchCount,
  };
}

function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatCompactINR(amount: number): string {
  if (amount <= 0) return '₹0';
  if (amount < 1000) return `₹${Math.round(amount)}`;
  const k = amount / 1000;
  const formatted = Number.isInteger(k)
    ? String(k)
    : k.toFixed(1).replace(/\.0$/, '');
  return `₹${formatted}k`;
}

export function computeLast7DaysSales(orders: CustomerOrderRecord[]): {
  days: DailySalesPoint[];
  sevenDayTotalINR: number;
  maxDailyINR: number;
} {
  const now = new Date();
  const totalsByDay = new Map<string, number>();

  for (let offset = 6; offset >= 0; offset -= 1) {
    const dt = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    totalsByDay.set(toLocalDateKey(dt), 0);
  }

  const safeOrders = Array.isArray(orders) ? orders : [];

  for (const order of safeOrders) {
    if (!order || typeof order !== 'object') continue;
    if (normalizeOrderStatus(order.order_status) === 'cancelled') continue;
    const created = new Date(order.created_at);
    if (Number.isNaN(created.getTime())) continue;
    const key = toLocalDateKey(created);
    if (totalsByDay.has(key)) {
      totalsByDay.set(key, (totalsByDay.get(key) || 0) + (Number(order.total_amount) || 0));
    }
  }

  const days: DailySalesPoint[] = [];
  let sevenDayTotalINR = 0;
  let maxDailyINR = 0;

  for (let offset = 6; offset >= 0; offset -= 1) {
    const dt = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    const key = toLocalDateKey(dt);
    const totalINR = totalsByDay.get(key) || 0;
    const isToday = offset === 0;
    const label = isToday
      ? 'Today'
      : dt.toLocaleDateString('en-IN', { weekday: 'short' });

    sevenDayTotalINR += totalINR;
    if (totalINR > maxDailyINR) maxDailyINR = totalINR;

    days.push({
      dateKey: key,
      label,
      isToday,
      totalINR,
      compactLabel: formatCompactINR(totalINR),
    });
  }

  return { days, sevenDayTotalINR, maxDailyINR };
}

export function computeOrdersByStageBuckets(
  orders: CustomerOrderRecord[]
): {
  buckets: OrderStageBucket[];
  totalOrders: number;
} {
  const safeOrders = Array.isArray(orders) ? orders : [];
  let needsPacking = 0;
  let outForDelivery = 0;
  let delivered = 0;
  let cancelled = 0;

  for (const order of safeOrders) {
    if (!order || typeof order !== 'object') continue;
    const st = normalizeOrderStatus(order.order_status);
    if (st === 'confirmed' || st === 'quality_check' || st === 'packed') {
      needsPacking += 1;
    } else if (st === 'shipped') {
      outForDelivery += 1;
    } else if (st === 'delivered') {
      delivered += 1;
    } else if (st === 'cancelled') {
      cancelled += 1;
    }
  }

  const totalOrders = safeOrders.length;
  const pctOf = (count: number) =>
    totalOrders > 0 ? Math.round((count / totalOrders) * 1000) / 10 : 0;

  const buckets: OrderStageBucket[] = [
    {
      key: 'needs_packing',
      label: 'Needs Packing',
      helperText: 'Ready at Panvel store',
      colorHex: '#D97706',
      count: needsPacking,
      pct: pctOf(needsPacking),
    },
    {
      key: 'out_for_delivery',
      label: 'Out for Delivery',
      helperText: 'With courier partner',
      colorHex: '#3E0711',
      count: outForDelivery,
      pct: pctOf(outForDelivery),
    },
    {
      key: 'delivered',
      label: 'Delivered',
      helperText: 'Reached customer',
      colorHex: '#15803D',
      count: delivered,
      pct: pctOf(delivered),
    },
    {
      key: 'cancelled',
      label: 'Cancelled',
      helperText: 'Closed or refund watch',
      colorHex: '#B91C1C',
      count: cancelled,
      pct: pctOf(cancelled),
    },
  ];

  return { buckets, totalOrders };
}

function inferWeaveOrCategory(title: string): string {
  const t = title.toLowerCase();
  if (t.includes('paithani') || t.includes('shalu') || t.includes('yeola')) {
    return 'Yeola Paithani · Royal Heritage';
  }
  if (t.includes('kanjivaram') || t.includes('kanchipuram') || t.includes('bridal')) {
    return 'Kanjivaram Pure Silk';
  }
  if (t.includes('banarasi') || t.includes('katan')) {
    return 'Banarasi Katan Silk';
  }
  if (t.includes('organza') || t.includes('tissue') || t.includes('sequin') || t.includes('reception') || t.includes('sangeet')) {
    return 'Party & Reception Weave';
  }
  if (t.includes('haldi') || t.includes('mehendi') || t.includes('engagement')) {
    return 'Bridal Ceremony Edit';
  }
  if (t.includes('cotton') || t.includes('mulmul') || t.includes('handloom')) {
    return 'Everyday Handloom Grace';
  }
  return 'Anusaya Handloom Collection';
}

export function computeTopSellingSarees(
  orders: CustomerOrderRecord[],
  limit = 5
): TopSellingSaree[] {
  const byCatalogId = CACHED_CATALOG_BY_ID;
  const byTitle = CACHED_CATALOG_BY_TITLE;

  const aggregated = new Map<
    string,
    {
      name: string;
      weaveOrCategory: string;
      imageSrc: string;
      unitsSold: number;
      revenueINR: number;
    }
  >();

  const safeOrders = Array.isArray(orders) ? orders : [];
  for (const order of safeOrders) {
    if (!order || typeof order !== 'object') continue;
    if (normalizeOrderStatus(order.order_status) === 'cancelled') continue;

    for (const item of Array.isArray(order.items) ? order.items : []) {
      if (!item || typeof item !== 'object') continue;
      const cleanName = String(item.name || 'Handloom Silk Saree').trim();
      const rawId = (item.id || '').trim().toLowerCase();
      const baseId = rawId.replace(/-default$/, '');
      const catalogMatch =
        byCatalogId.get(rawId) ||
        byCatalogId.get(baseId) ||
        byTitle.get(cleanName.toLowerCase());

      const groupKey =
        catalogMatch?.title.trim().toLowerCase() ||
        cleanName.toLowerCase() ||
        rawId ||
        'handloom-saree';

      const qty = Math.max(1, Number(item.quantity) || 1);
      const lineTotal = (Number(item.price) || 0) * qty;
      const weaveLabel =
        item.weave ||
        item.category ||
        (catalogMatch
          ? catalogMatch.occasion && catalogMatch.occasion !== catalogMatch.weave
            ? `${catalogMatch.weave} · ${catalogMatch.occasion}`
            : catalogMatch.weave
          : inferWeaveOrCategory(cleanName));
      const thumb = item.image?.trim() || catalogMatch?.image || '';

      const existing = aggregated.get(groupKey);
      if (existing) {
        existing.unitsSold += qty;
        existing.revenueINR += lineTotal;
        if (!existing.imageSrc && thumb) existing.imageSrc = thumb;
      } else {
        aggregated.set(groupKey, {
          name: catalogMatch?.title || cleanName,
          weaveOrCategory: weaveLabel,
          imageSrc: thumb,
          unitsSold: qty,
          revenueINR: lineTotal,
        });
      }
    }
  }

  const sorted = Array.from(aggregated.entries())
    .sort(([, a], [, b]) => {
      if (b.unitsSold !== a.unitsSold) return b.unitsSold - a.unitsSold;
      return b.revenueINR - a.revenueINR;
    })
    .slice(0, limit);

  const maxUnits = sorted[0]?.[1].unitsSold || 1;

  return sorted.map(([key, row]) => ({
    key,
    name: row.name,
    weaveOrCategory: row.weaveOrCategory,
    imageSrc: row.imageSrc,
    unitsSold: row.unitsSold,
    revenueINR: row.revenueINR,
    sharePct: Math.max(14, Math.round((row.unitsSold / maxUnits) * 100)),
  }));
}

export function computeSareeInterestSummaries(
  events: SareeEventRecord[],
  orders: CustomerOrderRecord[],
  limit = 6
): SareeInterestRow[] {
  const byCatalogId = CACHED_CATALOG_BY_ID;
  const byTitle = CACHED_CATALOG_BY_TITLE;

  const safeOrders = Array.isArray(orders) ? orders : [];
  const safeEvents = Array.isArray(events) ? events : [];

  const ordersCountByKey = new Map<string, number>();
  for (const order of safeOrders) {
    if (!order || typeof order !== 'object') continue;
    if (normalizeOrderStatus(order.order_status) === 'cancelled') continue;
    for (const item of Array.isArray(order.items) ? order.items : []) {
      if (!item || typeof item !== 'object') continue;
      const cleanName = String(item.name || '').trim();
      const rawId = String(item.id || '').trim().toLowerCase();
      const baseId = rawId.replace(/-default$/, '');
      const catalogMatch =
        byCatalogId.get(rawId) ||
        byCatalogId.get(baseId) ||
        byTitle.get(cleanName.toLowerCase());
      const key =
        catalogMatch?.title.trim().toLowerCase() ||
        cleanName.toLowerCase() ||
        rawId;
      if (!key) continue;
      const qty = Math.max(1, Number(item.quantity) || 1);
      ordersCountByKey.set(key, (ordersCountByKey.get(key) || 0) + qty);
    }
  }

  const interestMap = new Map<
    string,
    {
      sareeTitle: string;
      imageSrc: string;
      priceINR: number | null;
      viewsCount: number;
      bagAndCheckoutCount: number;
    }
  >();

  for (const ev of safeEvents) {
    if (!ev || typeof ev !== 'object') continue;
    const cleanTitle = String(ev.saree_title || 'Handloom Saree').trim();
    const rawId = String(ev.saree_id || '').trim().toLowerCase();
    const baseId = rawId.replace(/-default$/, '');
    const catalogMatch =
      byCatalogId.get(rawId) ||
      byCatalogId.get(baseId) ||
      byTitle.get(cleanTitle.toLowerCase());

    const key =
      catalogMatch?.title.trim().toLowerCase() ||
      cleanTitle.toLowerCase() ||
      rawId;
    if (!key) continue;

    const existing = interestMap.get(key) || {
      sareeTitle: catalogMatch?.title || cleanTitle,
      imageSrc: catalogMatch?.image || '',
      priceINR:
        typeof ev.saree_price === 'number' && ev.saree_price > 0
          ? ev.saree_price
          : catalogMatch?.priceINR ?? null,
      viewsCount: 0,
      bagAndCheckoutCount: 0,
    };

    const evType = String(ev.event_type || '').toLowerCase();
    if (evType === 'view_saree') {
      existing.viewsCount += 1;
    } else if (evType === 'add_to_bag' || evType === 'start_checkout') {
      existing.bagAndCheckoutCount += 1;
    }

    if (!existing.priceINR && typeof ev.saree_price === 'number' && ev.saree_price > 0) {
      existing.priceINR = ev.saree_price;
    }

    interestMap.set(key, existing);
  }

  const rows: SareeInterestRow[] = Array.from(interestMap.entries()).map(
    ([key, row]) => {
      const ordersBought = ordersCountByKey.get(key) || 0;
      let status: SareeInterestStatus = 'building_interest';
      let statusLabel = 'Building Interest';

      if (ordersBought > 0) {
        status = 'strong_buyer';
        statusLabel = 'Strong Buyer';
      } else if (row.viewsCount >= 3) {
        status = 'high_views_check_price';
        statusLabel = 'High Views · Check Price/Offer';
      }

      return {
        key,
        sareeTitle: row.sareeTitle,
        imageSrc: row.imageSrc,
        priceINR: row.priceINR,
        viewsCount: row.viewsCount,
        bagAndCheckoutCount: row.bagAndCheckoutCount,
        ordersBought,
        status,
        statusLabel,
      };
    }
  );

  return rows
    .sort((a, b) => {
      const scoreA =
        (a.status === 'high_views_check_price' ? 50 : 0) +
        a.viewsCount +
        a.bagAndCheckoutCount * 2 +
        a.ordersBought * 3;
      const scoreB =
        (b.status === 'high_views_check_price' ? 50 : 0) +
        b.viewsCount +
        b.bagAndCheckoutCount * 2 +
        b.ordersBought * 3;
      return scoreB - scoreA;
    })
    .slice(0, limit);
}

export async function fetchAdminSareeEvents(): Promise<{
  ok: boolean;
  events: SareeEventRecord[];
}> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return { ok: false, events: [] };

  try {
    const { data, error } = await supabase
      .from('saree_events')
      .select('id, saree_id, saree_title, saree_price, event_type, user_id, created_at')
      .order('created_at', { ascending: false })
      .limit(2000);

    if (error) {
      console.error('[Admin] Fetch saree_events error:', error);
      return { ok: false, events: [] };
    }

    return {
      ok: true,
      events: (Array.isArray(data) ? data : []) as SareeEventRecord[],
    };
  } catch (err) {
    console.error('[Admin] Unexpected saree_events fetch error:', err);
    return { ok: false, events: [] };
  }
}

export async function fetchAdminPatronGenderMix(): Promise<PatronGenderMixSummary> {
  const empty: PatronGenderMixSummary = {
    femaleCount: 0,
    maleCount: 0,
    otherCount: 0,
    voluntaryTotal: 0,
  };

  const supabase = getSupabaseBrowserClient();
  if (!supabase) return empty;

  try {
    const { data, error } = await supabase.from('profiles').select('gender');
    if (error) {
      console.error('[Admin] Fetch patron gender mix error:', error);
      return empty;
    }

    let femaleCount = 0;
    let maleCount = 0;
    let otherCount = 0;

    for (const row of Array.isArray(data) ? data : []) {
      const g = String((row as { gender?: unknown }).gender || '')
        .trim()
        .toLowerCase();
      if (g === 'female') femaleCount += 1;
      else if (g === 'male') maleCount += 1;
      else if (g === 'other') otherCount += 1;
    }

    return {
      femaleCount,
      maleCount,
      otherCount,
      voluntaryTotal: femaleCount + maleCount + otherCount,
    };
  } catch (err) {
    console.error('[Admin] Unexpected patron gender mix error:', err);
    return empty;
  }
}

export async function fetchAdminOrders(): Promise<{
  ok: boolean;
  orders: CustomerOrderRecord[];
  error?: string;
}> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    return {
      ok: false,
      orders: [],
      error: 'Unable to connect to the store database right now.',
    };
  }

  try {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      return {
        ok: false,
        orders: [],
        error: 'Please sign in with an authorized owner account.',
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
      console.error('[Admin] Fetch orders error:', error);
      return {
        ok: false,
        orders: [],
        error: 'Unable to load orders right now. Please try again.',
      };
    }

    const orders = (Array.isArray(data) ? data : [])
      .filter((row) => Boolean(row && typeof row === 'object'))
      .map((row) => normalizeOrderRow(row as Record<string, unknown>));

    return { ok: true, orders };
  } catch (err) {
    console.error('[Admin] Unexpected error fetching orders:', err);
    return {
      ok: false,
      orders: [],
      error: 'Unable to load orders right now. Please try again.',
    };
  }
}

export async function adminUpdateOrderStatus(
  input: AdminStatusUpdateInput
): Promise<{
  ok: boolean;
  updatedOrder?: CustomerOrderRecord;
  error?: string;
}> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    return {
      ok: false,
      error: 'Unable to connect to the store database right now.',
    };
  }

  const { data, error } = await supabase.rpc('admin_update_order_status', {
    p_order_id: input.orderId,
    p_new_status: input.newStatus,
    p_courier_partner: input.courierPartner.trim() || null,
    p_awb_number: input.awbNumber.trim() || null,
    p_tracking_url: input.trackingUrl?.trim() || null,
    p_note: input.note.trim() || null,
  });

  if (error) {
    console.error('[Admin] admin_update_order_status error:', error);
    return {
      ok: false,
      error: 'Unable to update order status right now. Please try again.',
    };
  }

  const rpcRow = Array.isArray(data) ? data[0] : data;
  if (rpcRow && typeof rpcRow === 'object' && 'order_number' in rpcRow) {
    return {
      ok: true,
      updatedOrder: normalizeOrderRow(rpcRow as Record<string, unknown>),
    };
  }

  return { ok: true };
}
