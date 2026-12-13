import express, { type Request, type Response, type Router } from 'express';
import fs from 'fs';
import path from 'path';

const EMAIL_LOGO_RELATIVE_PATHS = [
  path.join('public', 'images', 'anusaya-logo-email.png'),
  path.join('public', 'images', 'anusaya-logo.png'),
];

let cachedLogoBase64: string | null | undefined;

function getBrandLogoBase64(): string | null {
  if (cachedLogoBase64 !== undefined) return cachedLogoBase64;
  for (const relPath of EMAIL_LOGO_RELATIVE_PATHS) {
    try {
      const fullPath = path.join(process.cwd(), relPath);
      if (fs.existsSync(fullPath)) {
        cachedLogoBase64 = fs.readFileSync(fullPath).toString('base64');
        return cachedLogoBase64;
      }
    } catch {
      // Fallback safely if asset read fails
    }
  }
  cachedLogoBase64 = null;
  return null;
}

interface OrderEmailItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

interface OrderEmailShippingAddress {
  fullName?: string;
  phone?: string;
  pincode?: string;
  district?: string;
  state?: string;
  addressLine1?: string;
  addressLine2?: string;
}

export interface SendConfirmationEmailBody {
  eventType?: 'confirmed' | 'cancelled';
  cancellationReason?: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  items: OrderEmailItem[];
  totalAmount: number;
  paymentMethod: 'online' | 'cod' | string;
  transactionRef?: string | null;
  shippingAddress: OrderEmailShippingAddress;
}

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatInrServer(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number.isFinite(amount) ? amount : 0);
}

export function buildOrderConfirmationEmailHtml(
  data: SendConfirmationEmailBody,
  hasInlineLogo = true
): string {
  const safeOrderNum = escapeHtml(data.orderNumber);
  const safeCustomer = escapeHtml(data.customerName || 'Patron');
  const isCancelled = data.eventType === 'cancelled';
  const safeCancelReason = escapeHtml(data.cancellationReason || 'Requested by patron');
  const isOnline = data.paymentMethod === 'online';
  const paymentLabel = isOnline
    ? 'Paid Online (Prototype Gateway)'
    : 'Cash on Delivery (Payable at Doorstep)';
  const amountLabel = isCancelled
    ? isOnline
      ? 'Refundable Amount'
      : 'Cancelled Order Total'
    : isOnline
      ? 'Amount Paid'
      : 'Amount Payable';

  const addr = data.shippingAddress || {};
  const addressHtml = [
    escapeHtml(addr.fullName || data.customerName),
    [escapeHtml(addr.addressLine1), escapeHtml(addr.addressLine2)]
      .filter(Boolean)
      .join(', '),
    `${escapeHtml(addr.district)}, ${escapeHtml(addr.state)} — ${escapeHtml(addr.pincode)}`,
    addr.phone ? `Mobile: +91 ${escapeHtml(addr.phone)}` : '',
  ]
    .filter(Boolean)
    .join('<br />');

  const itemsRows = (Array.isArray(data.items) ? data.items : [])
    .map(
      (item) => `
        <tr>
          <td style="padding:12px 0;border-bottom:1px solid #EFE4DA;color:#2B080E;font-size:14px;">
            <strong style="font-family:Georgia,serif;color:#3E0711;">${escapeHtml(item.name)}</strong><br />
            <span style="font-size:12px;color:#6E5A5D;">Quantity: ${Number(item.quantity) || 1}</span>
          </td>
          <td align="right" style="padding:12px 0;border-bottom:1px solid #EFE4DA;color:#3E0711;font-size:14px;font-weight:bold;white-space:nowrap;">
            ${escapeHtml(formatInrServer((Number(item.price) || 0) * (Number(item.quantity) || 1)))}
          </td>
        </tr>`
    )
    .join('');

  const txnRow = data.transactionRef
    ? `<p style="margin:6px 0 0;font-size:12px;color:#5C4D46;">Transaction ID: <strong style="color:#3E0711;">${escapeHtml(data.transactionRef)}</strong></p>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Order Confirmation ${safeOrderNum}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#F9F1E9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#2B080E;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F9F1E9;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#FFFDF9;border:2px solid #C9963B;border-radius:16px;overflow:hidden;">
            <tr>
              <td align="center" style="background-color:#3E0711;padding:24px 20px;border-bottom:2px solid #E4B765;">
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center" style="margin:0 auto;">
                  <tr>
                    ${
                      hasInlineLogo
                        ? `<td valign="middle" style="padding-right:14px;">
                      <img src="cid:anusaya-logo" alt="अनुसया टेक्सटाईल" width="54" height="54" style="display:block;width:54px;height:54px;border-radius:50%;border:1.5px solid #E4B765;background-color:#2B080E;" />
                    </td>`
                        : ''
                    }
                    <td valign="middle" align="left" style="text-align:left;">
                      <p style="margin:0;font-family:Georgia,serif;font-size:24px;line-height:1.2;font-weight:bold;color:#E4B765;">
                        अनुसया टेक्सटाईल
                      </p>
                      <p style="margin:4px 0 0;font-size:12px;line-height:1.3;letter-spacing:1.2px;color:#F9F1E9;">
                        सौंदर्याचा पारंपरिक साज
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <tr>
              <td style="padding:28px 24px;">
                <p style="margin:0;font-size:11px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:#9A702C;">
                  ${isCancelled ? `ORDER CANCELLED · ${safeOrderNum}` : `ORDER CONFIRMED · ${safeOrderNum}`}
                </p>
                <h1 style="margin:8px 0 10px;font-family:Georgia,serif;font-size:24px;font-weight:normal;color:#3E0711;">
                  ${isCancelled ? 'Your Order Has Been Cancelled' : 'Your Heirloom Order is Confirmed!'}
                </h1>
                <p style="margin:0 0 22px;font-size:14px;line-height:1.6;color:#5C4D46;">
                  ${
                    isCancelled
                      ? `Dear <strong style="color:#2B080E;">${safeCustomer}</strong>, your order <strong>${safeOrderNum}</strong> has been cancelled immediately (Reason: <em>${safeCancelReason}</em>). ${
                          isOnline
                            ? 'Any online payment will be refunded automatically per gateway policy.'
                            : 'No doorstep payment is due.'
                        }`
                      : `Thank you, <strong style="color:#2B080E;">${safeCustomer}</strong>. Our master weavers in Maharashtra are preparing your drape with care and archival Silk Mark inspection.`
                  }
                </p>

                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F9F1E9;border:1px solid #DFC498;border-radius:12px;margin-bottom:22px;">
                  <tr>
                    <td style="padding:16px;">
                      <p style="margin:0 0 6px;font-size:11px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;color:#9A702C;">
                        Delivery Address
                      </p>
                      <p style="margin:0;font-size:13px;line-height:1.6;color:#2B080E;">
                        ${addressHtml}
                      </p>
                    </td>
                  </tr>
                </table>

                <p style="margin:0 0 8px;font-size:11px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;color:#9A702C;">
                  Ordered Saree(s)
                </p>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:18px;">
                  ${itemsRows}
                  <tr>
                    <td style="padding:14px 0 4px;font-size:14px;font-weight:bold;color:#3E0711;">
                      ${escapeHtml(amountLabel)}
                    </td>
                    <td align="right" style="padding:14px 0 4px;font-size:18px;font-weight:bold;color:#3E0711;">
                      ${escapeHtml(formatInrServer(data.totalAmount))}
                    </td>
                  </tr>
                </table>

                <div style="background-color:#FDF9F5;border:1px solid #EFE4DA;border-radius:10px;padding:14px;">
                  <p style="margin:0;font-size:12px;color:#5C4D46;">
                    Payment Mode: <strong style="color:#3E0711;">${escapeHtml(paymentLabel)}</strong>
                  </p>
                  ${txnRow}
                </div>
              </td>
            </tr>

            <tr>
              <td align="center" style="background-color:#F9F1E9;padding:16px 24px;border-top:1px solid #EFE4DA;font-size:11px;color:#6E5A5D;">
                © ${new Date().getFullYear()} Anusaya Textile · Silk Mark Certified Handloom House
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

const EMAIL_RATE_WINDOW_MS = 60_000;
const EMAIL_RATE_MAX_REQUESTS = 5;
const ipRateBuckets = new Map<string, { count: number; resetAt: number }>();
const emailRateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkAndConsumeRateLimit(
  buckets: Map<string, { count: number; resetAt: number }>,
  key: string,
  now: number
): { allowed: boolean; retryAfterSec: number } {
  if (buckets.size > 1000) {
    for (const [k, entry] of buckets.entries()) {
      if (now >= entry.resetAt) buckets.delete(k);
    }
  }

  const existing = buckets.get(key);
  if (!existing || now >= existing.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + EMAIL_RATE_WINDOW_MS });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (existing.count >= EMAIL_RATE_MAX_REQUESTS) {
    const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return { allowed: false, retryAfterSec };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

function resolveClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket.remoteAddress || 'unknown';
}

export function createOrderEmailRouter(): Router {
  const router = express.Router();
  router.use(express.json({ limit: '64kb' }));

  router.post('/send-confirmation', async (req: Request, res: Response) => {
    const body = req.body as Partial<SendConfirmationEmailBody> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({
        success: false,
        error: 'Invalid request payload.',
      });
      return;
    }

    const orderNumber = typeof body.orderNumber === 'string' ? body.orderNumber.trim() : '';
    const customerName = typeof body.customerName === 'string' ? body.customerName.trim() : '';
    const customerEmail =
      typeof body.customerEmail === 'string' ? body.customerEmail.trim() : '';
    const paymentMethod = body.paymentMethod;
    const totalAmount = Number(body.totalAmount);
    const items = Array.isArray(body.items) ? body.items : null;
    const shipping =
      body.shippingAddress && typeof body.shippingAddress === 'object'
        ? body.shippingAddress
        : null;

    // Validate required order & delivery fields strictly
    const validOrderNum = /^[A-Z0-9-]{4,32}$/i.test(orderNumber);
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail);
    const validPayment = paymentMethod === 'online' || paymentMethod === 'cod';
    const validItems =
      Array.isArray(items) &&
      items.length > 0 &&
      items.length <= 50 &&
      items.every(
        (item) =>
          item &&
          typeof item === 'object' &&
          typeof item.name === 'string' &&
          item.name.trim().length > 0 &&
          Number.isFinite(Number(item.price)) &&
          Number(item.price) > 0 &&
          Number.isInteger(Number(item.quantity)) &&
          Number(item.quantity) > 0 &&
          Number(item.quantity) <= 50
      );

    const computedTotal = validItems
      ? items.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0)
      : 0;
    const validTotal =
      Number.isFinite(totalAmount) &&
      totalAmount > 0 &&
      Math.abs(totalAmount - computedTotal) <= 1;

    const validShipping = Boolean(
      shipping &&
        typeof shipping.fullName === 'string' &&
        shipping.fullName.trim().length >= 2 &&
        typeof shipping.pincode === 'string' &&
        /^[1-8]\d{5}$/.test(shipping.pincode.trim()) &&
        typeof shipping.district === 'string' &&
        shipping.district.trim().length >= 2 &&
        typeof shipping.state === 'string' &&
        shipping.state.trim().length >= 2 &&
        typeof shipping.addressLine1 === 'string' &&
        shipping.addressLine1.trim().length >= 1
    );

    if (
      !validOrderNum ||
      customerName.length < 2 ||
      !validEmail ||
      !validPayment ||
      !validItems ||
      !validTotal ||
      !shipping ||
      !validShipping
    ) {
      res.status(400).json({
        success: false,
        error: 'Please provide complete and valid order confirmation details.',
      });
      return;
    }

    // In-memory rate limiting per IP & per email (max 5 requests/minute)
    const now = Date.now();
    const ipLimit = checkAndConsumeRateLimit(ipRateBuckets, resolveClientIp(req), now);
    const emailLimit = checkAndConsumeRateLimit(
      emailRateBuckets,
      customerEmail.toLowerCase(),
      now
    );

    if (!ipLimit.allowed || !emailLimit.allowed) {
      const retryAfter = Math.max(ipLimit.retryAfterSec, emailLimit.retryAfterSec);
      res.setHeader('Retry-After', String(retryAfter));
      res.status(429).json({
        success: false,
        error: `Too many requests. Please wait ${retryAfter}s before trying again.`,
      });
      return;
    }

    const payload: SendConfirmationEmailBody = {
      eventType: body.eventType === 'cancelled' ? 'cancelled' : 'confirmed',
      cancellationReason:
        typeof body.cancellationReason === 'string'
          ? body.cancellationReason.trim().slice(0, 300)
          : undefined,
      orderNumber,
      customerName,
      customerEmail,
      items,
      totalAmount: computedTotal,
      paymentMethod,
      transactionRef: body.transactionRef ?? null,
      shippingAddress: shipping!,
    };

    const logoBase64 = getBrandLogoBase64();
    const html = buildOrderConfirmationEmailHtml(payload, Boolean(logoBase64));
    const resendApiKey = process.env.RESEND_API_KEY?.trim();

    if (!resendApiKey) {
      process.stdout.write(
        `[Order Confirmation Email · Simulated] To: ${payload.customerEmail} | Order: ${payload.orderNumber} | Total: ${formatInrServer(payload.totalAmount)} | LogoCID: ${Boolean(logoBase64)}\n`
      );
      res.json({
        success: true,
        mode: 'simulated',
      });
      return;
    }

    try {
      const emailSubject =
        payload.eventType === 'cancelled'
          ? `Order Cancelled · ${payload.orderNumber} | Anusaya Textile`
          : `Your Heirloom Order ${payload.orderNumber} is Confirmed | Anusaya Textile`;

      const resendPayload: Record<string, unknown> = {
        from: 'Anusaya Textile <onboarding@resend.dev>',
        to: [payload.customerEmail],
        subject: emailSubject,
        html,
      };

      if (logoBase64) {
        resendPayload.attachments = [
          {
            filename: 'anusaya-logo.png',
            content: logoBase64,
            content_id: 'anusaya-logo',
          },
        ];
      }

      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(resendPayload),
      });

      const rawText = await resendRes.text();
      let resendBody: Record<string, unknown> = {};
      try {
        resendBody = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : {};
      } catch {
        resendBody = { raw: rawText };
      }

      if (!resendRes.ok) {
        console.error('[Order Confirmation Email · Resend API Error]', {
          status: resendRes.status,
          statusText: resendRes.statusText,
          to: payload.customerEmail,
          orderNumber: payload.orderNumber,
          errorBody: resendBody,
        });

        res.status(502).json({
          success: false,
          error: 'Unable to dispatch confirmation email right now. Please try again later.',
        });
        return;
      }

      res.json({
        success: true,
        mode: 'resend',
        id: typeof resendBody.id === 'string' ? resendBody.id : null,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Network error';
      console.error('[Order Confirmation Email · Network Error]', {
        orderNumber: payload.orderNumber,
        to: payload.customerEmail,
        error: message,
      });
      res.status(502).json({
        success: false,
        error: 'Unable to dispatch confirmation email right now. Please try again later.',
      });
    }
  });

  return router;
}
