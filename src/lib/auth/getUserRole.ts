import type { User } from '@supabase/supabase-js';
import { getSupabaseBrowserClient } from '../supabase/client';

export type UserRole = 'admin' | 'customer';

export interface GetUserRoleResult {
  user: User | null;
  role: UserRole;
  fullName: string | null;
  email: string | null;
  error?: string;
}

const ROLE_CACHE_TTL_MS = 15_000;
let inFlightRolePromise: Promise<GetUserRoleResult> | null = null;
let cachedRoleEntry: { result: GetUserRoleResult; cachedAt: number } | null = null;

export function invalidateUserRoleCache(): void {
  cachedRoleEntry = null;
  inFlightRolePromise = null;
}

async function resolveUserRoleUncached(): Promise<GetUserRoleResult> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    return {
      user: null,
      role: 'customer',
      fullName: null,
      email: null,
      error: 'Authentication service is unavailable.',
    };
  }

  try {
    const { data: userData, error: userError } = await supabase.auth.getUser();
    const user = userData.user ?? null;

    if (userError && userError.name !== 'AuthSessionMissingError') {
      console.error('[Auth] Failed to fetch authenticated user:', userError);
    }

    if (userError || !user) {
      return {
        user: null,
        role: 'customer',
        fullName: null,
        email: null,
      };
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('role, full_name, email')
      .eq('id', user.id)
      .maybeSingle();

    if (error) {
      console.error('[Auth] Failed to query public.profiles role:', error);
      return {
        user,
        role: 'customer',
        fullName: null,
        email: user.email || null,
        error: 'Unable to verify permissions right now.',
      };
    }

    const rawRole =
      typeof data?.role === 'string' ? data.role.trim().toLowerCase() : 'customer';
    const role: UserRole = rawRole === 'admin' ? 'admin' : 'customer';

    return {
      user,
      role,
      fullName: typeof data?.full_name === 'string' ? data.full_name : null,
      email: (typeof data?.email === 'string' && data.email) || user.email || null,
    };
  } catch (err) {
    console.error('[Auth] Unexpected error resolving user role:', err);
    return {
      user: null,
      role: 'customer',
      fullName: null,
      email: null,
      error: 'Unable to verify permissions right now.',
    };
  }
}

/**
 * Fetches the authenticated Supabase user and reads their role from public.profiles
 * with in-flight deduplication and short-lived caching to avoid redundant waterfalls.
 */
export async function getUserRole(
  forceRefresh = false
): Promise<GetUserRoleResult> {
  if (
    !forceRefresh &&
    cachedRoleEntry &&
    Date.now() - cachedRoleEntry.cachedAt < ROLE_CACHE_TTL_MS
  ) {
    return cachedRoleEntry.result;
  }

  if (inFlightRolePromise) {
    return inFlightRolePromise;
  }

  inFlightRolePromise = resolveUserRoleUncached()
    .then((result) => {
      cachedRoleEntry = { result, cachedAt: Date.now() };
      return result;
    })
    .finally(() => {
      inFlightRolePromise = null;
    });

  return inFlightRolePromise;
}
