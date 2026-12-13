import { useEffect, useMemo, useRef, useState } from 'react';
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
import { AnalyticsAndConsent } from './components/AnalyticsAndConsent';
import { Header, type NavCategory } from './components/sections/Header';
import { HeroBanner } from './components/sections/HeroBanner';
import { SixMoodsSection } from './components/sections/SixMoodsSection';
import { PickASilkSection } from './components/sections/PickASilkSection';
import { BridalEditSection } from './components/sections/BridalEditSection';
import { FeelTheDrapeSection } from './components/sections/FeelTheDrapeSection';
import { TryTheLookSection } from './components/sections/TryTheLookSection';
import { OurCollectionSection } from './components/sections/OurCollectionSection';
import { OurStorySection } from './components/sections/OurStorySection';
import { ReviewsAndFooterSection } from './components/sections/ReviewsAndFooterSection';
import { ProductDetailPage } from './components/pdp/ProductDetailPage';
import { CheckoutLayout } from './components/checkout/CheckoutLayout';
import { CheckoutFlow } from './components/checkout/CheckoutFlow';
import { OrdersPortalPage } from './components/orders/OrdersPortalPage';
import { AdminDashboardPage } from './components/admin/AdminDashboardPage';
import { CartDrawer } from './components/overlays/CartDrawer';
import { GoogleAuthModal } from './components/overlays/GoogleAuthModal';
import {
  AccountModal,
  SearchModal,
  WishlistDrawer,
} from './components/overlays/StoreModals';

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
        <AdminDashboardPage onBackHome={handleGoHome} />
      ) : view.mode === 'checkout' ? (
        <CheckoutLayout onBackHome={handleGoHome}>
          <CheckoutFlow
            onBackHome={handleGoHome}
            onTrackOrder={(orderNumber) =>
              handleOpenOrders('my-orders', orderNumber)
            }
          />
        </CheckoutLayout>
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
            ) : view.mode === 'pdp' && activeSaree ? (
              <ProductDetailPage
                saree={activeSaree}
                wishlistIds={wishlistIds}
                onBackHome={handleGoHome}
                onSelectRelated={handleOpenProduct}
                onAddToCart={handleAddToCart}
                onToggleWishlist={handleToggleWishlist}
              />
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

                <PickASilkSection
                  cartItems={cartItems}
                  wishlistIds={wishlistIds}
                  onSelectSilkCard={handleTryLookFromCatalog}
                  onToggleWishlist={handleToggleWishlist}
                  onAddItemsToCart={handleAddMultipleToCart}
                  onRemoveItemsFromCart={removeMultipleItems}
                />

                <FeelTheDrapeSection onSelectSilkCard={handleTryLookFromCatalog} />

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

                <OurStorySection
                  onExploreCollection={() => scrollToElement('collection-catalog')}
                />

                <BridalEditSection
                  onTryLook={handleTryLookFromCatalog}
                  onAddToCart={(item, openDrawer) => handleAddToCart(item, Boolean(openDrawer && false))}
                  onBuyNow={handleBuyNowItem}
                />
              </>
            )}

            <ReviewsAndFooterSection
              onSelectCategory={handleSelectNavCategory}
              onOpenOrders={isAdmin ? undefined : handleOpenOrders}
              onOpenAdmin={isAdmin ? handleOpenAdmin : undefined}
            />
          </main>
        </div>
      )}

      <CartDrawer
          isOpen={cartOpen}
          items={cartItems}
          onClose={() => setCartOpen(false)}
          onUpdateQuantity={updateQuantity}
          onRemoveItem={removeItem}
          onProceedToBuy={handleProceedToCheckout}
        />

        <SearchModal
          isOpen={searchOpen}
          cartItems={cartItems}
          onClose={() => setSearchOpen(false)}
          onSelectProduct={handleOpenProduct}
          onSelectLook={handleTryLookFromCatalog}
          onAddToBag={(item) => handleAddToCart(buildCartItemFromSearch(item), false)}
          onBuyNow={(item) => handleBuyNowItem(buildCartItemFromSearch(item))}
        />

        <WishlistDrawer
          isOpen={wishlistOpen}
          wishlistIds={wishlistIds}
          onClose={() => setWishlistOpen(false)}
          onRemove={handleToggleWishlist}
          onSelectProduct={handleOpenProduct}
          onTryLook={handleTryLookFromCatalog}
        />

        <AccountModal
          isOpen={accountOpen}
          onClose={() => setAccountOpen(false)}
          onProceedToCheckout={handleProceedToCheckout}
          onOpenOrders={isAdmin ? undefined : handleOpenOrders}
          onOpenAdmin={isAdmin ? handleOpenAdmin : undefined}
        />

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

        <AnalyticsAndConsent disabled={view.mode === 'admin'} />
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
