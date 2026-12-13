import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import type { CartItem } from '../types/store';
import {
  getUserRole,
  invalidateUserRoleCache,
  type UserRole,
} from '../lib/auth/getUserRole';
import { getSupabaseBrowserClient } from '../lib/supabase/client';
import {
  isPrimarySareeCartItem,
  trackSareeEvent,
} from '../lib/analytics/trackSareeEvent';

export type ProfileGender = 'prefer_not_to_say' | 'female' | 'male' | 'other';

export interface SavedDeliveryAddress {
  fullName: string;
  mobile: string;
  pincode: string;
  houseNo: string;
  streetArea: string;
  city: string;
  state: string;
  gender?: ProfileGender;
}

export type CheckoutPaymentMethod = 'online' | 'cod';

export interface ConfirmedOrderReceipt {
  orderId: string;
  customerEmail?: string;
  emailMode?: 'resend' | 'simulated' | 'failed';
  emailError?: string;
  placedAtLabel: string;
  estimatedDelivery: string;
  address: SavedDeliveryAddress;
  items: CartItem[];
  paymentMethod: CheckoutPaymentMethod;
  paymentStatus: 'paid_demo' | 'pending';
  transactionRef: string | null;
  paymentSummary: string;
  totalAmountINR: number;
}

export interface AuthUserState {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  provider: 'google';
  signedInAt: string;
}

export const CART_STORAGE_KEY = 'anusaya_bag_v1';
export const ADDRESS_STORAGE_KEY = 'anusaya_checkout_address_v1';
export const WISHLIST_STORAGE_KEY = 'anusaya_wishlist_v1';
export const AUTH_USER_STORAGE_KEY = 'anusaya_auth_user_v1';
export const PENDING_CHECKOUT_STORAGE_KEY = 'anusaya_pending_checkout_v1';
export const POST_AUTH_RETURN_PATH_KEY = 'anusaya_post_auth_return_path_v1';
export const OAUTH_SIGNIN_PENDING_KEY = 'anusaya_oauth_signin_pending_v1';

export const DEFAULT_SAVED_ADDRESS: SavedDeliveryAddress = {
  fullName: '',
  mobile: '',
  pincode: '',
  houseNo: '',
  streetArea: '',
  city: '',
  state: 'Maharashtra',
  gender: 'prefer_not_to_say',
};

export const INDIAN_STATES = [
  'Maharashtra',
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
] as const;

export function isCutoutImageSrc(src: string): boolean {
  return (
    src.includes('/images/bridal-edit/') ||
    src.includes('/images/wedding-edit/') ||
    src.includes('/images/festive-mornings/') ||
    src.includes('/images/royal-heritage/') ||
    src.includes('/images/party-reception/') ||
    src.includes('/images/everyday-grace/')
  );
}

export function estimatePincodeDelivery(pin: string): {
  valid: boolean;
  etaText: string;
  cityHint: string;
  dispatchNote: string;
} {
  const clean = pin.trim();
  if (!/^[1-8][0-9]{5}$/.test(clean)) {
    return {
      valid: false,
      etaText: '',
      cityHint: '',
      dispatchNote: 'Please enter a valid 6-digit Indian PIN code (e.g., 411001).',
    };
  }

  if (clean.startsWith('41')) {
    return {
      valid: true,
      etaText: 'Estimated Delivery in 2–3 business days',
      cityHint: 'Panvel, Navi Mumbai & Western Maharashtra',
      dispatchNote: 'Complimentary insured courier + archival mulmul keepsake wrap.',
    };
  }
  if (clean.startsWith('40')) {
    return {
      valid: true,
      etaText: 'Estimated Delivery in 2–4 business days',
      cityHint: 'Mumbai Metropolitan Region',
      dispatchNote: 'Complimentary insured express air/surface dispatch.',
    };
  }
  if (/^(11|44|56|60|50|38)/.test(clean)) {
    return {
      valid: true,
      etaText: 'Estimated Delivery in 3–4 business days',
      cityHint: 'Express Metro Network',
      dispatchNote: 'Complimentary insured air courier via BlueDart.',
    };
  }
  return {
    valid: true,
    etaText: 'Estimated Delivery in 3–5 business days',
    cityHint: 'Pan-India Insured Dispatch',
    dispatchNote: 'Complimentary insured shipping with Silk Mark authenticity card.',
  };
}

const STATE_ALIAS_MAP: Record<string, (typeof INDIAN_STATES)[number]> = {
  'nct of delhi': 'Delhi',
  'national capital territory of delhi': 'Delhi',
  'new delhi': 'Delhi',
  delhi: 'Delhi',
  maharastra: 'Maharashtra',
  maharashtra: 'Maharashtra',
  orissa: 'Odisha',
  odisha: 'Odisha',
  uttaranchal: 'Uttarakhand',
  uttarakhand: 'Uttarakhand',
  pondicherry: 'Puducherry',
  puducherry: 'Puducherry',
  tamilnadu: 'Tamil Nadu',
  'tamil nadu': 'Tamil Nadu',
  'jammu & kashmir': 'Jammu and Kashmir',
  'jammu and kashmir': 'Jammu and Kashmir',
};

export function normalizeIndianState(rawState?: string): string {
  if (!rawState) return 'Maharashtra';
  const cleaned = rawState.trim().toLowerCase().replace(/\s+/g, ' ');
  if (STATE_ALIAS_MAP[cleaned]) {
    return STATE_ALIAS_MAP[cleaned];
  }
  const exact = INDIAN_STATES.find((st) => st.toLowerCase() === cleaned);
  if (exact) return exact;
  const partial = INDIAN_STATES.find(
    (st) => cleaned.includes(st.toLowerCase()) || st.toLowerCase().includes(cleaned)
  );
  return partial || 'Maharashtra';
}

function mapSupabaseUser(user: User): AuthUserState {
  const meta = user.user_metadata as Record<string, unknown> | undefined;
  const rawName =
    (typeof meta?.full_name === 'string' && meta.full_name) ||
    (typeof meta?.name === 'string' && meta.name) ||
    '';
  const rawAvatar =
    (typeof meta?.avatar_url === 'string' && meta.avatar_url) ||
    (typeof meta?.picture === 'string' && meta.picture) ||
    undefined;

  return {
    id: user.id,
    email: user.email || '',
    fullName: rawName.trim(),
    avatarUrl: rawAvatar,
    provider: 'google',
    signedInAt: user.last_sign_in_at || user.created_at || new Date().toISOString(),
  };
}

export function loadStoredAuthUser(): AuthUserState | null {
  try {
    const saved = window.localStorage.getItem(AUTH_USER_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<AuthUserState>;
      if (parsed && typeof parsed.id === 'string' && typeof parsed.email === 'string') {
        return {
          id: parsed.id,
          email: parsed.email,
          fullName: parsed.fullName || '',
          avatarUrl: parsed.avatarUrl,
          provider: 'google',
          signedInAt: parsed.signedInAt || new Date().toISOString(),
        };
      }
    }
  } catch {
    // ignore storage access issues
  }
  return null;
}

export function loadStoredCart(): CartItem[] {
  try {
    const saved = window.localStorage.getItem(CART_STORAGE_KEY);
    if (saved) return JSON.parse(saved) as CartItem[];
  } catch {
    // ignore storage access issues
  }
  return [];
}

export function loadStoredAddress(): SavedDeliveryAddress {
  try {
    const saved = window.localStorage.getItem(ADDRESS_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<SavedDeliveryAddress>;
      return {
        ...DEFAULT_SAVED_ADDRESS,
        ...parsed,
        state: parsed.state || 'Maharashtra',
      };
    }
  } catch {
    // ignore storage access issues
  }
  return DEFAULT_SAVED_ADDRESS;
}

export function saveStoredAddress(address: SavedDeliveryAddress): void {
  try {
    window.localStorage.setItem(ADDRESS_STORAGE_KEY, JSON.stringify(address));
  } catch {
    // ignore storage write issues
  }
}

interface CartContextValue {
  cartItems: CartItem[];
  cartCount: number;
  savedAddress: SavedDeliveryAddress;
  setSavedAddress: React.Dispatch<React.SetStateAction<SavedDeliveryAddress>>;
  authUser: AuthUserState | null;
  authLoading: boolean;
  userRole: UserRole;
  roleLoading: boolean;
  isAdmin: boolean;
  signInWithGoogle: (pendingCheckout?: boolean) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  addItem: (item: CartItem) => void;
  addMultipleItems: (items: CartItem[]) => void;
  updateQuantity: (id: string, delta: number) => void;
  removeItem: (id: string) => void;
  removeMultipleItems: (ids: string[]) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>(loadStoredCart);
  const [savedAddress, setSavedAddress] = useState<SavedDeliveryAddress>(loadStoredAddress);
  const [authUser, setAuthUser] = useState<AuthUserState | null>(loadStoredAuthUser);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [userRole, setUserRole] = useState<UserRole>('customer');
  const [roleLoading, setRoleLoading] = useState<boolean>(() => Boolean(loadStoredAuthUser()));
  const lastResolvedRoleUserIdRef = useRef<string | null>(null);
  const isAdmin = Boolean(authUser && !roleLoading && userRole === 'admin');

  // Resolve user role strictly via getUserRole() once per signed-in user session
  useEffect(() => {
    const uid = authUser?.id || null;
    if (!uid) {
      lastResolvedRoleUserIdRef.current = null;
      setUserRole('customer');
      setRoleLoading(false);
      return;
    }

    if (lastResolvedRoleUserIdRef.current === uid) {
      setRoleLoading(false);
      return;
    }

    let active = true;
    setRoleLoading(true);
    void getUserRole()
      .then((res) => {
        if (!active) return;
        lastResolvedRoleUserIdRef.current = uid;
        setUserRole(res.user ? res.role : 'customer');
        setRoleLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        console.error('[Auth] Unexpected error resolving role:', err);
        lastResolvedRoleUserIdRef.current = uid;
        setUserRole('customer');
        setRoleLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authUser?.id]);

  // Hydrate and subscribe to real Supabase Google OAuth session state across redirects
  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setAuthUser(null);
      setUserRole('customer');
      setRoleLoading(false);
      setAuthLoading(false);
      return;
    }

    let active = true;

    const applySessionUser = (user: User | null) => {
      if (!active) return;
      if (user) {
        const mapped = mapSupabaseUser(user);
        if (lastResolvedRoleUserIdRef.current !== mapped.id) {
          setRoleLoading(true);
        }
        setAuthUser((prev) => {
          if (
            prev &&
            prev.id === mapped.id &&
            prev.email === mapped.email &&
            prev.fullName === mapped.fullName &&
            prev.avatarUrl === mapped.avatarUrl
          ) {
            return prev;
          }
          return mapped;
        });
        try {
          window.localStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(mapped));
        } catch {
          // ignore
        }
        if (mapped.fullName) {
          setSavedAddress((prev) =>
            prev.fullName.trim() ? prev : { ...prev, fullName: mapped.fullName }
          );
        }
      } else {
        lastResolvedRoleUserIdRef.current = null;
        setUserRole('customer');
        setRoleLoading(false);
        setAuthUser(null);
        try {
          window.localStorage.removeItem(AUTH_USER_STORAGE_KEY);
        } catch {
          // ignore
        }
      }
    };

    void supabase.auth
      .getSession()
      .then(({ data }) => {
        applySessionUser(data.session?.user ?? null);
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      // Ignore background token refreshes so UI and route state never blink or reset
      if (event === 'TOKEN_REFRESHED') return;
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') {
        invalidateUserRoleCache();
      }
      applySessionUser(session?.user ?? null);
      if (active) setAuthLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // ignore
    }
  }, [cartItems]);

  useEffect(() => {
    saveStoredAddress(savedAddress);
  }, [savedAddress]);

  const signInWithGoogle = async (
    pendingCheckout = false
  ): Promise<{ error: string | null }> => {
    // Persist cart items and pending checkout intent before leaving the page for Google OAuth
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
      window.localStorage.setItem(OAUTH_SIGNIN_PENDING_KEY, '1');
      if (pendingCheckout) {
        window.localStorage.setItem(PENDING_CHECKOUT_STORAGE_KEY, '1');
        window.localStorage.removeItem(POST_AUTH_RETURN_PATH_KEY);
      } else {
        window.localStorage.removeItem(PENDING_CHECKOUT_STORAGE_KEY);
        const currentPath = window.location.pathname.toLowerCase();
        if (
          currentPath.startsWith('/admin') ||
          currentPath.startsWith('/orders') ||
          currentPath.startsWith('/track')
        ) {
          window.localStorage.setItem(POST_AUTH_RETURN_PATH_KEY, currentPath);
        } else {
          window.localStorage.removeItem(POST_AUTH_RETURN_PATH_KEY);
        }
      }
    } catch {
      // ignore
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      return {
        error:
          'Google sign-in is unavailable because Supabase environment credentials are missing.',
      };
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}`,
      },
    });

    if (error) {
      return {
        error: error.message || 'Unable to connect to Google. Please try again.',
      };
    }

    return { error: null };
  };

  const signOut = async () => {
    invalidateUserRoleCache();
    lastResolvedRoleUserIdRef.current = null;
    setUserRole('customer');
    setRoleLoading(false);
    setAuthUser(null);
    try {
      window.localStorage.removeItem(AUTH_USER_STORAGE_KEY);
      window.localStorage.removeItem(PENDING_CHECKOUT_STORAGE_KEY);
    } catch {
      // ignore
    }

    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
  };

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const addItem = (newItem: CartItem) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.id === newItem.id);
      if (existing) {
        return prev.map((i) =>
          i.id === newItem.id ? { ...i, quantity: i.quantity + newItem.quantity } : i
        );
      }
      return [...prev, newItem];
    });

    if (isPrimarySareeCartItem(newItem)) {
      void trackSareeEvent({
        sareeId: newItem.catalogId || newItem.id,
        sareeTitle: newItem.name,
        sareePrice: newItem.priceINR,
        eventType: 'add_to_bag',
        userId: authUser?.id || null,
      });
    }
  };

  const addMultipleItems = (newItems: CartItem[]) => {
    if (newItems.length === 0) return;
    setCartItems((prev) => {
      const updated = [...prev];
      for (const item of newItems) {
        const idx = updated.findIndex((i) => i.id === item.id);
        if (idx >= 0) {
          updated[idx] = {
            ...updated[idx],
            quantity: updated[idx].quantity + item.quantity,
          };
        } else {
          updated.push(item);
        }
      }
      return updated;
    });

    for (const item of newItems) {
      if (isPrimarySareeCartItem(item)) {
        void trackSareeEvent({
          sareeId: item.catalogId || item.id,
          sareeTitle: item.name,
          sareePrice: item.priceINR,
          eventType: 'add_to_bag',
          userId: authUser?.id || null,
        });
      }
    }
  };

  const updateQuantity = (id: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (id: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const removeMultipleItems = (ids: string[]) => {
    const idSet = new Set(ids);
    setCartItems((prev) => prev.filter((item) => !idSet.has(item.id)));
  };

  const clearCart = () => setCartItems([]);

  const value: CartContextValue = {
    cartItems,
    cartCount,
    savedAddress,
    setSavedAddress,
    authUser,
    authLoading,
    userRole,
    roleLoading,
    isAdmin,
    signInWithGoogle,
    signOut,
    addItem,
    addMultipleItems,
    updateQuantity,
    removeItem,
    removeMultipleItems,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
