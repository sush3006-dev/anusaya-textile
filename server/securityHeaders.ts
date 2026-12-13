import { createClient } from '@supabase/supabase-js';
import type { IncomingMessage, ServerResponse } from 'http';

export function applySecurityHeaders(res: ServerResponse): void {
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=()'
  );
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;

  for (const part of cookieHeader.split(';')) {
    const eqIndex = part.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = part.slice(0, eqIndex).trim();
    const val = part.slice(eqIndex + 1).trim();
    if (!key) continue;
    try {
      cookies[key] = decodeURIComponent(val);
    } catch {
      cookies[key] = val;
    }
  }
  return cookies;
}

function extractSupabaseAccessToken(
  cookies: Record<string, string>
): string | null {
  if (cookies['sb-access-token']) {
    return cookies['sb-access-token'];
  }

  for (const [key, rawValue] of Object.entries(cookies)) {
    if (!/^sb-.*-auth-token(?:\.\d+)?$/.test(key) || !rawValue) continue;
    const cleaned = rawValue.startsWith('base64-')
      ? Buffer.from(rawValue.slice(7), 'base64').toString('utf8')
      : rawValue;

    try {
      const parsed = JSON.parse(cleaned) as
        | { access_token?: string }
        | [string, ...unknown[]];
      if (Array.isArray(parsed) && typeof parsed[0] === 'string') {
        return parsed[0];
      }
      if (
        parsed &&
        typeof parsed === 'object' &&
        !Array.isArray(parsed) &&
        typeof parsed.access_token === 'string'
      ) {
        return parsed.access_token;
      }
    } catch {
      if (cleaned.split('.').length === 3) {
        return cleaned;
      }
    }
  }

  return null;
}

async function resolveCookieUserRole(
  accessToken: string
): Promise<'admin' | 'customer' | null> {
  const supabaseUrl = (
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.VITE_SUPABASE_URL ||
    ''
  ).trim();
  const supabaseAnonKey = (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    ''
  ).trim();

  if (!supabaseUrl || !supabaseAnonKey) {
    return null;
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const { data: userData, error: userError } =
      await supabase.auth.getUser(accessToken);
    if (userError || !userData.user) {
      return 'customer';
    }

    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', userData.user.id)
      .maybeSingle();

    if (profileError) {
      console.error(
        '[SecurityGuard] Failed to read profiles.role on /admin:',
        profileError
      );
      return 'customer';
    }

    const rawRole =
      typeof profileData?.role === 'string'
        ? profileData.role.trim().toLowerCase()
        : 'customer';
    return rawRole === 'admin' ? 'admin' : 'customer';
  } catch (err) {
    console.error('[SecurityGuard] Error verifying /admin session cookie:', err);
    return 'customer';
  }
}

export function createSecurityAndAdminGuardMiddleware() {
  return async (
    req: IncomingMessage,
    res: ServerResponse,
    next: (err?: unknown) => void
  ): Promise<void> => {
    applySecurityHeaders(res);

    const urlPath = (req.url || '/').split('?')[0].toLowerCase();
    const isAdminRoute = urlPath === '/admin' || urlPath.startsWith('/admin/');

    if (!isAdminRoute) {
      next();
      return;
    }

    res.setHeader('Cache-Control', 'no-store, max-age=0');

    const cookies = parseCookies(req.headers.cookie);
    const accessToken = extractSupabaseAccessToken(cookies);
    if (!accessToken) {
      // No server cookie (SPA uses isolated Owner Sign-In or localStorage session check)
      next();
      return;
    }

    const role = await resolveCookieUserRole(accessToken);
    if (role && role !== 'admin') {
      res.writeHead(307, { Location: '/' });
      res.end();
      return;
    }

    next();
  };
}
