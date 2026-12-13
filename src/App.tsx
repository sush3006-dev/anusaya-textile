import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'motion/react';
import { catalogSarees } from './data/mockData';
import type { SearchCatalogItem } from './data/searchCatalog';
import { tryTheLookByMood, type MoodSlug } from './data/tryTheLookData';
import { trackSareeEvent } from './lib/analytics/trackSareeEvent';
import type { CartItem } from './types/store';
import {
  CartProvider,
  OAUTH_SIGNIN_PENDING_KEY,
  PENDING_CHECKOUT_STORAGE_KEY,
  POST_AUTH_RETURN_PATH_KEY,
  useCart,
  WISHLIST_STORAGE_KEY,
} from './context/CartContext';
import { BrandIntro } from './components/BrandIntro';
import { Header, type NavCategory } from './components/sections/Header';
import { HeroBanner } from './components/sections/HeroBanner';
import { SixMoodsSection } from './components/sections/SixMoodsSection';

const AnalyticsAndConsent = lazy(() =>
  import('./components/AnalyticsAndConsent').then((m) => ({
    default: m.AnalyticsAndConsent,
  }))
);

const PickASilkSection = lazy(() =>
  import('./components/sections/PickASilkSection').then((m) => ({
    default: m.PickASilkSection,
  }))
);
const BridalEditSection = lazy(() =>
  import('./components/sections/BridalEditSection').then((m) => ({
    default: m.BridalEditSection,
  }))
);
const FeelTheDrapeSection = lazy(() =>
  import('./components/sections/FeelTheDrapeSection').then((m) => ({
    default: m.FeelTheDrapeSection,
  }))
);
const TryTheLookSection = lazy(() =>
  import('./components/sections/TryTheLookSection').then((m) => ({
    default: m.TryTheLookSection,
  }))
);
const OurCollectionSection = lazy(() =>
  import('./components/sections/OurCollectionSection').then((m) => ({
    default: m.OurCollectionSection,
  }))
);
const OurStorySection = lazy(() =>
  import('./components/sections/OurStorySection').then((m) => ({
    default: m.OurStorySection,
  }))
);
const ReviewsAndFooterSection = lazy(() =>
  import('./components/sections/ReviewsAndFooterSection').then((m) => ({
    default: m.ReviewsAndFooterSection,
  }))
);
const ProductDetailPage = lazy(() =>
  import('./components/pdp/ProductDetailPage').then((m) => ({
    default: m.ProductDetailPage,
  }))
);
const CheckoutLayout = lazy(() =>
  import('./components/checkout/CheckoutLayout').then((m) => ({
    default: m.CheckoutLayout,
  }))
);
const CheckoutFlow = lazy(() =>
  import('./components/checkout/CheckoutFlow').then((m) => ({
    default: m.CheckoutFlow,
  }))
);
const OrdersPortalPage = lazy(() =>
  import('./components/orders/OrdersPortalPage').then((m) => ({
    default: m.OrdersPortalPage,
  }))
);
const AdminDashboardPage = lazy(() =>
  import('./components/admin/AdminDashboardPage').then((m) => ({
    default: m.AdminDashboardPage,
  }))
);
const CartDrawer = lazy(() =>
  import('./components/overlays/CartDrawer').then((m) => ({
    default: m.CartDrawer,
  }))
);
const GoogleAuthModal = lazy(() =>
  import('./components/overlays/GoogleAuthModal').then((m) => ({
    default: m.GoogleAuthModal,
  }))
);
const AccountModal = lazy(() =>
  import('./components/overlays/StoreModals').then((m) => ({
    default: m.AccountModal,
  }))
);
const SearchModal = lazy(() =>
  import('./components/overlays/StoreModals').then((m) => ({
    default: m.SearchModal,
  }))
);
const WishlistDrawer = lazy(() =>
  import('./components/overlays/StoreModals').then((m) => ({
    default: m.WishlistDrawer,
  }))
);

const SectionShimmerFallback = ({ id }: { id?: string }) => (
  <section
    id={id}
    aria-hidden="true"
    className="w-full bg-[#F9F1E9] px-6 py-16 sm:px-10"
  >
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="mx-auto h-4 w-36 animate-pulse rounded-full bg-[#EFE4DA]" />
      <div className="mx-auto h-9 w-72 animate-pulse rounded-full bg-[#EFE4DA]" />
      <div className="grid grid-cols-1 gap-4 pt-4 sm:grid-cols-3">
        <div className="h-56 animate-pulse rounded-2xl border border-[#E4B765]/30 bg-[#FFFDF9]" />
        <div className="hidden h-56 animate-pulse rounded-2xl border border-[#E4B765]/30 bg-[#FFFDF9] sm:block" />
        <div className="hidden h-56 animate-pulse rounded-2xl border border-[#E4B765]/30 bg-[#FFFDF9] sm:block" />
      </div>
    </div>
  </section>
);

const RouteShimmerFallback = () => (
  <div
    aria-busy="true"
    className="flex min-h-screen w-full items-center justify-center bg-[#F9F1E9] px-6"
  >
    <div className="w-full max-w-md space-y-4 rounded-2xl border border-[#E4B765]/50 bg-[#FFFDF9] p-8 text-center shadow-sm">
      <div className="mx-auto h-12 w-12 animate-pulse rounded-full bg-[#EFE4DA]" />
      <div className="mx-auto h-5 w-48 animate-pulse rounded-full bg-[#EFE4DA]" />
      <div className="mx-auto h-3 w-32 animate-pulse rounded-full bg-[#EFE4DA]" />
    </div>
  </div>
);

type ActiveView =
  | { mode: 'home' }
  | { mode: 'pdp'; catalogId: string }
  | { mode: 'checkout' }
  | { mode: 'admin' }
  | {
      mode: 'orders';
      initialTab?: 'my-orders' | 'track';
      initialOrderNumber?: string;
    };

function resolveInitialViewFromLocation(): ActiveView {
  try {
    const pathname = window.location.pathname.toLowerCase();
    const params = new URLSearchParams(window.location.search);
    const orderParam = params.get('order') || '';
    if (pathname.startsWith('/admin')) {
      return { mode: 'admin' };
    }
    if (pathname.startsWith('/track')) {
      return {
        mode: 'orders',
        initialTab: 'track',
        initialOrderNumber: orderParam,
      };
    }
    if (pathname.startsWith('/orders')) {
      return {
        mode: 'orders',
        initialTab: 'my-orders',
        initialOrderNumber: orderParam,
      };
    }
  } catch {
    // fallback to home view
  }
  return { mode: 'home' };
}

function buildCartItemFromSearch(item: SearchCatalogItem): CartItem {
  return {
    id:
      item.target.type === 'pdp'
        ? `${item.target.catalogId}-default`
        : `${item.id}-default`,
    catalogId:
      item.target.type === 'pdp'
        ? item.target.catalogId
        : 'kanjivaram-devayani-maroon',
    name: item.title,
    sku: item.sku,
    weaveType: item.weave,
    shadeName: item.colors[0] || item.origin,
    priceINR: item.priceINR,
    quantity: 1,
    image: item.image,
    imageFilterClass: item.isCutout
      ? '!object-contain bg-[#F5E9DC] p-1'
      : undefined,
    fallbackGradient: item.fallbackGradient,
  };
}

function StorefrontShell() {
  const {
    cartItems,
    cartCount,
    authUser,
    authLoading,
    roleLoading,
    isAdmin,
    addItem,
    addMultipleItems,
    updateQuantity,
    removeItem,
    removeMultipleItems,
  } = useCart();

  const [view, setView] = useState<ActiveView>(resolveInitialViewFromLocation);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [activeMood, setActiveMood] = useState<MoodSlug>('wedding-edit');
  const [targetLookIndex, setTargetLookIndex] = useState(0);
  const [moodTransitionTick, setMoodTransitionTick] = useState(0);

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as string[];
    } catch {
      // ignore storage errors
    }
    return ['kanjivaram-devayani-maroon'];
  });

  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [pendingCheckoutAfterAuth, setPendingCheckoutAfterAuth] = useState(() => {
    try {
      return window.localStorage.getItem(PENDING_CHECKOUT_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [showIntro, setShowIntro] = useState(() => {
    try {
      const pathname = window.location.pathname.toLowerCase();
      const isDirectRoute =
        pathname.startsWith('/orders') ||
        pathname.startsWith('/track') ||
        pathname.startsWith('/admin');
      const returningFromOAuth =
        window.localStorage.getItem(PENDING_CHECKOUT_STORAGE_KEY) === '1' ||
        window.localStorage.getItem(OAUTH_SIGNIN_PENDING_KEY) === '1' ||
        window.location.search.includes('code=') ||
        window.location.hash.includes('access_token=');
      return !returningFromOAuth && !isDirectRoute;
    } catch {
      return true;
    }
  });
  const [heroDissolveStarted, setHeroDissolveStarted] = useState(() => {
    try {
      const pathname = window.location.pathname.toLowerCase();
      const isDirectRoute =
        pathname.startsWith('/orders') ||
        pathname.startsWith('/track') ||
        pathname.startsWith('/admin');
      return (
        isDirectRoute ||
        window.localStorage.getItem(PENDING_CHECKOUT_STORAGE_KEY) === '1' ||
        window.localStorage.getItem(OAUTH_SIGNIN_PENDING_KEY) === '1' ||
        window.location.search.includes('code=') ||
        window.location.hash.includes('access_token=')
      );
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const handlePopState = () => {
      setView(resolveInitialViewFromLocation());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // ignore
    }
  }, [wishlistIds]);

  const activeSaree = useMemo(() => {
    if (view.mode !== 'pdp') return null;
    return catalogSarees.find((s) => s.id === view.catalogId) || catalogSarees[0];
  }, [view]);

  const scrollToElement = (elementId: string) => {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        const target = document.getElementById(elementId);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  };

  const handleOpenProduct = (catalogId: string) => {
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    setView({ mode: 'pdp', catalogId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoHome = () => {
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    setView({ mode: 'home' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenOrders = (
    tab: 'my-orders' | 'track' = 'my-orders',
    orderNumber?: string
  ) => {
    setCartOpen(false);
    setSearchOpen(false);
    setWishlistOpen(false);
    setAccountOpen(false);

    if (isAdmin) {
      if (window.location.pathname !== '/admin') {
        window.history.replaceState({}, '', '/admin');
      }
      setView({ mode: 'admin' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const targetPath = tab === 'track' ? '/track' : '/orders';
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setView({
      mode: 'orders',
      initialTab: tab,
      initialOrderNumber: orderNumber,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAdmin = () => {
    if (!isAdmin) return;
    setCartOpen(false);
    setSearchOpen(false);
    setWishlistOpen(false);
    setAccountOpen(false);
    if (window.location.pathname !== '/admin') {
      window.history.pushState({}, '', '/admin');
    }
    setView({ mode: 'admin' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleProceedToCheckout = () => {
    setCartOpen(false);
    setSearchOpen(false);
    setWishlistOpen(false);

    if (!authUser) {
      setPendingCheckoutAfterAuth(true);
      try {
        window.localStorage.setItem(PENDING_CHECKOUT_STORAGE_KEY, '1');
      } catch {
        // ignore
      }
      setAuthModalOpen(true);
      return;
    }

    try {
      window.localStorage.removeItem(PENDING_CHECKOUT_STORAGE_KEY);
    } catch {
      // ignore
    }
    setPendingCheckoutAfterAuth(false);
    setView({ mode: 'checkout' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const hasRedirectedRef = useRef<string | null>(null);

  // Enforce strict two-way role routing once per auth/role resolution without flickering
  useEffect(() => {
    if (!authUser) {
      hasRedirectedRef.current = null;
      return;
    }
    if (authLoading || roleLoading) return;

    let shouldResumeCheckout = pendingCheckoutAfterAuth;
    let returnPath = '';
    let oauthJustSignedIn = false;
    try {
      if (window.localStorage.getItem(PENDING_CHECKOUT_STORAGE_KEY) === '1') {
        shouldResumeCheckout = true;
      }
      if (window.localStorage.getItem(OAUTH_SIGNIN_PENDING_KEY) === '1') {
        oauthJustSignedIn = true;
      }
      returnPath = window.localStorage.getItem(POST_AUTH_RETURN_PATH_KEY) || '';
      window.localStorage.removeItem(PENDING_CHECKOUT_STORAGE_KEY);
      window.localStorage.removeItem(POST_AUTH_RETURN_PATH_KEY);
      window.localStorage.removeItem(OAUTH_SIGNIN_PENDING_KEY);
    } catch {
      // ignore
    }

    if (
      window.location.search.includes('code=') ||
      window.location.hash.includes('access_token=')
    ) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    setAuthModalOpen(false);

    // 1. Single redirect direction for admins: role === 'admin' -> /admin
    if (isAdmin) {
      const adminRouteKey = `${authUser.id}:admin`;
      setAccountOpen(false);
      setCartOpen(false);
      setSearchOpen(false);
      setWishlistOpen(false);
      setPendingCheckoutAfterAuth(false);
      setShowIntro(false);
      setHeroDissolveStarted(true);

      if (window.location.pathname.toLowerCase() !== '/admin') {
        window.history.replaceState({}, '', '/admin');
      }
      if (view.mode !== 'admin' && hasRedirectedRef.current !== adminRouteKey) {
        hasRedirectedRef.current = adminRouteKey;
        setView({ mode: 'admin' });
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    // 2. Single redirect direction for non-admins on /admin: role !== 'admin' -> /
    const attemptedAdmin =
      view.mode === 'admin' ||
      window.location.pathname.toLowerCase().startsWith('/admin') ||
      returnPath.startsWith('/admin');

    if (attemptedAdmin) {
      const customerRouteKey = `${authUser.id}:home`;
      setPendingCheckoutAfterAuth(false);
      setShowIntro(false);
      setHeroDissolveStarted(true);
      if (window.location.pathname !== '/') {
        window.history.replaceState({}, '', '/');
      }
      if (hasRedirectedRef.current !== customerRouteKey) {
        hasRedirectedRef.current = customerRouteKey;
        setView({ mode: 'home' });
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    if (shouldResumeCheckout) {
      setPendingCheckoutAfterAuth(false);
      setShowIntro(false);
      setHeroDissolveStarted(true);
      setView({ mode: 'checkout' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (returnPath.startsWith('/orders') || returnPath.startsWith('/track')) {
      const targetTab = returnPath.startsWith('/track') ? 'track' : 'my-orders';
      setShowIntro(false);
      setHeroDissolveStarted(true);
      if (window.location.pathname !== returnPath) {
        window.history.pushState({}, '', returnPath);
      }
      setView({ mode: 'orders', initialTab: targetTab });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (oauthJustSignedIn && view.mode !== 'home') {
      window.history.replaceState({}, '', '/');
      setView({ mode: 'home' });
    }
  }, [authLoading, authUser, isAdmin, pendingCheckoutAfterAuth, roleLoading, view.mode]);

  const handleSelectNavCategory = (category: NavCategory) => {
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    setView({ mode: 'home' });
    if (category === 'Our Story') {
      setActiveCategory('Our Story');
      scrollToElement('our-story');
      return;
    }
    if (category === 'Bridal') {
      setActiveCategory('Bridal');
      scrollToElement('bridal-edit');
      return;
    }
    setActiveCategory(category);
    scrollToElement('collection-catalog');
  };

  const handleSelectWeaveCard = (category: string) => {
    setActiveCategory(category);
    scrollToElement('collection-catalog');
  };

  const handleSelectMood = (slug: MoodSlug) => {
    setActiveMood(slug);
    setTargetLookIndex(0);
    setMoodTransitionTick((tick) => tick + 1);
    scrollToElement('try-the-look');
  };

  const handleInlineSwitchMood = (slug: MoodSlug) => {
    setActiveMood(slug);
    setTargetLookIndex(0);
    setMoodTransitionTick((tick) => tick + 1);
  };

  const handleTryLookFromCatalog = (moodSlug: MoodSlug, lookIndex: number) => {
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    setView({ mode: 'home' });
    setActiveMood(moodSlug);
    setTargetLookIndex(lookIndex);
    setMoodTransitionTick((tick) => tick + 1);
    scrollToElement('try-the-look');

    const look = tryTheLookByMood[moodSlug]?.[lookIndex];
    if (look) {
      const sareeSpot = look.hotspots.find((h) => h.number === 1) || look.hotspots[0];
      void trackSareeEvent({
        sareeId: look.id,
        sareeTitle: look.title,
        sareePrice: sareeSpot?.price ?? null,
        eventType: 'view_saree',
        userId: authUser?.id || null,
      });
    }
  };

  const handleAddToCart = (newItem: CartItem, goToCheckout = false) => {
    addItem(newItem);
    if (goToCheckout) {
      handleProceedToCheckout();
    } else {
      setCartOpen(true);
    }
  };

  const handleAddMultipleToCart = (newItems: CartItem[], openDrawer = false) => {
    addMultipleItems(newItems);
    if (openDrawer) {
      setCartOpen(true);
    }
  };

  const handleBuyNowItem = (item: CartItem) => {
    addItem(item);
    handleProceedToCheckout();
  };

  const handleToggleWishlist = (catalogId: string) => {
    setWishlistIds((prev) =>
      prev.includes(catalogId)
        ? prev.filter((id) => id !== catalogId)
        : [...prev, catalogId]
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {showIntro && (
          <BrandIntro
            onDissolveStart={() => setHeroDissolveStarted(true)}
            onComplete={() => {
              setHeroDissolveStarted(true);
              setShowIntro(false);
            }}
          />
        )}
      </AnimatePresence>

      {view.mode === 'admin' ? (
        <Suspense fallback={<RouteShimmerFallback />}>
          <AdminDashboardPage onBackHome={handleGoHome} />
        </Suspense>
      ) : view.mode === 'checkout' ? (
        <Suspense fallback={<RouteShimmerFallback />}>
          <CheckoutLayout onBackHome={handleGoHome}>
            <CheckoutFlow
              onBackHome={handleGoHome}
              onTrackOrder={(orderNumber) =>
                handleOpenOrders('my-orders', orderNumber)
              }
            />
          </CheckoutLayout>
        </Suspense>
      ) : (
        <div className="min-h-screen flex flex-col overflow-x-clip pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0 bg-[#FBF4EC] text-[#2B1014]">
          <Header
            activeCategory={activeCategory}
            cartCount={cartCount}
            wishlistCount={wishlistIds.length}
            forceSolid={view.mode !== 'home'}
            onLogoClick={handleGoHome}
            onSelectCategory={handleSelectNavCategory}
            onOpenSearch={() => setSearchOpen(true)}
            onOpenWishlist={() => setWishlistOpen(true)}
            onOpenCart={() => setCartOpen(true)}
            onOpenAccount={() => {
              if (isAdmin) {
                handleOpenAdmin();
              } else {
                setAccountOpen(true);
              }
            }}
            onOpenOrders={isAdmin ? undefined : handleOpenOrders}
            onOpenAdmin={isAdmin ? handleOpenAdmin : undefined}
          />

          <main className="flex-1">
            {view.mode === 'orders' ? (
              <Suspense fallback={<RouteShimmerFallback />}>
                <OrdersPortalPage
                  initialTab={view.initialTab}
                  initialOrderNumber={view.initialOrderNumber}
                  onBackHome={handleGoHome}
                  onTabChange={(tab) => {
                    const targetPath = tab === 'track' ? '/track' : '/orders';
                    if (window.location.pathname !== targetPath) {
                      window.history.pushState({}, '', targetPath);
                    }
                  }}
                  onReorderItems={(items) => handleAddMultipleToCart(items, true)}
                  onRedirectAdmin={() => {
                    if (window.location.pathname !== '/admin') {
                      window.history.replaceState({}, '', '/admin');
                    }
                    setView({ mode: 'admin' });
                  }}
                />
              </Suspense>
            ) : view.mode === 'pdp' && activeSaree ? (
              <Suspense fallback={<RouteShimmerFallback />}>
                <ProductDetailPage
                  saree={activeSaree}
                  wishlistIds={wishlistIds}
                  onBackHome={handleGoHome}
                  onSelectRelated={handleOpenProduct}
                  onAddToCart={handleAddToCart}
                  onToggleWishlist={handleToggleWishlist}
                />
              </Suspense>
            ) : (
              <>
                <HeroBanner
                  introDissolving={heroDissolveStarted}
                  onExploreClick={() => scrollToElement('collection-catalog')}
                  onWatchDrapeClick={() => scrollToElement('feel-the-drape')}
                />

                <SixMoodsSection
                  activeMoodSlug={activeMood}
                  onSelectMood={handleSelectMood}
                  onSelectMoodCategory={handleSelectWeaveCard}
                />

                <div className="atelier-cv-section">
                  <Suspense fallback={<SectionShimmerFallback id="try-the-look" />}>
                    <TryTheLookSection
                      activeMood={activeMood}
                      initialLookIndex={targetLookIndex}
                      transitionTick={moodTransitionTick}
                      cartItems={cartItems}
                      onSelectMood={handleInlineSwitchMood}
                      onAddItemsToCart={handleAddMultipleToCart}
                      onRemoveItemsFromCart={removeMultipleItems}
                      onOpenCart={() => setCartOpen(true)}
                      onChangeMoodClick={() => scrollToElement('six-moods')}
                    />
                  </Suspense>
                </div>

                <div className="atelier-cv-section">
                  <Suspense fallback={<SectionShimmerFallback id="pick-a-silk" />}>
                    <PickASilkSection
                      cartItems={cartItems}
                      wishlistIds={wishlistIds}
                      onSelectSilkCard={handleTryLookFromCatalog}
                      onToggleWishlist={handleToggleWishlist}
                      onAddItemsToCart={handleAddMultipleToCart}
                      onRemoveItemsFromCart={removeMultipleItems}
                    />
                  </Suspense>
                </div>

                <div className="atelier-cv-section">
                  <Suspense fallback={<SectionShimmerFallback id="feel-the-drape" />}>
                    <FeelTheDrapeSection onSelectSilkCard={handleTryLookFromCatalog} />
                  </Suspense>
                </div>

                <div className="atelier-cv-section">
                  <Suspense fallback={<SectionShimmerFallback id="collection-catalog" />}>
                    <OurCollectionSection
                      activeCategory={activeCategory}
                      cartItems={cartItems}
                      wishlistIds={wishlistIds}
                      onTryLook={handleTryLookFromCatalog}
                      onToggleWishlist={handleToggleWishlist}
                      onAddItemsToCart={handleAddMultipleToCart}
                      onRemoveItemsFromCart={removeMultipleItems}
                      onBuyNow={handleBuyNowItem}
                    />
                  </Suspense>
                </div>

                <div className="atelier-cv-section">
                  <Suspense fallback={<SectionShimmerFallback id="our-story" />}>
                    <OurStorySection
                      onExploreCollection={() => scrollToElement('collection-catalog')}
                    />
                  </Suspense>
                </div>

                <div className="atelier-cv-section">
                  <Suspense fallback={<SectionShimmerFallback id="bridal-edit" />}>
                    <BridalEditSection
                      onTryLook={handleTryLookFromCatalog}
                      onAddToCart={(item, openDrawer) => handleAddToCart(item, Boolean(openDrawer && false))}
                      onBuyNow={handleBuyNowItem}
                    />
                  </Suspense>
                </div>
              </>
            )}

            <div className="atelier-cv-section">
              <Suspense fallback={<SectionShimmerFallback />}>
                <ReviewsAndFooterSection
                  onSelectCategory={handleSelectNavCategory}
                  onOpenOrders={isAdmin ? undefined : handleOpenOrders}
                  onOpenAdmin={isAdmin ? handleOpenAdmin : undefined}
                />
              </Suspense>
            </div>
          </main>
        </div>
      )}

      <Suspense fallback={null}>
        {cartOpen && (
          <CartDrawer
            isOpen={cartOpen}
            items={cartItems}
            onClose={() => setCartOpen(false)}
            onUpdateQuantity={updateQuantity}
            onRemoveItem={removeItem}
            onProceedToBuy={handleProceedToCheckout}
          />
        )}

        {searchOpen && (
          <SearchModal
            isOpen={searchOpen}
            cartItems={cartItems}
            onClose={() => setSearchOpen(false)}
            onSelectProduct={handleOpenProduct}
            onSelectLook={handleTryLookFromCatalog}
            onAddToBag={(item) => handleAddToCart(buildCartItemFromSearch(item), false)}
            onBuyNow={(item) => handleBuyNowItem(buildCartItemFromSearch(item))}
          />
        )}

        {wishlistOpen && (
          <WishlistDrawer
            isOpen={wishlistOpen}
            wishlistIds={wishlistIds}
            onClose={() => setWishlistOpen(false)}
            onRemove={handleToggleWishlist}
            onSelectProduct={handleOpenProduct}
            onTryLook={handleTryLookFromCatalog}
          />
        )}

        {accountOpen && (
          <AccountModal
            isOpen={accountOpen}
            onClose={() => setAccountOpen(false)}
            onProceedToCheckout={handleProceedToCheckout}
            onOpenOrders={isAdmin ? undefined : handleOpenOrders}
            onOpenAdmin={isAdmin ? handleOpenAdmin : undefined}
          />
        )}

        {authModalOpen && (
          <GoogleAuthModal
            isOpen={authModalOpen}
            pendingCheckout={pendingCheckoutAfterAuth}
            onClose={() => {
              setAuthModalOpen(false);
              setPendingCheckoutAfterAuth(false);
              try {
                window.localStorage.removeItem(PENDING_CHECKOUT_STORAGE_KEY);
              } catch {
                // ignore
              }
            }}
          />
        )}
      </Suspense>

      <Suspense fallback={null}>
        <AnalyticsAndConsent disabled={view.mode === 'admin'} />
      </Suspense>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <CartProvider>
      <StorefrontShell />
    </CartProvider>
  );
}
