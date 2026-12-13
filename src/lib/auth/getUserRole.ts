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

/**
 * Fetches the authenticated Supabase user and reads their role from public.profiles.
 * Always defaults to 'customer' if unauthenticated, missing row, or query error.
 */
export async function getUserRole(): Promise<GetUserRoleResult> {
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
