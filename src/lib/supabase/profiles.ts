import { getUserRole, type UserRole } from '../auth/getUserRole';
import {
  normalizeIndianState,
  type ProfileGender,
  type SavedDeliveryAddress,
} from '../../context/CartContext';
import { getSupabaseBrowserClient } from './client';

export type { ProfileGender };

export const PROFILE_GENDER_OPTIONS: Array<{
  value: ProfileGender;
  label: string;
}> = [
  { value: 'prefer_not_to_say', label: 'Prefer not to say' },
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
  { value: 'other', label: 'Other' },
];

export function normalizeProfileGender(raw: unknown): ProfileGender {
  const val = String(raw || '')
    .trim()
    .toLowerCase();
  if (val === 'female' || val === 'male' || val === 'other') {
    return val;
  }
  return 'prefer_not_to_say';
}

function isMissingGenderColumnError(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  return (
    err.code === '42703' ||
    err.code === 'PGRST204' ||
    String(err.message || '').toLowerCase().includes('gender')
  );
}

export interface DefaultShippingAddressJson {
  fullName?: string;
  phone?: string;
  pincode?: string;
  district?: string;
  state?: string;
  addressLine1?: string;
  addressLine2?: string;
}

export type ProfileRole = UserRole;

export interface UserProfileRecord {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  avatar_url: string | null;
  gender?: ProfileGender | string | null;
  role?: ProfileRole | string | null;
  default_shipping_address: DefaultShippingAddressJson | null;
  updated_at?: string | null;
}

export async function checkCurrentUserAdminRole(): Promise<{
  signedIn: boolean;
  isAdmin: boolean;
  role: ProfileRole | null;
  fullName: string | null;
  email: string | null;
  error?: string;
}> {
  const result = await getUserRole();
  if (!result.user) {
    return {
      signedIn: false,
      isAdmin: false,
      role: null,
      fullName: null,
      email: null,
      error: result.error,
    };
  }

  return {
    signedIn: true,
    isAdmin: result.role === 'admin',
    role: result.role,
    fullName: result.fullName,
    email: result.email,
    error: result.error,
  };
}

function normalizePhone10(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const digits = raw.replace(/\D/g, '');
  const trimmed =
    digits.length > 10 && digits.startsWith('91') ? digits.slice(-10) : digits;
  return /^[6-9]\d{9}$/.test(trimmed) ? trimmed : '';
}

export async function loadOrCreateUserProfile(): Promise<{
  ok: boolean;
  profile?: UserProfileRecord | null;
  error?: string;
}> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    return { ok: false, error: 'Profile service is unavailable.' };
  }

  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  const user = sessionData.session?.user;
  if (sessionError || !user) {
    return { ok: true, profile: null };
  }

  const initialRes = await supabase
    .from('profiles')
    .select(
      'id, full_name, email, phone, avatar_url, gender, default_shipping_address, updated_at'
    )
    .eq('id', user.id)
    .maybeSingle();

  let profileData = (initialRes.data as UserProfileRecord | null) || null;
  let error = initialRes.error;

  if (error && isMissingGenderColumnError(error)) {
    const fallbackRes = await supabase
      .from('profiles')
      .select('id, full_name, email, phone, avatar_url, default_shipping_address, updated_at')
      .eq('id', user.id)
      .maybeSingle();
    profileData = fallbackRes.data
      ? ({ ...(fallbackRes.data as UserProfileRecord), gender: null } satisfies UserProfileRecord)
      : null;
    error = fallbackRes.error;
  }

  if (error) {
    console.error('[Profile] Error loading user profile:', error);
    return {
      ok: false,
      error: 'Unable to load saved delivery details right now.',
    };
  }

  if (profileData) {
    return {
      ok: true,
      profile: profileData,
    };
  }

  // Edge case: authenticated user without an existing public.profiles row -> create one from Google metadata
  const meta = user.user_metadata as Record<string, unknown> | undefined;
  const fallbackName =
    (typeof meta?.full_name === 'string' && meta.full_name.trim()) ||
    (typeof meta?.name === 'string' && meta.name.trim()) ||
    null;
  const fallbackAvatar =
    (typeof meta?.avatar_url === 'string' && meta.avatar_url.trim()) ||
    (typeof meta?.picture === 'string' && meta.picture.trim()) ||
    null;

  const { data: upserted, error: upsertError } = await supabase
    .from('profiles')
    .upsert(
      {
        id: user.id,
        email: user.email || null,
        full_name: fallbackName,
        avatar_url: fallbackAvatar,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    )
    .select('id, full_name, email, phone, avatar_url, default_shipping_address, updated_at')
    .maybeSingle();

  if (upsertError) {
    console.error('[Profile] Error creating fallback profile:', upsertError);
    return {
      ok: true,
      profile: {
        id: user.id,
        full_name: fallbackName,
        email: user.email || null,
        phone: null,
        avatar_url: fallbackAvatar,
        default_shipping_address: null,
      },
    };
  }

  return {
    ok: true,
    profile: (upserted as UserProfileRecord | null) || null,
  };
}

export async function saveProfileAfterOrder(params: {
  fullName: string;
  phone: string;
  shippingAddress: DefaultShippingAddressJson;
  gender?: ProfileGender;
}): Promise<void> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return;

  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  const user = sessionData.session?.user;
  if (sessionError || !user) return;

  const cleanPhone = normalizePhone10(params.phone);
  const meta = user.user_metadata as Record<string, unknown> | undefined;
  const fallbackAvatar =
    (typeof meta?.avatar_url === 'string' && meta.avatar_url.trim()) ||
    (typeof meta?.picture === 'string' && meta.picture.trim()) ||
    null;

  const basePayload = {
    id: user.id,
    email: user.email || null,
    full_name: params.fullName.trim() || null,
    phone: cleanPhone || null,
    avatar_url: fallbackAvatar,
    default_shipping_address: {
      fullName: params.shippingAddress.fullName?.trim() || params.fullName.trim(),
      phone: cleanPhone,
      pincode: params.shippingAddress.pincode?.trim() || '',
      district: params.shippingAddress.district?.trim() || '',
      state: params.shippingAddress.state?.trim() || 'Maharashtra',
      addressLine1: params.shippingAddress.addressLine1?.trim() || '',
      addressLine2: params.shippingAddress.addressLine2?.trim() || '',
    },
    updated_at: new Date().toISOString(),
  };

  const payloadWithGender =
    params.gender !== undefined
      ? {
          ...basePayload,
          gender: params.gender === 'prefer_not_to_say' ? null : params.gender,
        }
      : basePayload;

  let { error } = await supabase
    .from('profiles')
    .upsert(payloadWithGender, { onConflict: 'id' });

  if (error && isMissingGenderColumnError(error)) {
    const retry = await supabase
      .from('profiles')
      .upsert(basePayload, { onConflict: 'id' });
    error = retry.error;
  }

  if (error) {
    console.error('[Profile] Failed to persist default shipping address:', error);
  }
}

export async function updateUserProfileGender(
  gender: ProfileGender
): Promise<{ ok: boolean; error?: string }> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    return { ok: false, error: 'Profile service is unavailable.' };
  }

  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  const user = sessionData.session?.user;
  if (sessionError || !user) {
    return { ok: false, error: 'Please sign in first.' };
  }

  const normalized = normalizeProfileGender(gender);
  const { error } = await supabase.from('profiles').upsert(
    {
      id: user.id,
      email: user.email || null,
      gender: normalized === 'prefer_not_to_say' ? null : normalized,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' }
  );

  if (error) {
    console.warn('[Profile] Optional gender preference not saved:', error.message);
    return {
      ok: false,
      error: 'Unable to save preference right now.',
    };
  }

  return { ok: true };
}

export function mergeProfileIntoDraftAddress(
  current: SavedDeliveryAddress,
  profile: UserProfileRecord
): SavedDeliveryAddress {
  const saved = profile.default_shipping_address || {};
  const profilePhone = normalizePhone10(profile.phone || saved.phone || '');

  return {
    fullName:
      current.fullName.trim() ||
      saved.fullName?.trim() ||
      profile.full_name?.trim() ||
      '',
    mobile: current.mobile.trim() || profilePhone || '',
    pincode: current.pincode.trim() || saved.pincode?.trim() || '',
    houseNo: current.houseNo.trim() || saved.addressLine1?.trim() || '',
    streetArea: current.streetArea.trim() || saved.addressLine2?.trim() || '',
    city: current.city.trim() || saved.district?.trim() || '',
    state:
      current.city.trim() || current.pincode.trim()
        ? current.state
        : saved.state?.trim()
          ? normalizeIndianState(saved.state)
          : current.state || 'Maharashtra',
    gender:
      current.gender && current.gender !== 'prefer_not_to_say'
        ? current.gender
        : normalizeProfileGender(profile.gender),
  };
}
