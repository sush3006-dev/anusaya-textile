import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Lock,
  LogOut,
  RefreshCw,
  Search,
} from 'lucide-react';
import { formatINR } from '../../data/mockData';
import { useCart } from '../../context/CartContext';
import {
  adminUpdateOrderStatus,
  computeAdminKpis,
  fetchAdminOrders,
  fetchAdminPatronGenderMix,
  fetchAdminSareeEvents,
  type AdminStatusUpdateInput,
  type PatronGenderMixSummary,
  type SareeEventRecord,
} from '../../lib/orders/adminService';
import {
  normalizeOrderStatus,
  type CustomerOrderRecord,
} from '../../lib/orders/ordersService';
import { GoogleMarkIcon } from '../overlays/GoogleAuthModal';
import { AdminInsightsRow } from './AdminInsightsRow';
import { AdminKpiGrid } from './AdminKpiGrid';
import { AdminOrderCard } from './AdminOrderCard';

interface AdminErrorBoundaryState {
  hasError: boolean;
}

class AdminErrorBoundary extends React.Component<
  { children: React.ReactNode; onSignOut: () => void },
  AdminErrorBoundaryState
> {
  state: AdminErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): AdminErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('[Admin] Render error caught by boundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto mt-8 max-w-lg rounded-2xl border-2 border-[#C9963B]/65 bg-[#FFFDF9] p-6 sm:p-8 text-center shadow-sm">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#8F1922]/30 bg-[#FEF2F2] text-[#8F1922]">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h2 className="mt-3 font-serif text-2xl font-medium text-[#3E0711]">
            Unable to display dashboard right now
          </h2>
          <p className="mt-2 font-sans text-xs leading-relaxed text-[#5C4D46]">
            An unexpected data format occurred while rendering orders. You can reload the dashboard or sign out safely.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => this.setState({ hasError: false })}
              className="inline-flex min-h-[42px] items-center justify-center rounded-full bg-[#3E0711] px-6 font-sans text-xs font-semibold text-[#F9F1E9] hover:bg-[#520a18] cursor-pointer"
            >
              Try Again
            </button>
            <button
              type="button"
              onClick={this.props.onSignOut}
              className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-[#C9963B]/70 bg-[#F9F1E9] px-5 font-sans text-xs font-semibold text-[#3E0711] hover:bg-[#EFE4DA] cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

interface AdminDashboardPageProps {
  onBackHome: () => void;
}

type AdminWorkspaceTab = 'orders' | 'insights';
type AdminFilterTab = 'all' | 'to_pack' | 'shipped' | 'delivered' | 'cancelled';

const ORDER_FILTER_TABS: Array<{
  value: AdminFilterTab;
  label: string;
}> = [
  { value: 'all', label: 'All' },
  { value: 'to_pack', label: 'To Pack' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  onBackHome,
}) => {
  const { authUser, authLoading, roleLoading, isAdmin, signInWithGoogle, signOut } =
    useCart();

  const [logoFailed, setLogoFailed] = useState(false);

  const [orders, setOrders] = useState<CustomerOrderRecord[]>([]);
  const [sareeEvents, setSareeEvents] = useState<SareeEventRecord[]>([]);
  const [genderMix, setGenderMix] = useState<PatronGenderMixSummary>({
    femaleCount: 0,
    maleCount: 0,
    otherCount: 0,
    voluntaryTotal: 0,
  });
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);

  const [activeWorkspaceTab, setActiveWorkspaceTab] =
    useState<AdminWorkspaceTab>('orders');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<AdminFilterTab>('all');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [connectingGoogle, setConnectingGoogle] = useState(false);
  const [googleAuthError, setGoogleAuthError] = useState<string | null>(null);

  const hasRedirectedNonAdminRef = useRef<string | null>(null);

  // Reset cached admin data when signed out
  useEffect(() => {
    if (!authUser) {
      hasRedirectedNonAdminRef.current = null;
      setOrders([]);
      setSareeEvents([]);
      setGenderMix({
        femaleCount: 0,
        maleCount: 0,
        otherCount: 0,
        voluntaryTotal: 0,
      });
    }
  }, [authUser]);

  // Strict customer redirect guard: signed-in non-admins redirect once to /
  useEffect(() => {
    if (authLoading || roleLoading || !authUser) return;
    if (!isAdmin && hasRedirectedNonAdminRef.current !== authUser.id) {
      hasRedirectedNonAdminRef.current = authUser.id;
      if (window.location.pathname.toLowerCase() !== '/') {
        window.history.replaceState({}, '', '/');
      }
      onBackHome();
    }
  }, [authLoading, authUser, isAdmin, onBackHome, roleLoading]);

  const loadOrders = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingOrders(true);
    setOrdersError(null);
    try {
      const [ordersRes, eventsRes, genderRes] = await Promise.all([
        fetchAdminOrders(),
        fetchAdminSareeEvents(),
        fetchAdminPatronGenderMix(),
      ]);
      if (!ordersRes.ok) {
        setOrdersError(ordersRes.error || 'Unable to load orders.');
      } else {
        setOrders(Array.isArray(ordersRes.orders) ? ordersRes.orders : []);
      }
      if (eventsRes.ok) {
        setSareeEvents(Array.isArray(eventsRes.events) ? eventsRes.events : []);
      }
      setGenderMix(
        genderRes ?? {
          femaleCount: 0,
          maleCount: 0,
          otherCount: 0,
          voluntaryTotal: 0,
        }
      );
    } catch (err) {
      console.error('[Admin] Unexpected dashboard loading failure:', err);
      setOrdersError('Unable to load orders right now. Please try again.');
    } finally {
      setLoadingOrders(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin) return;
    void loadOrders();
  }, [isAdmin, loadOrders]);

  const handleGoogleSignIn = async () => {
    if (connectingGoogle) return;
    setConnectingGoogle(true);
    setGoogleAuthError(null);
    const { error } = await signInWithGoogle(false);
    if (error) {
      setGoogleAuthError(error);
      setConnectingGoogle(false);
    }
  };

  const handleStatusUpdate = async (
    input: AdminStatusUpdateInput
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!isAdmin) {
      return { ok: false, error: 'Restricted to store owners.' };
    }

    const res = await adminUpdateOrderStatus(input);
    if (!res.ok) {
      return { ok: false, error: res.error };
    }

    if (res.updatedOrder) {
      const updated = res.updatedOrder;
      setOrders((prev) =>
        prev.map((row) => (row.id === updated.id ? updated : row))
      );
      setToastMessage(
        `Order ${updated.order_number} updated — customer /track timeline & AWB are now live.`
      );
    } else {
      setToastMessage(
        'Order stage updated — customer /track timeline is now live.'
      );
      void loadOrders();
    }

    return { ok: true };
  };

  const kpis = useMemo(() => computeAdminKpis(orders), [orders]);

  const tabCounts = useMemo(() => {
    const counts: Record<AdminFilterTab, number> = {
      all: 0,
      to_pack: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
    };
    for (const order of orders) {
      counts.all += 1;
      const st = normalizeOrderStatus(order.order_status);
      if (st === 'confirmed' || st === 'quality_check' || st === 'packed') {
        counts.to_pack += 1;
      } else if (st === 'shipped') {
        counts.shipped += 1;
      } else if (st === 'delivered') {
        counts.delivered += 1;
      } else if (st === 'cancelled') {
        counts.cancelled += 1;
      }
    }
    return counts;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      const normStatus = normalizeOrderStatus(order.order_status);
      if (statusFilter === 'to_pack') {
        if (
          normStatus !== 'confirmed' &&
          normStatus !== 'quality_check' &&
          normStatus !== 'packed'
        ) {
          return false;
        }
      } else if (statusFilter !== 'all' && normStatus !== statusFilter) {
        return false;
      }

      if (!q) return true;
      const phone = (
        order.customer_phone ||
        order.shipping_address?.phone ||
        ''
      ).toLowerCase();
      return (
        order.order_number.toLowerCase().includes(q) ||
        order.customer_name.toLowerCase().includes(q) ||
        phone.includes(q)
      );
    });
  }, [orders, searchQuery, statusFilter]);

  const brandEmblem = !logoFailed ? (
    <img
      src="/images/anusaya-logo.png"
      alt="अनुसया टेक्सटाईल"
      onError={() => setLogoFailed(true)}
      className="h-full w-full rounded-full object-cover"
    />
  ) : (
    <span
      style={{ fontFamily: "'Amita', serif" }}
      className="text-xl font-bold text-[#E4B765]"
    >
      अ
    </span>
  );

  return (
    <div className="min-h-screen flex flex-col bg-atelier-ledger text-[#2B080E]">
      {/* Dedicated Standalone Admin Header */}
      <header className="sticky top-0 z-40 border-b border-[#E4B765]/25 bg-[#3E0711] text-[#F9F1E9] shadow-[0_6px_22px_rgba(43,8,14,0.18)]">
        <div className="mx-auto flex min-h-[84px] max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-4">
            {!isAdmin ? (
              <button
                type="button"
                onClick={onBackHome}
                className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border-[1.5px] border-[#E4B765]/75 bg-[#2B080E] ring-2 ring-[#E4B765]/15 transition-colors hover:border-[#E4B765] cursor-pointer"
                aria-label="Return to storefront"
              >
                {brandEmblem}
              </button>
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border-[1.5px] border-[#E4B765]/75 bg-[#2B080E] ring-2 ring-[#E4B765]/15">
                {brandEmblem}
              </div>
            )}

            <div className="flex min-w-0 flex-col justify-center">
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  style={{ fontFamily: "'Amita', serif" }}
                  className="py-0.5 text-xl sm:text-[26px] font-bold leading-tight text-[#E4B765] whitespace-nowrap"
                >
                  अनुसया टेक्सटाईल
                </span>
                <span className="inline-flex shrink-0 items-center rounded-full border border-[#E4B765]/45 bg-[#E4B765]/10 px-2.5 py-0.5 font-sans text-[10px] font-semibold uppercase tracking-[0.14em] leading-none text-[#E4B765]">
                  OWNER ADMIN
                </span>
              </div>
              <p className="mt-1 truncate font-sans text-[11px] uppercase tracking-[0.16em] leading-snug text-[#F9F1E9]/80">
                PANVEL FLAGSHIP STORE, MAHARASHTRA
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5 self-center">
            {!isAdmin && (
              <button
                type="button"
                onClick={onBackHome}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E4B765]/45 bg-[#2B080E]/50 px-4 py-2 font-sans text-xs font-medium tracking-wide text-[#F9F1E9] transition hover:border-[#E4B765] hover:bg-[#E4B765]/10 whitespace-nowrap cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5 shrink-0 text-[#E4B765]" />
                <span className="hidden sm:inline">Back to Storefront</span>
                <span className="sm:hidden">Store</span>
              </button>
            )}

            {authUser && (
              <button
                type="button"
                onClick={() => void signOut()}
                className="inline-flex items-center gap-2 rounded-full border border-[#E4B765]/45 px-4 py-2 font-sans text-xs font-medium tracking-wide text-[#E4B765] transition hover:bg-[#E4B765]/10 whitespace-nowrap cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5 shrink-0" />
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 border-t border-[rgba(201,150,59,0.25)] px-4 py-7 sm:border-x sm:border-[rgba(201,150,59,0.25)] sm:px-6 lg:px-8">
        {/* Subtle Architectural Top Ruled Accent */}
        <div
          aria-hidden="true"
          className="mb-6 flex items-center gap-3"
        >
          <span className="h-px flex-1 bg-[rgba(201,150,59,0.25)]" />
          <span className="h-1.5 w-1.5 rotate-45 bg-[#C9963B]/60" />
          <span className="h-px flex-1 bg-[rgba(201,150,59,0.25)]" />
        </div>
        <AdminErrorBoundary onSignOut={() => void signOut()}>
        {authLoading || roleLoading ? (
          <div className="mx-auto mt-10 flex max-w-md flex-col items-center justify-center rounded-2xl border border-[#C9963B]/45 bg-[#FFFDF9] p-10 text-center shadow-sm">
            <Loader2 className="h-8 w-8 animate-spin text-[#C9963B]" />
            <p className="mt-3 font-sans text-xs font-medium text-[#5C4D46]">
              Verifying owner permissions...
            </p>
          </div>
        ) : !authUser ? (
          <div className="mx-auto mt-6 max-w-md rounded-2xl border-2 border-[#C9963B]/65 bg-[#FFFDF9] p-6 sm:p-8 text-center shadow-[0_20px_50px_-16px_rgba(43,8,14,0.14)]">
            <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full border border-[#E4B765] bg-[#3E0711] text-[#E4B765]">
              <Lock className="h-6 w-6" />
            </div>

            <p className="mt-4 font-sans text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#9A702C]">
              ANUSAYA TEXTILE · PANVEL FLAGSHIP
            </p>
            <h1 className="mt-1.5 font-serif text-3xl font-medium text-[#3E0711]">
              Owner Sign-In
            </h1>
            <p className="mt-2 font-sans text-xs leading-relaxed text-[#5C4D46]">
              Sign in with your authorized Google owner account to manage orders and live shipment tracking.
            </p>

            {googleAuthError && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-xl border border-[#8F1922]/30 bg-[#FEF2F2] px-3 py-2 text-left text-xs text-[#8F1922]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{googleAuthError}</span>
              </div>
            )}

            <div className="mt-6 space-y-3">
              <button
                type="button"
                disabled={connectingGoogle}
                onClick={() => void handleGoogleSignIn()}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-3 rounded-full border border-[#C9963B] bg-[#3E0711] px-6 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#F9F1E9] shadow-md transition-colors hover:bg-[#520a18] disabled:opacity-75 cursor-pointer"
              >
                {connectingGoogle ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-[#E4B765]" />
                    <span>Connecting to Google...</span>
                  </>
                ) : (
                  <>
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white shadow-xs">
                      <GoogleMarkIcon className="h-4 w-4" />
                    </span>
                    <span>Continue with Google</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onBackHome}
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-full border border-[#3E0711]/30 px-5 font-sans text-xs font-semibold uppercase tracking-[0.12em] text-[#3E0711] hover:bg-[#EFE4DA] cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Storefront</span>
              </button>
            </div>
          </div>
        ) : !isAdmin ? (
          <div className="mx-auto mt-10 flex max-w-md flex-col items-center justify-center rounded-2xl border border-[#C9963B]/45 bg-[#FFFDF9] p-10 text-center shadow-sm">
            <Loader2 className="h-8 w-8 animate-spin text-[#C9963B]" />
            <p className="mt-3 font-serif text-xl font-medium text-[#3E0711]">
              Redirecting to Storefront
            </p>
            <p className="mt-1 font-sans text-xs text-[#5C4D46]">
              Returning to your customer storefront...
            </p>
          </div>
        ) : (
          /* Royal Boutique Two-Tab Store Owner Workspace */
          <div className="space-y-6">
            {/* Signature Deep Maroon Command Header Card */}
            <section
              aria-label="Panvel Flagship Command Header"
              className="rounded-2xl border border-[#E4B765]/50 bg-gradient-to-br from-[#3E0711] via-[#34050D] to-[#260409] p-5 sm:p-7 text-[#F9F1E9] ring-1 ring-inset ring-[#E4B765]/20 shadow-[0_14px_36px_-12px_rgba(43,8,14,0.35)]"
            >
              <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="space-y-2">
                  <p className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#E4B765]">
                    अनुसया टेक्सटाईल · Panvel, Maharashtra
                  </p>
                  <h1 className="font-serif text-2xl sm:text-3xl font-medium tracking-tight text-[#F9F1E9]">
                    Namaste, Panvel Flagship Atelier
                  </h1>

                  {/* Quick Store Pulse Summary Pills */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="tabular-price inline-flex items-center gap-1.5 rounded-full border border-[#E4B765]/40 bg-[#2B080E]/75 px-3 py-1 font-sans text-xs font-medium text-[#F9F1E9]">
                      <span className="text-[#E4B765] font-semibold">To Pack:</span>
                      <span>{tabCounts.to_pack}</span>
                    </span>
                    <span className="tabular-price inline-flex items-center gap-1.5 rounded-full border border-[#E4B765]/40 bg-[#2B080E]/75 px-3 py-1 font-sans text-xs font-medium text-[#F9F1E9]">
                      <span className="text-[#E4B765] font-semibold">Confirmed Sales:</span>
                      <span>{formatINR(kpis.confirmedSalesINR)}</span>
                    </span>
                    <span className="tabular-price inline-flex items-center gap-1.5 rounded-full border border-[#E4B765]/40 bg-[#2B080E]/75 px-3 py-1 font-sans text-xs font-medium text-[#F9F1E9]">
                      <span className="text-[#E4B765] font-semibold">Delivered:</span>
                      <span>{tabCounts.delivered}</span>
                    </span>
                  </div>
                </div>

                {/* Tab Pill Switcher & Refresh */}
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                  <div
                    role="tablist"
                    aria-label="Admin workspace sections"
                    className="grid grid-cols-2 gap-1.5 rounded-full border border-[#E4B765]/35 bg-[#2B080E]/85 p-1 sm:inline-flex"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeWorkspaceTab === 'orders'}
                      onClick={() => setActiveWorkspaceTab('orders')}
                      className={`inline-flex min-h-[40px] items-center justify-center rounded-full px-4 sm:px-5 font-sans text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                        activeWorkspaceTab === 'orders'
                          ? 'bg-[#E4B765] text-[#2B080E] shadow-sm'
                          : 'text-[#F9F1E9]/85 hover:text-[#E4B765]'
                      }`}
                    >
                      Orders &amp; Dispatch
                    </button>

                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeWorkspaceTab === 'insights'}
                      onClick={() => setActiveWorkspaceTab('insights')}
                      className={`inline-flex min-h-[40px] items-center justify-center rounded-full px-4 sm:px-5 font-sans text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                        activeWorkspaceTab === 'insights'
                          ? 'bg-[#E4B765] text-[#2B080E] shadow-sm'
                          : 'text-[#F9F1E9]/85 hover:text-[#E4B765]'
                      }`}
                    >
                      Best Sellers &amp; Offers
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={loadingOrders}
                    onClick={() => void loadOrders()}
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 self-start sm:self-auto rounded-full border border-[#E4B765]/45 bg-[#2B080E]/60 px-4 font-sans text-xs font-medium text-[#E4B765] transition hover:bg-[#E4B765]/15 disabled:opacity-50 cursor-pointer whitespace-nowrap"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${loadingOrders ? 'animate-spin' : ''}`}
                    />
                    <span>Refresh</span>
                  </button>
                </div>
              </div>
            </section>

            {toastMessage && (
              <div
                role="status"
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#E4B765]/65 bg-[#FFFDF9] px-4 py-3 text-xs shadow-sm"
              >
                <div className="flex items-center gap-2.5 text-[#3E0711]">
                  <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-[#166534]" />
                  <span className="font-medium">{toastMessage}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setToastMessage(null)}
                  className="font-semibold text-[#9A702C] hover:text-[#3E0711] cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}

            {ordersError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-[#8F1922]/30 bg-[#FEF2F2] p-4 text-xs text-[#8F1922]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{ordersError}</span>
              </div>
            )}

            {activeWorkspaceTab === 'orders' ? (
              <div className="space-y-6">
                {/* 1. Three Big Plain-Language Summary Boxes */}
                <AdminKpiGrid kpis={kpis} />

                {/* 2. Clean 7-Day Sales Bar Chart */}
                <AdminInsightsRow orders={orders} viewMode="sales" />

                {/* 3. Simple Search & 5 Filter Pills */}
                <div className="flex flex-col gap-3 rounded-2xl border border-[#E4B765]/60 bg-gradient-to-b from-[#FFFDF9] to-[#FAF4EC] p-4 ring-1 ring-inset ring-[#E4B765]/20 shadow-[0_10px_30px_-12px_rgba(62,7,17,0.12)] sm:flex-row sm:items-center sm:justify-between sm:p-5">
                  <div className="relative flex-1 max-w-md">
                    <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9A702C]" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search order #, customer name, or phone..."
                      className="min-h-[42px] w-full rounded-full border border-[#E4B765]/55 bg-white pl-10 pr-4 text-xs text-[#2B080E] focus:border-[#3E0711] focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {ORDER_FILTER_TABS.map((tab) => {
                      const active = statusFilter === tab.value;
                      const count = tabCounts[tab.value];
                      return (
                        <button
                          key={tab.value}
                          type="button"
                          onClick={() => setStatusFilter(tab.value)}
                          className={`inline-flex min-h-[36px] items-center gap-2 rounded-full border px-4 font-sans text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'border-[#3E0711] bg-[#3E0711] text-[#F9F1E9]'
                              : 'border-[#E4B765]/55 bg-white text-[#3E0711] hover:bg-[#F5E9DC]'
                          }`}
                        >
                          <span>{tab.label}</span>
                          <span
                            className={`tabular-price rounded-full px-1.5 py-0.5 text-[10px] leading-none ${
                              active
                                ? 'bg-[#E4B765]/25 text-[#E4B765]'
                                : 'bg-[#F5E9DC] text-[#3E0711]'
                            }`}
                          >
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 4. Order Fulfillment Cards */}
                {loadingOrders && orders.length === 0 ? (
                  <div className="flex items-center justify-center rounded-2xl border border-[#E4B765]/55 bg-[#FFFDF9] py-16">
                    <Loader2 className="h-7 w-7 animate-spin text-[#C9963B]" />
                  </div>
                ) : filteredOrders.length === 0 ? (
                  <div className="rounded-2xl border border-[#E4B765]/55 bg-[#FFFDF9] py-14 text-center">
                    <p className="font-serif text-2xl text-[#3E0711]">
                      No orders in this filter
                    </p>
                    <p className="mt-1 font-sans text-xs text-[#6E5A5D]">
                      Switch tabs above or clear search text to see other orders.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredOrders.map((order) => (
                      <AdminOrderCard
                        key={order.id}
                        order={order}
                        onUpdateStatus={handleStatusUpdate}
                      />
                    ))}
                  </div>
                )}
              </div>
            ) : (
              /* TAB 2: BEST SELLERS & OFFERS */
              <AdminInsightsRow
                orders={orders}
                sareeEvents={sareeEvents}
                genderMix={genderMix}
                viewMode="best-sellers"
              />
            )}
          </div>
        )}
        </AdminErrorBoundary>
      </main>

      <footer className="border-t border-[rgba(201,150,59,0.25)] bg-[#F9F1E9]/90 py-4 px-4 text-center backdrop-blur-[1px]">
        <p className="font-sans text-xs text-[#6E5A5D]">
          © {new Date().getFullYear()} Anusaya Textile · Panvel Flagship Store Operations
        </p>
      </footer>
    </div>
  );
};
