import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'motion/react';
import { catalogSarees } from './data/mockData';
import type { MoodSlug } from './data/tryTheLookData';
import type { CartItem } from './types/store';
import { BrandIntro, hasSeenBrandIntro } from './components/BrandIntro';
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
import { CartDrawer } from './components/overlays/CartDrawer';
import {
  AccountModal,
  SearchModal,
  WishlistDrawer,
} from './components/overlays/StoreModals';

type ActiveView = { mode: 'home' } | { mode: 'pdp'; catalogId: string };

const CART_STORAGE_KEY = 'anusaya_bag_v1';
const WISHLIST_STORAGE_KEY = 'anusaya_wishlist_v1';

export default function App() {
  const [view, setView] = useState<ActiveView>({ mode: 'home' });
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [activeMood, setActiveMood] = useState<MoodSlug>('wedding-edit');
  const [targetLookIndex, setTargetLookIndex] = useState(0);
  const [moodTransitionTick, setMoodTransitionTick] = useState(0);

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as CartItem[];
    } catch {
      // ignore storage errors
    }
    return [];
  });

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
  const [startCheckout, setStartCheckout] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const [showIntro, setShowIntro] = useState(() => !hasSeenBrandIntro());

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // ignore
    }
  }, [cartItems]);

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

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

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
    setView({ mode: 'pdp', catalogId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoHome = () => {
    setView({ mode: 'home' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectNavCategory = (category: NavCategory) => {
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
    setView({ mode: 'home' });
    setActiveMood(moodSlug);
    setTargetLookIndex(lookIndex);
    setMoodTransitionTick((tick) => tick + 1);
    scrollToElement('try-the-look');
  };

  const handleAddToCart = (newItem: CartItem, openCheckout = false) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.id === newItem.id);
      if (existing) {
        return prev.map((i) =>
          i.id === newItem.id ? { ...i, quantity: i.quantity + newItem.quantity } : i
        );
      }
      return [...prev, newItem];
    });
    setStartCheckout(openCheckout);
    setCartOpen(true);
  };

  const handleAddMultipleToCart = (newItems: CartItem[], openDrawer = false) => {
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
    setStartCheckout(false);
    if (openDrawer) {
      setCartOpen(true);
    }
  };

  const handleUpdateQuantity = (id: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (id: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleRemoveMultipleFromCart = (ids: string[]) => {
    if (ids.length === 0) return;
    const idSet = new Set(ids);
    setCartItems((prev) => prev.filter((item) => !idSet.has(item.id)));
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
      {/* Standalone Once-Per-Session Pleated Curtain Brand Intro */}
      <AnimatePresence>
        {showIntro && (
          <BrandIntro onComplete={() => setShowIntro(false)} />
        )}
      </AnimatePresence>

      <div className="min-h-screen flex flex-col overflow-x-clip pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0 bg-[#FBF4EC] text-[#2B1014]">
        {/* Section 1: Transparent Overlay Navbar */}
        <Header
          activeCategory={activeCategory}
          cartCount={cartCount}
          wishlistCount={wishlistIds.length}
          forceSolid={view.mode === 'pdp'}
          onLogoClick={handleGoHome}
          onSelectCategory={handleSelectNavCategory}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenWishlist={() => setWishlistOpen(true)}
          onOpenCart={() => {
            setStartCheckout(false);
            setCartOpen(true);
          }}
          onOpenAccount={() => setAccountOpen(true)}
        />

        <main className="flex-1">
          {view.mode === 'pdp' && activeSaree ? (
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
              {/* 1. Regal Velvet-Maroon Hero Banner */}
              <HeroBanner
                onExploreClick={() => scrollToElement('collection-catalog')}
                onWatchDrapeClick={() => scrollToElement('feel-the-drape')}
              />

              {/* 2. Six Moods. Timeless Drapes. Palace Archways */}
              <SixMoodsSection
                activeMoodSlug={activeMood}
                onSelectMood={handleSelectMood}
                onSelectMoodCategory={handleSelectWeaveCard}
              />

              {/* 3. Single Dynamic "Try the Look" Showcase */}
              <TryTheLookSection
                activeMood={activeMood}
                initialLookIndex={targetLookIndex}
                transitionTick={moodTransitionTick}
                cartItems={cartItems}
                onSelectMood={handleInlineSwitchMood}
                onAddItemsToCart={handleAddMultipleToCart}
                onRemoveItemsFromCart={handleRemoveMultipleFromCart}
                onOpenCart={() => {
                  setStartCheckout(false);
                  setCartOpen(true);
                }}
                onChangeMoodClick={() => scrollToElement('six-moods')}
              />

              {/* 4. 3D Tilted "Pick a Silk." Infinite Ribbon Deck */}
              <PickASilkSection
                cartItems={cartItems}
                wishlistIds={wishlistIds}
                onSelectSilkCard={handleTryLookFromCatalog}
                onToggleWishlist={handleToggleWishlist}
                onAddItemsToCart={handleAddMultipleToCart}
                onRemoveItemsFromCart={handleRemoveMultipleFromCart}
              />

              {/* 5. Movement & Fall Study ("Feel the drape.") */}
              <FeelTheDrapeSection onSelectSilkCard={handleTryLookFromCatalog} />

              {/* 6. Complete 50-Saree "Our Collection" Catalog Grid */}
              <OurCollectionSection
                activeCategory={activeCategory}
                cartItems={cartItems}
                wishlistIds={wishlistIds}
                onTryLook={handleTryLookFromCatalog}
                onToggleWishlist={handleToggleWishlist}
                onAddItemsToCart={handleAddMultipleToCart}
                onRemoveItemsFromCart={handleRemoveMultipleFromCart}
              />

              {/* Editorial Heritage Story & Three-Pillar Craft Strip */}
              <OurStorySection
                onExploreCollection={() => scrollToElement('collection-catalog')}
              />

              {/* Ceremonial Trousseau Showcase ("The Bridal Edit") */}
              <BridalEditSection onTryLook={handleTryLookFromCatalog} />
            </>
          )}

          {/* Section 9: Trust, Customer Reviews & Deep-Maroon Footer */}
          <ReviewsAndFooterSection onSelectCategory={handleSelectNavCategory} />
        </main>

        {/* Global Interactive Overlays & Drawers */}
        <CartDrawer
          isOpen={cartOpen}
          startInCheckout={startCheckout}
          items={cartItems}
          onClose={() => setCartOpen(false)}
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveItem={handleRemoveCartItem}
          onClearCart={() => setCartItems([])}
        />

        <SearchModal
          isOpen={searchOpen}
          onClose={() => setSearchOpen(false)}
          onSelectProduct={handleOpenProduct}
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
        />
      </div>
    </MotionConfig>
  );
}