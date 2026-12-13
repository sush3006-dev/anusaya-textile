import { getSupabaseBrowserClient } from '../supabase/client';
import type { CartItem } from '../../types/store';

export type SareeEventType = 'view_saree' | 'add_to_bag' | 'start_checkout';

export interface TrackSareeEventInput {
  sareeId: string;
  sareeTitle: string;
  sareePrice?: number | null;
  eventType: SareeEventType;
  userId?: string | null;
}

const ALLOWED_EVENT_TYPES = new Set<SareeEventType>([
  'view_saree',
  'add_to_bag',
  'start_checkout',
]);
const MAX_SAREE_PRICE_INR = 5_000_000;
const RECENT_VIEW_DEDUP_MS = 4000;
const recentViewTimestamps = new Map<string, number>();

function sanitizeCleanText(raw: unknown, maxLen: number): string {
  return String(raw ?? '')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

export function isPrimarySareeCartItem(item: CartItem): boolean {
  const idLower = (item.id || '').toLowerCase();
  const weaveLower = (item.weaveType || '').toLowerCase();
  if (
    idLower.includes('-piece-2-') ||
    idLower.includes('-piece-3-') ||
    idLower.includes('-gift-') ||
    weaveLower.includes('gift')
  ) {
    return false;
  }
  return true;
}

export async function trackSareeEvent(
  input: TrackSareeEventInput
): Promise<void> {
  try {
    if (!ALLOWED_EVENT_TYPES.has(input.eventType)) {
      return;
    }

    const cleanId = sanitizeCleanText(input.sareeId, 120);
    const cleanTitle = sanitizeCleanText(input.sareeTitle, 160);
    if (!cleanId || !cleanTitle) return;

    if (input.eventType === 'view_saree') {
      const now = Date.now();
      const prev = recentViewTimestamps.get(cleanId) || 0;
      if (now - prev < RECENT_VIEW_DEDUP_MS) {
        return;
      }
      recentViewTimestamps.set(cleanId, now);
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    let resolvedUserId = input.userId || null;
    if (!resolvedUserId) {
      const { data } = await supabase.auth.getSession().catch(() => ({
        data: { session: null },
      }));
      resolvedUserId = data.session?.user?.id || null;
    }

    const cleanPrice =
      typeof input.sareePrice === 'number' &&
      Number.isFinite(input.sareePrice) &&
      input.sareePrice >= 0 &&
      input.sareePrice <= MAX_SAREE_PRICE_INR
        ? Math.round(input.sareePrice)
        : null;

    const { error } = await supabase.from('saree_events').insert({
      saree_id: cleanId,
      saree_title: cleanTitle,
      saree_price: cleanPrice,
      event_type: input.eventType,
      user_id: resolvedUserId,
    });

    if (error) {
      console.error('[Analytics] Saree event not recorded:', error);
    }
  } catch (err) {
    console.error('[Analytics] Unexpected error tracking saree event:', err);
  }
}
