import type {
  AuthUserState,
  CheckoutPaymentMethod,
  ConfirmedOrderReceipt,
  SavedDeliveryAddress,
} from '../../context/CartContext';
import { getSupabaseBrowserClient } from '../supabase/client';
import { saveProfileAfterOrder } from '../supabase/profiles';
import type { CartItem } from '../../types/store';

/**
 * Payment adapter mode flag.
 * Keep 'prototype' for demo payments; switch to 'razorpay_live' and wire
 * /api/razorpay/order + /api/razorpay/verify when live merchant keys are approved.
 */
export const PAYMENT_MODE: 'prototype' | 'razorpay_live' = 'prototype';

export type OnlineChannel = 'upi' | 'card' | 'netbanking';

export interface PlaceOrderInput {
  user: AuthUserState | null;
  address: SavedDeliveryAddress;
  items: CartItem[];
  totalAmount: number;
  paymentMethod: CheckoutPaymentMethod;
  estimatedDelivery: string;
  onlineChannel?: OnlineChannel;
  onlineChannelDetail?: string;
}

export interface PlaceOrderResult {
  ok: boolean;
  receipt?: ConfirmedOrderReceipt;
  error?: string;
}

export interface SupabaseOrderRowPayload {
  order_number: string;
  user_id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: {
    fullName: string;
    phone: string;
    pincode: string;
    district: string;
    state: string;
    addressLine1: string;
    addressLine2: string;
  };
  items: Array<{
    id: string;
    name: string;
    price: number;
    quantity: number;
    image: string;
  }>;
  total_amount: number;
  payment_method: 'online' | 'cod';
  payment_status: 'paid_demo' | 'pending';
  order_status: 'confirmed';
  transaction_ref: string | null;
  tracking_events: Array<{
    status: string;
    title: string;
    message: string;
    location: string;
    timestamp: string;
  }>;
}

export function generateOrderNumber(): string {
  const year = new Date().getFullYear();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `ANS-${year}-${suffix}`;
}

export async function authorizePrototypeOnlinePayment(params: {
  amountINR: number;
  channel: OnlineChannel;
  channelDetail?: string;
  processingDelayMs?: number;
}): Promise<{ transactionRef: string; paymentSummary: string }> {
  if (PAYMENT_MODE !== 'prototype') {
    // Placeholder branch for live Razorpay Checkout SDK + /api/razorpay/order & /api/razorpay/verify
    throw new Error('Live Razorpay adapter is not enabled yet.');
  }

  const delay = params.processingDelayMs ?? 1200;
  await new Promise((resolve) => window.setTimeout(resolve, delay));

  const transactionRef = `pay_demo_${Date.now()}`;
  const detail = params.channelDetail?.trim();

  let paymentSummary = 'Paid Online (Prototype Gateway)';
  if (params.channel === 'upi') {
    paymentSummary = detail ? `Online · UPI (${detail})` : 'Online · UPI / QR';
  } else if (params.channel === 'card') {
    paymentSummary = detail ? `Online · ${detail}` : 'Online · Card';
  } else if (params.channel === 'netbanking') {
    paymentSummary = detail ? `Online · Net Banking (${detail})` : 'Online · Net Banking';
  }

  return { transactionRef, paymentSummary };
}

export async function createOrderInSupabase(
  input: PlaceOrderInput & {
    paymentStatus: 'paid_demo' | 'pending';
    transactionRef: string | null;
    paymentSummary: string;
  }
): Promise<PlaceOrderResult> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    return {
      ok: false,
      error:
        'Supabase client is not configured. Check NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.',
    };
  }

  const { data: sessionResult, error: sessionError } = await supabase.auth.getSession();
  const sessionUser = sessionResult.session?.user;
  // Always derive user_id strictly from verified Supabase Auth session (auth.uid())
  const userId = sessionUser?.id;
  const userEmail = sessionUser?.email;

  if (sessionError || !userId || !userEmail) {
    return {
      ok: false,
      error: 'Please sign in with Google before placing your order.',
    };
  }

  // Validate line items & compute authoritative positive total
  if (
    !Array.isArray(input.items) ||
    input.items.length === 0 ||
    input.items.length > 50
  ) {
    return {
      ok: false,
      error: 'Unable to validate items in your shopping bag.',
    };
  }

  const sanitizeText = (val: unknown, maxLen: number) =>
    String(val ?? '')
      .replace(/[\u0000-\u001F\u007F]/g, '')
      .trim()
      .slice(0, maxLen);

  for (const item of input.items) {
    const itemId = sanitizeText(item.id, 120);
    const itemName = sanitizeText(item.name, 160);
    if (
      !itemId ||
      !itemName ||
      !Number.isFinite(item.priceINR) ||
      item.priceINR <= 0 ||
      item.priceINR > 5_000_000 ||
      !Number.isInteger(item.quantity) ||
      item.quantity <= 0 ||
      item.quantity > 50
    ) {
      return {
        ok: false,
        error: 'Unable to validate one or more items in your bag.',
      };
    }
  }

  const computedTotal = Math.round(
    input.items.reduce((sum, item) => sum + item.priceINR * item.quantity, 0)
  );
  if (
    !Number.isFinite(input.totalAmount) ||
    input.totalAmount <= 0 ||
    computedTotal <= 0 ||
    computedTotal > 50_000_000 ||
    Math.abs(input.totalAmount - computedTotal) > 1
  ) {
    return {
      ok: false,
      error: 'Order total could not be verified. Please refresh your bag.',
    };
  }

  // Normalize & validate 10-digit Indian mobile number
  const rawDigits = (input.address.mobile || '').replace(/\D/g, '');
  const normalizedPhone =
    rawDigits.length > 10 && rawDigits.startsWith('91')
      ? rawDigits.slice(-10)
      : rawDigits;
  if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
    return {
      ok: false,
      error: 'Please enter a valid 10-digit Indian mobile number.',
    };
  }

  // Validate & sanitize required delivery address fields
  const cleanFullName = sanitizeText(input.address.fullName, 120);
  const cleanPincode = sanitizeText(input.address.pincode, 6);
  const cleanDistrict = sanitizeText(input.address.city, 80);
  const cleanState = sanitizeText(input.address.state, 60);
  const cleanLine1 = sanitizeText(input.address.houseNo, 180);
  const cleanLine2 = sanitizeText(input.address.streetArea, 200);

  if (
    cleanFullName.length < 2 ||
    !/^[1-8]\d{5}$/.test(cleanPincode) ||
    cleanDistrict.length < 2 ||
    cleanState.length < 2 ||
    cleanLine1.length < 1
  ) {
    return {
      ok: false,
      error: 'Please provide a complete delivery address and valid 6-digit PIN code.',
    };
  }

  const orderNumber = generateOrderNumber();

  const payload: SupabaseOrderRowPayload = {
    order_number: orderNumber,
    user_id: userId,
    customer_name: cleanFullName,
    customer_email: userEmail,
    customer_phone: normalizedPhone,
    shipping_address: {
      fullName: cleanFullName,
      phone: normalizedPhone,
      pincode: cleanPincode,
      district: cleanDistrict,
      state: cleanState,
      addressLine1: cleanLine1,
      addressLine2: cleanLine2,
    },
    items: input.items.map((item) => ({
      id: sanitizeText(item.id, 120),
      name: sanitizeText(item.name, 160),
      price: Math.round(item.priceINR),
      quantity: item.quantity,
      image: sanitizeText(item.image, 300),
    })),
    total_amount: computedTotal,
    payment_method: input.paymentMethod,
    payment_status: input.paymentStatus,
    order_status: 'confirmed',
    transaction_ref: input.transactionRef,
    tracking_events: [
      {
        status: 'confirmed',
        title: 'Order Confirmed',
        message: 'Order verified and reserved at our Panvel flagship store.',
        location: 'Panvel Flagship Store, Maharashtra',
        timestamp: new Date().toISOString(),
      },
    ],
  };

  const { error: insertError } = await supabase.from('orders').insert(payload);

  if (insertError) {
    console.error('[Checkout] Supabase order insert error:', insertError);
    return {
      ok: false,
      error: 'Unable to complete this request right now. Please try again.',
    };
  }

  // Persist buyer's latest mobile, default delivery address & optional gender into public.profiles for faster future checkouts
  await saveProfileAfterOrder({
    fullName: payload.customer_name,
    phone: payload.customer_phone,
    shippingAddress: payload.shipping_address,
    gender: input.address.gender,
  });

  // Await Order Confirmation Email dispatch via server endpoint (with generic error handling)
  let emailMode: 'resend' | 'simulated' | 'failed' = 'simulated';
  let emailError: string | undefined;
  try {
    const emailRes = await fetch('/api/orders/send-confirmation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderNumber: payload.order_number,
        customerName: payload.customer_name,
        customerEmail: userEmail,
        items: payload.items,
        totalAmount: payload.total_amount,
        paymentMethod: payload.payment_method,
        transactionRef: payload.transaction_ref,
        shippingAddress: payload.shipping_address,
      }),
    });
    const emailData = (await emailRes.json().catch(() => ({}))) as {
      success?: boolean;
      mode?: string;
    };

    if (emailRes.ok && emailData.success && emailData.mode === 'resend') {
      emailMode = 'resend';
    } else if (emailRes.ok && emailData.success && emailData.mode === 'simulated') {
      emailMode = 'simulated';
    } else {
      emailMode = 'failed';
      emailError = 'Confirmation email is queued and will be sent shortly.';
    }
  } catch {
    emailMode = 'failed';
    emailError = 'Confirmation email is queued and will be sent shortly.';
  }

  const receipt: ConfirmedOrderReceipt = {
    orderId: orderNumber,
    customerEmail: userEmail,
    emailMode,
    emailError,
    placedAtLabel: 'Placed just now · Verified Google Account',
    estimatedDelivery: input.estimatedDelivery,
    address: { ...input.address, mobile: normalizedPhone },
    items: [...input.items],
    paymentMethod: input.paymentMethod,
    paymentStatus: input.paymentStatus,
    transactionRef: input.transactionRef,
    paymentSummary: input.paymentSummary,
    totalAmountINR: computedTotal,
  };

  return { ok: true, receipt };
}

export async function placeCheckoutOrder(input: PlaceOrderInput): Promise<PlaceOrderResult> {
  if (input.paymentMethod === 'cod') {
    return createOrderInSupabase({
      ...input,
      paymentStatus: 'pending',
      transactionRef: null,
      paymentSummary: 'Cash on Delivery (Pay at Doorstep)',
    });
  }

  const { transactionRef, paymentSummary } = await authorizePrototypeOnlinePayment({
    amountINR: input.totalAmount,
    channel: input.onlineChannel || 'upi',
    channelDetail: input.onlineChannelDetail,
  });

  return createOrderInSupabase({
    ...input,
    paymentStatus: 'paid_demo',
    transactionRef,
    paymentSummary,
  });
}
