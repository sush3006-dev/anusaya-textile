import { useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { catalogSarees } from './data/mockData';
import type { MoodSlug } from './data/tryTheLookData';
import type { CartItem } from './types/store';
import { Header, type NavCategory } from './components/sections/Header';
import { HeroBanner } from './components/sections/HeroBanner';
import { SixMoodsSection } from './components/sections/SixMoodsSection';
import { SignatureRailSection } from './components/sections/SignatureRailSection';
import { PickASilkSection } from './components/sections/PickASilkSection';
import { WeaveAndShadeSection } from './components/sections/WeaveAndShadeSection';
import { BridalEditSection } from './components/sections/BridalEditSection';
import { FeelTheDrapeSection } from './components/sections/FeelTheDrapeSection';
import { TryTheLookSection } from './components/sections/TryTheLookSection';
import { OurCollectionSection } from './components/sections/OurCollectionSection';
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
    window.setTimeout(() => {
      const target = document.getElementById(elementId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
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
      <div className="min-h-screen flex flex-col bg-[#FBF4EC] text-[#2B1014]">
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
              {/* Section 2: Regal Velvet-Maroon Hero Banner */}
              <HeroBanner
                onExploreClick={() => scrollToElement('collection-catalog')}
                onWatchDrapeClick={() => scrollToElement('feel-the-drape')}
              />

              {/* Section 2B: Six Moods. Timeless Drapes. Palace Archways */}
              <SixMoodsSection
                activeMoodSlug={activeMood}
                onSelectMood={handleSelectMood}
                onSelectMoodCategory={handleSelectWeaveCard}
              />

              {/* Section 2C: Single Dynamic "Try the Look" Showcase */}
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

              {/* Section 2D: Complete 50-Saree "Our Collection" Catalog Grid */}
              <OurCollectionSection
                activeCategory={activeCategory}
                cartItems={cartItems}
                wishlistIds={wishlistIds}
                onTryLook={handleTryLookFromCatalog}
                onToggleWishlist={handleToggleWishlist}
                onAddItemsToCart={handleAddMultipleToCart}
                onRemoveItemsFromCart={handleRemoveMultipleFromCart}
              />

              {/* Section 3: Interactive "On the Brass Rail" Signature Rack */}
              <SignatureRailSection
                wishlistIds={wishlistIds}
                onOpenProduct={handleOpenProduct}
                onToggleWishlist={handleToggleWishlist}
              />

              {/* Section 4: "Pick a Silk" 5 Expanding Weave Cards */}
              <PickASilkSection onSelectWeave={handleSelectWeaveCard} />

              {/* Section 5: "Feel the Weave" Macro Drag Slider + "Choose Your Shade" */}
              <WeaveAndShadeSection onOpenProduct={handleOpenProduct} />

              {/* Section 6: Dark Burgundy Editorial Band — "The Bridal Edit" */}
              <BridalEditSection onOpenProduct={handleOpenProduct} />

              {/* Section 7: "Feel the Drape" Live 9:16 Showcase */}
              <FeelTheDrapeSection onOpenProduct={handleOpenProduct} />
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
