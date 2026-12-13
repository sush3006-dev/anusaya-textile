import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, type PanInfo } from 'motion/react';
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Gift,
  RotateCw,
  ShoppingBag,
  X,
} from 'lucide-react';
import { formatINR } from '../../data/mockData';
import {
  TRY_THE_LOOK_MOODS,
  tryTheLookByMood,
  type CuratedMoodLook,
  type LookHotspot,
  type MoodSlug,
} from '../../data/tryTheLookData';
import type { CartItem } from '../../types/store';
import { AnusayaLuxuryBag, SilkGiftBoxVisual } from './AnusayaLuxuryBag';
import { HeritageOriginTag } from '../ui/HeritageOriginTag';

interface TryTheLookSectionProps {
  activeMood: MoodSlug;
  initialLookIndex?: number;
  transitionTick: number;
  cartItems: CartItem[];
  onSelectMood: (slug: MoodSlug) => void;
  onAddItemsToCart: (items: CartItem[], openDrawer?: boolean) => void;
  onRemoveItemsFromCart: (ids: string[]) => void;
  onOpenCart: () => void;
  onChangeMoodClick: () => void;
}

interface FlyingClone {
  id: string;
  direction: 'in' | 'out';
  startX: number;
  startY: number;
  midX: number;
  midY: number;
  targetX: number;
  targetY: number;
  width: number;
  height: number;
  image: string;
  zoomScale: number;
  zoomOrigin: string;
  isGiftBox?: boolean;
  fallbackGradient: string;
}

interface UndoToastState {
  id: number;
  message: string;
  action: 'add' | 'remove';
  items: CartItem[];
}

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

function getPieceMacroZoom(
  moodSlug: MoodSlug,
  spotNumber: 1 | 2 | 3 | 4
): { scale: number; origin: string } {
  if (spotNumber === 1) {
    return { scale: 2.35, origin: '54% 72%' };
  }
  if (spotNumber === 2) {
    return { scale: 3.4, origin: '35% 23%' };
  }
  if (moodSlug === 'everyday-grace') {
    return { scale: 3.6, origin: '45% 20%' };
  }
  return { scale: 4.2, origin: '48% 15%' };
}

function getCircularOffset(index: number, activeIndex: number, total: number): number {
  let diff = index - activeIndex;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

interface CutoutFigureProps {
  look: CuratedMoodLook;
  imageSrc: string;
  hasError: boolean;
  onError: () => void;
  className?: string;
}

const CutoutFigure: React.FC<CutoutFigureProps> = ({
  look,
  imageSrc,
  hasError,
  onError,
  className = '',
}) => {
  if (!hasError) {
    return (
      <img
        src={imageSrc}
        alt={`${look.title} — ${look.weaveType}`}
        loading="lazy"
        decoding="async"
        draggable={false}
        onError={onError}
        className={`h-full w-full object-contain object-bottom select-none ${className}`}
      />
    );
  }

  return (
    <div
      className={`relative mx-auto flex h-[92%] w-[72%] flex-col justify-between overflow-hidden rounded-t-[999px] border border-[#E4B765]/55 p-5 text-[#F9F1E9] shadow-lg ${className}`}
      style={{ backgroundImage: look.fallbackGradient }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'repeating-linear-gradient(135deg, rgba(228,183,101,0.4) 0px, rgba(228,183,101,0.4) 1px, transparent 1px, transparent 16px)',
        }}
      />
      <div className="relative z-10 flex items-center justify-between pt-2">
        <span className="rounded-full border border-[#E4B765]/55 bg-[#3E0711]/75 px-2.5 py-0.5 font-sans text-[10px] uppercase tracking-[0.18em] text-[#E4B765]">
          Look {String(look.lookNumber).padStart(2, '0')}
        </span>
      </div>
      <div className="relative z-10 mt-auto border-t border-[#E4B765]/35 pt-3 text-left">
        <span className="block font-sans text-[10px] uppercase tracking-[0.18em] text-[#E4B765]">
          {look.weaveType}
        </span>
        <p className="mt-1 font-serif text-lg leading-tight text-[#F9F1E9]">
          {look.title}
        </p>
      </div>
    </div>
  );
};

export const TryTheLookSection: React.FC<TryTheLookSectionProps> = ({
  activeMood,
  initialLookIndex = 0,
  transitionTick,
  cartItems,
  onSelectMood,
  onAddItemsToCart,
  onRemoveItemsFromCart,
  onOpenCart,
  onChangeMoodClick: _onChangeMoodClick,
}) => {
  const [activeLookIndex, setActiveLookIndex] = useState(0);
  const [inspecting, setInspecting] = useState(false);
  const [activeHotspot, setActiveHotspot] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Per-look quick options
  const [sareeDrapeOption, setSareeDrapeOption] = useState<'Classic 6m' | 'Pre-Draped'>('Classic 6m');
  const [blouseSize, setBlouseSize] = useState<'XS' | 'S' | 'M' | 'L'>('M');

  // Gifting Edit extras (Silk Box is Column 4; Card & Attar sit neatly below)
  const [giftCardSelected, setGiftCardSelected] = useState(true);
  const [giftMessage, setGiftMessage] = useState('');
  const [attarSelected, setAttarSelected] = useState(false);

  // Custom Luxury Bag, Dual-Direction Flight State & 3.5s Undo Snackbar
  const [bagVisible, setBagVisible] = useState(false);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const [bagBounceTick, setBagBounceTick] = useState(0);
  const [flyingClones, setFlyingClones] = useState<FlyingClone[]>([]);
  const [undoToast, setUndoToast] = useState<UndoToastState | null>(null);

  const bagMouthRef = useRef<HTMLDivElement | null>(null);
  const cutoutRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const hideBagTimerRef = useRef<number | null>(null);
  const undoTimerRef = useRef<number | null>(null);
  const flightTimersRef = useRef<number[]>([]);

  // 360° interactive turntable state (Mode 2)
  const [rotationDeg, setRotationDeg] = useState(0);
  const [angleFrameIndex, setAngleFrameIndex] = useState(0);
  const [isDraggingTurntable, setIsDraggingTurntable] = useState(false);
  const dragOriginRef = useRef<{
    x: number;
    startDeg: number;
    startFrame: number;
    moved: boolean;
  } | null>(null);

  const moodMeta = TRY_THE_LOOK_MOODS[activeMood];
  const looks = tryTheLookByMood[activeMood];
  const activeLook = looks[activeLookIndex] || looks[0];
  const isGiftingMood = activeMood === 'gifting-edit';

  // Primary 3 flat-lay pieces displayed side-by-side (+ Column 4 Gift Box in Gifting Edit)
  const displayedSpots = useMemo(
    () => activeLook.hotspots.slice(0, 3) as [LookHotspot, LookHotspot, LookHotspot],
    [activeLook]
  );

  // Show sticky mobile action bar only after scrolling past the Hero section
  useEffect(() => {
    const onScroll = () => {
      setScrolledPastHero(window.scrollY >= 460);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (hideBagTimerRef.current) {
        window.clearTimeout(hideBagTimerRef.current);
      }
      if (undoTimerRef.current) {
        window.clearTimeout(undoTimerRef.current);
      }
      flightTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  // Reset or deep-link carousel index & close inspector when mood/target updates
  useEffect(() => {
    const safeIndex = Math.max(0, Math.min(looks.length - 1, initialLookIndex));
    setActiveLookIndex(safeIndex);
    setInspecting(false);
    setActiveHotspot(null);
    setRotationDeg(0);
    setAngleFrameIndex(0);
    setGiftCardSelected(true);
    setAttarSelected(false);
    setGiftMessage('');
  }, [activeMood, initialLookIndex, transitionTick, looks.length]);

  // Reset rotation & hover pin when switching between looks
  useEffect(() => {
    setActiveHotspot(null);
    setRotationDeg(0);
    setAngleFrameIndex(0);
  }, [activeLook.id]);

  const totalBagCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  // Single-source-of-truth helpers syncing directly with CartDrawer / cartItems
  const getCartItemsForPiece = (spotNumber: number): CartItem[] =>
    cartItems.filter((item) =>
      item.id.startsWith(`${activeLook.id}-piece-${spotNumber}-`)
    );

  const giftBoxCartItems = useMemo(
    () =>
      cartItems.filter((item) => item.id === `${activeLook.id}-gift-box`),
    [cartItems, activeLook.id]
  );

  const isGiftBoxInBag = giftBoxCartItems.length > 0;
  const isAttarInBag = useMemo(
    () => cartItems.some((item) => item.id === `${activeLook.id}-gift-attar`),
    [cartItems, activeLook.id]
  );

  const allLookCartItems = useMemo(
    () =>
      cartItems.filter(
        (item) =>
          item.id.startsWith(`${activeLook.id}-piece-`) ||
          item.id === `${activeLook.id}-gift-box` ||
          item.id === `${activeLook.id}-gift-card` ||
          item.id === `${activeLook.id}-gift-attar`
      ),
    [cartItems, activeLook.id]
  );

  const remainingSpots = useMemo(
    () =>
      displayedSpots.filter(
        (spot) =>
          !cartItems.some((item) =>
            item.id.startsWith(`${activeLook.id}-piece-${spot.number}-`)
          )
      ),
    [displayedSpots, cartItems, activeLook.id]
  );

  const needGiftBox = isGiftingMood && !isGiftBoxInBag;
  const totalTrackablePieces = displayedSpots.length + (isGiftingMood ? 1 : 0);
  const remainingCount = remainingSpots.length + (needGiftBox ? 1 : 0);
  const addedPieceCount = totalTrackablePieces - remainingCount;

  const fullLookPrice = useMemo(
    () =>
      displayedSpots.reduce((sum, spot) => sum + spot.price, 0) +
      (isGiftingMood ? 650 : 0),
    [displayedSpots, isGiftingMood]
  );

  const remainingPrice = useMemo(() => {
    const spotsSum = remainingSpots.reduce((sum, spot) => sum + spot.price, 0);
    if (!isGiftingMood) return spotsSum;
    return (
      spotsSum +
      (needGiftBox ? 650 : 0) +
      (attarSelected && !isAttarInBag ? 450 : 0)
    );
  }, [remainingSpots, isGiftingMood, needGiftBox, attarSelected, isAttarInBag]);

  const goToPrevLook = () => {
    setActiveLookIndex((prev) => (prev - 1 + looks.length) % looks.length);
  };

  const goToNextLook = () => {
    setActiveLookIndex((prev) => (prev + 1) % looks.length);
  };

  const handleCarouselPanEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (info.offset.x < -45) {
      goToNextLook();
    } else if (info.offset.x > 45) {
      goToPrevLook();
    }
  };

  const handleTurntablePointerDown = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    if ((event.target as HTMLElement).closest('button')) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDraggingTurntable(true);
    dragOriginRef.current = {
      x: event.clientX,
      startDeg: rotationDeg,
      startFrame: angleFrameIndex,
      moved: false,
    };
  };

  const handleTurntablePointerMove = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    const origin = dragOriginRef.current;
    if (!origin) return;
    const dx = event.clientX - origin.x;
    if (Math.abs(dx) > 5) {
      origin.moved = true;
    }

    const angles = activeLook.angles;
    if (angles && angles.length > 1) {
      const frameStep = Math.round(dx / 18);
      const nextFrame =
        (((origin.startFrame + frameStep) % angles.length) + angles.length) %
        angles.length;
      setAngleFrameIndex(nextFrame);
      setRotationDeg(0);
    } else {
      const nextDeg = Math.max(-35, Math.min(35, origin.startDeg + dx * 0.28));
      setRotationDeg(nextDeg);
    }
  };

  const handleTurntablePointerUp = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    const origin = dragOriginRef.current;
    dragOriginRef.current = null;
    setIsDraggingTurntable(false);

    if (origin && !origin.moved && Math.abs(rotationDeg) > 6) {
      setRotationDeg(0);
      setAngleFrameIndex(0);
    }
  };

  const showUndoNotification = (
    message: string,
    action: 'add' | 'remove',
    items: CartItem[]
  ) => {
    if (undoTimerRef.current) {
      window.clearTimeout(undoTimerRef.current);
    }
    setUndoToast({
      id: Date.now(),
      message,
      action,
      items,
    });
    undoTimerRef.current = window.setTimeout(() => {
      setUndoToast(null);
    }, 3500);
  };

  const handleUndoClick = () => {
    if (!undoToast) return;
    if (undoTimerRef.current) {
      window.clearTimeout(undoTimerRef.current);
    }
    const toastSnapshot = undoToast;
    setUndoToast(null);

    if (toastSnapshot.action === 'add') {
      onRemoveItemsFromCart(toastSnapshot.items.map((item) => item.id));
    } else {
      onAddItemsToCart(toastSnapshot.items, false);
    }
    setBagBounceTick((t) => t + 1);
  };

  const scheduleHideBag = (extraDelayMs: number) => {
    if (hideBagTimerRef.current) {
      window.clearTimeout(hideBagTimerRef.current);
    }
    hideBagTimerRef.current = window.setTimeout(() => {
      setBagVisible(false);
    }, 2000 + extraDelayMs);
  };

  const triggerBagFlight = (
    pieceRequests: Array<{
      key: string;
      zoomScale: number;
      zoomOrigin: string;
      isGiftBox?: boolean;
    }>,
    direction: 'in' | 'out' = 'in'
  ) => {
    if (pieceRequests.length === 0) return;
    setBagVisible(true);
    const totalCascadeMs = (pieceRequests.length - 1) * 120 + 680;
    scheduleHideBag(totalCascadeMs);

    // Wait briefly so the bag mouth mounts and reports accurate coordinates
    const startTimer = window.setTimeout(() => {
      const mouthEl = bagMouthRef.current;
      if (!mouthEl) return;
      const mouthRect = mouthEl.getBoundingClientRect();
      const targetX = mouthRect.left + mouthRect.width / 2;
      const targetY = mouthRect.top + 8;

      pieceRequests.forEach((req, idx) => {
        const launchTimer = window.setTimeout(() => {
          const sourceEl = cutoutRefs.current[req.key];
          const sourceRect = sourceEl
            ? sourceEl.getBoundingClientRect()
            : {
              left: targetX + 120,
              top: targetY - 220,
              width: 96,
              height: 112,
            };

          const startX = sourceRect.left + sourceRect.width / 2;
          const startY = sourceRect.top + sourceRect.height / 2;
          const midX = (startX + targetX) / 2;
          const midY = Math.min(startY, targetY) - 48;
          const cloneId = `${req.key}-${direction}-${Date.now()}-${idx}`;

          if (direction === 'out') {
            setBagBounceTick((t) => t + 1);
          }

          setFlyingClones((prev) => [
            ...prev,
            {
              id: cloneId,
              direction,
              startX,
              startY,
              midX,
              midY,
              targetX,
              targetY,
              width: Math.max(76, sourceRect.width * 0.78),
              height: Math.max(76, sourceRect.height * 0.78),
              image: activeLook.modelImage,
              zoomScale: req.zoomScale,
              zoomOrigin: req.zoomOrigin,
              isGiftBox: req.isGiftBox,
              fallbackGradient: activeLook.fallbackGradient,
            },
          ]);

          const landTimer = window.setTimeout(() => {
            if (direction === 'in') {
              setBagBounceTick((t) => t + 1);
            }
            setFlyingClones((prev) => prev.filter((c) => c.id !== cloneId));
          }, 640);

          flightTimersRef.current.push(landTimer);
        }, idx * 120);

        flightTimersRef.current.push(launchTimer);
      });
    }, 55);

    flightTimersRef.current.push(startTimer);
  };

  const buildCartItemForSpot = (spot: LookHotspot): CartItem => {
    const optionTag =
      spot.number === 1
        ? sareeDrapeOption
        : spot.number === 2
          ? `Size ${blouseSize}`
          : 'Standard';

    return {
      id: `${activeLook.id}-piece-${spot.number}-${optionTag}`,
      catalogId: 'kanjivaram-devayani-maroon',
      name: spot.name,
      sku: `ATL-${activeLook.moodSlug.slice(0, 3).toUpperCase()}-${activeLook.lookNumber}${spot.number}`,
      weaveType:
        spot.category === 'Saree' ? activeLook.weaveType : spot.category,
      shadeName: `${isGiftingMood ? activeLook.originMoodTitle || moodMeta.title : moodMeta.title} · ${optionTag}`,
      priceINR: spot.price,
      quantity: 1,
      image: activeLook.modelImage,
      imageFilterClass: '!object-contain bg-[#F6EFEA] p-1',
      fallbackGradient: activeLook.fallbackGradient,
      isBlouseAddon: spot.category === 'Blouse',
    };
  };

  const handleToggleSinglePiece = (spot: LookHotspot) => {
    const key = `${activeLook.id}-col-${spot.number}`;
    const zoom = getPieceMacroZoom(activeLook.moodSlug, spot.number);
    const existingItems = getCartItemsForPiece(spot.number);

    if (existingItems.length > 0) {
      onRemoveItemsFromCart(existingItems.map((item) => item.id));
      triggerBagFlight(
        [{ key, zoomScale: zoom.scale, zoomOrigin: zoom.origin }],
        'out'
      );
      showUndoNotification(`Removed ${spot.name} from bag`, 'remove', existingItems);
      return;
    }

    const newItem = buildCartItemForSpot(spot);
    onAddItemsToCart([newItem], false);
    triggerBagFlight(
      [{ key, zoomScale: zoom.scale, zoomOrigin: zoom.origin }],
      'in'
    );
    showUndoNotification(`Added ${spot.name} to bag`, 'add', [newItem]);
  };

  const handleToggleGiftBoxColumn = () => {
    const key = `${activeLook.id}-col-giftbox`;

    if (giftBoxCartItems.length > 0) {
      onRemoveItemsFromCart(giftBoxCartItems.map((item) => item.id));
      triggerBagFlight(
        [{ key, zoomScale: 1, zoomOrigin: '50% 50%', isGiftBox: true }],
        'out'
      );
      showUndoNotification(
        'Removed Royal Keepsake Silk Gift Box from bag',
        'remove',
        giftBoxCartItems
      );
      return;
    }

    const boxItem: CartItem = {
      id: `${activeLook.id}-gift-box`,
      catalogId: 'kanjivaram-devayani-maroon',
      name: 'Anusaya Royal Keepsake Silk Box & Gold Ribbon',
      sku: `GFT-BOX-${activeLook.lookNumber}`,
      weaveType: 'Gift Packaging',
      shadeName: 'Deep Maroon & Zari Gold Ribbon',
      priceINR: 650,
      quantity: 1,
      image: activeLook.modelImage,
      imageFilterClass: '!object-contain bg-[#F6EFEA] p-1',
      fallbackGradient: activeLook.fallbackGradient,
    };

    onAddItemsToCart([boxItem], false);
    triggerBagFlight(
      [{ key, zoomScale: 1, zoomOrigin: '50% 50%', isGiftBox: true }],
      'in'
    );
    showUndoNotification(
      'Added Royal Keepsake Silk Gift Box to bag',
      'add',
      [boxItem]
    );
  };

  const handleFullLookAction = () => {
    // State 3: All pieces of this look are in the bag -> Remove All cleanly
    if (remainingCount === 0 && allLookCartItems.length > 0) {
      const removedSnapshot = [...allLookCartItems];
      const reverseRequests: Array<{
        key: string;
        zoomScale: number;
        zoomOrigin: string;
        isGiftBox?: boolean;
      }> = displayedSpots.map((spot) => {
        const zoom = getPieceMacroZoom(activeLook.moodSlug, spot.number);
        return {
          key: `${activeLook.id}-col-${spot.number}`,
          zoomScale: zoom.scale,
          zoomOrigin: zoom.origin,
        };
      });

      if (isGiftingMood && isGiftBoxInBag) {
        reverseRequests.push({
          key: `${activeLook.id}-col-giftbox`,
          zoomScale: 1,
          zoomOrigin: '50% 50%',
          isGiftBox: true,
        });
      }

      onRemoveItemsFromCart(removedSnapshot.map((item) => item.id));
      triggerBagFlight(reverseRequests, 'out');
      showUndoNotification(
        `Removed ${activeLook.title} from bag`,
        'remove',
        removedSnapshot
      );
      return;
    }

    // State 1 or 2: Add ONLY remaining unselected pieces (no duplicates)
    const items: CartItem[] = remainingSpots.map(buildCartItemForSpot);
    const dropRequests: Array<{
      key: string;
      zoomScale: number;
      zoomOrigin: string;
      isGiftBox?: boolean;
    }> = remainingSpots.map((spot) => {
      const zoom = getPieceMacroZoom(activeLook.moodSlug, spot.number);
      return {
        key: `${activeLook.id}-col-${spot.number}`,
        zoomScale: zoom.scale,
        zoomOrigin: zoom.origin,
      };
    });

    if (isGiftingMood) {
      if (needGiftBox) {
        items.push({
          id: `${activeLook.id}-gift-box`,
          catalogId: 'kanjivaram-devayani-maroon',
          name: 'Anusaya Royal Keepsake Silk Box & Gold Ribbon',
          sku: `GFT-BOX-${activeLook.lookNumber}`,
          weaveType: 'Gift Packaging',
          shadeName: 'Deep Maroon & Zari Gold Ribbon',
          priceINR: 650,
          quantity: 1,
          image: activeLook.modelImage,
          imageFilterClass: '!object-contain bg-[#F6EFEA] p-1',
          fallbackGradient: activeLook.fallbackGradient,
        });

        dropRequests.push({
          key: `${activeLook.id}-col-giftbox`,
          zoomScale: 1,
          zoomOrigin: '50% 50%',
          isGiftBox: true,
        });
      }

      const hasGiftCard = cartItems.some(
        (item) => item.id === `${activeLook.id}-gift-card`
      );
      if (giftCardSelected && !hasGiftCard) {
        items.push({
          id: `${activeLook.id}-gift-card`,
          catalogId: 'kanjivaram-devayani-maroon',
          name: 'Handwritten Devanagari / English Calligraphy Gift Card',
          sku: `GFT-CARD-${activeLook.lookNumber}`,
          weaveType: 'Complimentary Keepsake',
          shadeName: giftMessage.trim()
            ? `Message: "${giftMessage.trim()}"`
            : 'Complimentary Atelier Note',
          priceINR: 0,
          quantity: 1,
          image: activeLook.modelImage,
          imageFilterClass: '!object-contain bg-[#F6EFEA] p-1',
          fallbackGradient: activeLook.fallbackGradient,
        });
      }

      if (attarSelected && !isAttarInBag) {
        items.push({
          id: `${activeLook.id}-gift-attar`,
          catalogId: 'kanjivaram-devayani-maroon',
          name: 'Pure Mogra & Sandalwood Attar Sachet',
          sku: `GFT-ATTAR-${activeLook.lookNumber}`,
          weaveType: 'Heritage Fragrance',
          shadeName: 'Natural Mogra & Mysore Sandalwood',
          priceINR: 450,
          quantity: 1,
          image: activeLook.modelImage,
          imageFilterClass: '!object-contain bg-[#F6EFEA] p-1',
          fallbackGradient: activeLook.fallbackGradient,
        });
      }
    }

    if (items.length === 0) return;

    onAddItemsToCart(items, false);
    triggerBagFlight(dropRequests, 'in');
    showUndoNotification(
      addedPieceCount > 0
        ? `Added ${items.length} remaining piece${items.length > 1 ? 's' : ''} to bag`
        : `Added ${activeLook.title} to bag`,
      'add',
      items
    );
  };

  const activeInspectorImage =
    activeLook.angles && activeLook.angles.length > 1
      ? activeLook.angles[angleFrameIndex] || activeLook.modelImage
      : activeLook.modelImage;

  const isFrontView =
    Math.abs(rotationDeg) <= 6 &&
    (!activeLook.angles || activeLook.angles.length <= 1 || angleFrameIndex === 0);

  return (
    <section
      id="try-the-look"
      aria-labelledby="try-look-heading"
      className="scroll-mt-24 relative w-full overflow-hidden py-14 sm:py-16 md:pt-14 md:pb-20 px-5 sm:px-6 md:px-12 lg:px-16"
      style={{
        backgroundColor: '#F9F3EE',
        backgroundImage:
          'radial-gradient(ellipse at 50% 30%, rgba(228, 183, 101, 0.14) 0%, transparent 65%)',
      }}
    >
      {/* Subtle Woven Silk-Grid Micro-Texture (3.5% Opacity, Desktop/Tablet Only) */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:block absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, #3E0711 0px, #3E0711 1px, transparent 1px, transparent 10px), repeating-linear-gradient(90deg, #C9963B 0px, #C9963B 1px, transparent 1px, transparent 10px)',
        }}
      />

      {/* Corner Architectural Temple-Border Hairlines (Hidden on Phones for Calm Layout) */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:block absolute inset-x-6 sm:inset-x-12 top-4 h-4 border-t border-x border-[#C9963B]/25"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:block absolute inset-x-6 sm:inset-x-12 bottom-4 h-4 border-b border-x border-[#C9963B]/25"
      />

      {/* Top Architectural Border & Centered Antique-Gold Diamond Filigree */}
      <div
        aria-hidden="true"
        className="relative z-10 mx-auto max-w-[1440px] flex items-center justify-center mb-8"
      >
        <div className="h-px flex-1 bg-[#C9963B]/30" />
        <svg viewBox="0 0 24 12" className="mx-3 h-3 w-6 shrink-0" fill="none">
          <path
            d="M12 1L17 6L12 11L7 6L12 1Z"
            stroke="#C9963B"
            strokeWidth="1"
            fill="#E4B765"
            fillOpacity="0.28"
          />
          <circle cx="3" cy="6" r="1.2" fill="#C9963B" />
          <circle cx="21" cy="6" r="1.2" fill="#C9963B" />
        </svg>
        <div className="h-px flex-1 bg-[#C9963B]/30" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1440px]">
        {/* Centered Luxury Editorial Header & Lotus Crest */}
        <div className="mb-7 text-center">
          <AnimatePresence mode="wait">
            {!inspecting ? (
              <motion.div
                key={`header-carousel-${activeMood}-${transitionTick}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: LUXURY_EASE }}
              >
                {/* Top Lotus Emblem Flanked by 36px Gold Hairlines */}
                <div className="mb-3 flex items-center justify-center gap-3">
                  <span aria-hidden="true" className="h-px w-[36px] bg-[#C9963B]" />
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-6 w-6 text-[#C9963B]"
                  >
                    <path
                      d="M12 3.5C14.2 7 15.2 9.8 12 14.5C8.8 9.8 9.8 7 12 3.5Z"
                      stroke="#C9963B"
                      strokeWidth="1.25"
                      fill="#E4B765"
                      fillOpacity="0.22"
                    />
                    <path
                      d="M12 14.5C7.6 13.4 5 10.2 5.6 6.8C8.4 8 10.6 10.8 12 14.5Z"
                      stroke="#C9963B"
                      strokeWidth="1.15"
                    />
                    <path
                      d="M12 14.5C16.4 13.4 19 10.2 18.4 6.8C15.6 8 13.4 10.8 12 14.5Z"
                      stroke="#C9963B"
                      strokeWidth="1.15"
                    />
                    <path
                      d="M6.5 17.5C9.5 19.6 14.5 19.6 17.5 17.5"
                      stroke="#C9963B"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                    />
                    <circle cx="12" cy="20.2" r="1.1" fill="#C9963B" />
                  </svg>
                  <span aria-hidden="true" className="h-px w-[36px] bg-[#C9963B]" />
                </div>

                <p className="font-sans text-[12px] font-semibold uppercase tracking-[0.12em] md:text-[11px] md:tracking-[0.22em] text-[#9A702C]">
                  STYLED HEAD TO TOE
                </p>

                <h2
                  id="try-look-heading"
                  className="mt-2 font-serif text-[28px] sm:text-[32px] md:text-[52px] font-normal leading-[1.08] text-[#2B080E] [text-shadow:0_2px_18px_rgba(201,150,59,0.2)]"
                >
                  Try the <em className="italic font-normal">Look.</em>
                </h2>

                <p className="mx-auto mt-3 max-w-[560px] font-sans text-[15px] leading-[1.6] text-[#5C4D46]">
                  {isGiftingMood
                    ? 'All fifty signature looks, curated for timeless gifting. Tap a look to customize your gift box.'
                    : activeMood === 'bridal-edit'
                      ? 'Five ceremonial bridal looks, styled head to toe. Tap a look to see the pieces.'
                      : 'Ten looks, styled head to toe. Tap a look to see the pieces.'}
                </p>

                {/* Manual Mood Switcher Tabs Including Bridal Edit (Single Horizontal Snap Row on Mobile) */}
                <div
                  role="tablist"
                  aria-label="Browse styled moods in Try the Look"
                  className="mobile-scroll-fade md:[mask-image:none] md:[-webkit-mask-image:none] mt-5 md:mt-6 flex flex-nowrap md:flex-wrap overflow-x-auto no-scrollbar snap-x snap-mandatory md:snap-none items-center justify-start md:justify-center gap-2 pb-2 -mx-5 px-5 scroll-px-5 sm:-mx-6 sm:px-6 sm:scroll-px-6 md:mx-0 md:px-0 md:pb-0"
                >
                  {(
                    [
                      'wedding-edit',
                      'bridal-edit',
                      'festive-mornings',
                      'royal-heritage',
                      'reception-party',
                      'everyday-grace',
                      'gifting-edit',
                    ] as MoodSlug[]
                  ).map((slug) => {
                    const meta = TRY_THE_LOOK_MOODS[slug];
                    const count = tryTheLookByMood[slug].length;
                    const isSelected = slug === activeMood;

                    return (
                      <button
                        key={slug}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => onSelectMood(slug)}
                        className={`snap-start inline-flex h-[40px] shrink-0 items-center gap-2 rounded-full border px-3.5 md:px-4 font-sans text-[12px] font-medium tracking-[0.06em] md:tracking-[0.02em] whitespace-nowrap transition-all duration-200 cursor-pointer ${isSelected
                          ? 'border-[#3E0711] bg-[#3E0711] text-[#F9F1E9] shadow-[0_8px_18px_-8px_rgba(62,7,17,0.45)]'
                          : 'border-[#DFC498]/75 bg-white text-[#3E0711] hover:border-[#3E0711]/55 hover:bg-[#F5EBE1]'
                          }`}
                      >
                        <span>{meta.title}</span>
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold [font-variant-numeric:tabular-nums] ${isSelected
                            ? 'border border-[#E4B765]/40 bg-[#E4B765]/20 text-[#E4B765]'
                            : 'bg-[#F4EBE3] text-[#7A6356]'
                            }`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={`header-inspector-${activeLook.id}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: LUXURY_EASE }}
              >
                <div className="mb-3 flex items-center justify-center gap-3">
                  <span aria-hidden="true" className="h-px w-[36px] bg-[#C9963B]" />
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-6 w-6 text-[#C9963B]"
                  >
                    <path
                      d="M12 3.5C14.2 7 15.2 9.8 12 14.5C8.8 9.8 9.8 7 12 3.5Z"
                      stroke="#C9963B"
                      strokeWidth="1.25"
                      fill="#E4B765"
                      fillOpacity="0.22"
                    />
                    <path
                      d="M12 14.5C7.6 13.4 5 10.2 5.6 6.8C8.4 8 10.6 10.8 12 14.5Z"
                      stroke="#C9963B"
                      strokeWidth="1.15"
                    />
                    <path
                      d="M12 14.5C16.4 13.4 19 10.2 18.4 6.8C15.6 8 13.4 10.8 12 14.5Z"
                      stroke="#C9963B"
                      strokeWidth="1.15"
                    />
                    <path
                      d="M6.5 17.5C9.5 19.6 14.5 19.6 17.5 17.5"
                      stroke="#C9963B"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                    />
                    <circle cx="12" cy="20.2" r="1.1" fill="#C9963B" />
                  </svg>
                  <span aria-hidden="true" className="h-px w-[36px] bg-[#C9963B]" />
                </div>

                <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9A702C]">
                  STYLED HEAD TO TOE
                </p>

                <h2
                  id="try-look-heading"
                  className="mt-2 font-serif text-[32px] sm:text-[42px] font-normal leading-[1.08] text-[#2B080E]"
                >
                  {activeLook.title}
                </h2>

                <button
                  type="button"
                  onClick={() => {
                    setInspecting(false);
                    setRotationDeg(0);
                    setAngleFrameIndex(0);
                  }}
                  className="mt-3.5 inline-flex items-center gap-1.5 rounded-full border border-[#DFC498] bg-white px-4 py-1.5 font-sans text-[11px] font-medium text-[#3E0711] shadow-xs transition-colors hover:border-[#3E0711] hover:bg-[#3E0711] hover:text-[#F9F1E9] cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Back to all looks</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Split-Screen 50% Left / 50% Right Stage Layout */}
        <div className="flex flex-col gap-10 lg:flex-row lg:items-center lg:gap-10">
          {/* LEFT STAGE (50% width) */}
          <div className="w-full lg:w-1/2">

            {/* Stage Viewport: Mode 1 (3D Depth Carousel) vs Mode 2 (Hotspot Inspector & 360°) */}
            <AnimatePresence mode="wait">
              {!inspecting ? (
                <motion.div
                  key={`stage-carousel-${activeMood}-${transitionTick}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.4, ease: LUXURY_EASE }}
                  className="relative"
                >
                  <motion.div
                    tabIndex={0}
                    role="region"
                    aria-label={`${moodMeta.title} saree carousel`}
                    onKeyDown={(event) => {
                      if (event.key === 'ArrowLeft') {
                        event.preventDefault();
                        goToPrevLook();
                      } else if (event.key === 'ArrowRight') {
                        event.preventDefault();
                        goToNextLook();
                      }
                    }}
                    onPanEnd={handleCarouselPanEnd}
                    className="relative mx-auto flex aspect-[4/5] w-full max-w-[360px] rounded-[20px] border border-[#E6DCD4]/80 bg-[#FBF6F0] md:max-w-none md:aspect-auto md:rounded-none md:border-0 md:bg-transparent md:h-[500px] lg:h-[540px] items-center justify-center overflow-hidden select-none touch-pan-y focus:outline-none"
                  >
                    {looks.map((look, index) => {
                      const offset = getCircularOffset(
                        index,
                        activeLookIndex,
                        looks.length
                      );
                      const absOffset = Math.abs(offset);
                      if (absOffset > 2) return null;

                      const isCenter = offset === 0;
                      const scale =
                        offset === 0 ? 1 : absOffset === 1 ? 0.82 : 0.68;
                      const opacity =
                        offset === 0 ? 1 : absOffset === 1 ? 0.88 : 0.55;
                      const zIndex =
                        offset === 0 ? 30 : absOffset === 1 ? 20 : 10;
                      const blurValue = absOffset === 2 ? 'blur(2px)' : 'blur(0px)';

                      const translateX =
                        offset === 0
                          ? '0%'
                          : offset === -1
                            ? '-52%'
                            : offset === 1
                              ? '52%'
                              : offset === -2
                                ? '-92%'
                                : '92%';

                      return (
                        <motion.div
                          key={look.id}
                          initial={false}
                          animate={{
                            x: translateX,
                            scale,
                            opacity,
                          }}
                          transition={{
                            duration: 0.5,
                            ease: LUXURY_EASE,
                          }}
                          style={{ zIndex, filter: blurValue }}
                          className={`${isCenter ? 'flex' : 'hidden md:flex'} absolute bottom-3 md:bottom-4 h-[90%] w-[86%] md:h-[460px] lg:h-[500px] md:w-[270px] lg:w-[305px] flex-col items-center justify-end`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              if (isCenter) {
                                setInspecting(true);
                              } else {
                                setActiveLookIndex(index);
                              }
                            }}
                            aria-label={
                              isCenter
                                ? `Tap to inspect pieces in ${look.title}`
                                : `View ${look.title}`
                            }
                            className="group relative flex h-full w-full items-end justify-center focus:outline-none cursor-pointer"
                          >
                            {/* Woven Heritage Origin Pill Inside Bottom-Left of Active Look Stage */}
                            {isCenter && (
                              <HeritageOriginTag
                                key={`look-origin-${look.id}`}
                                items={
                                  isGiftingMood && look.originMoodTitle
                                    ? [
                                      `From ${look.originMoodTitle}`,
                                      look.weaveType,
                                    ]
                                    : [look.weaveType]
                                }
                                compactItems={[
                                  isGiftingMood && look.originMoodTitle
                                    ? look.originMoodTitle
                                    : look.weaveType,
                                ]}
                                positionClassName="bottom-[76px] left-3 md:bottom-4 md:left-4"
                              />
                            )}

                            {/* Soft Subtle Studio Floor Shadow */}
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute -bottom-1 left-1/2 h-6 w-[74%] -translate-x-1/2 rounded-full"
                              style={{
                                background:
                                  'radial-gradient(ellipse at center, rgba(62, 7, 17, 0.08) 0%, transparent 70%)',
                              }}
                            />

                            <CutoutFigure
                              look={look}
                              imageSrc={look.modelImage}
                              hasError={Boolean(failedImages[look.modelImage])}
                              onError={() =>
                                setFailedImages((prev) => ({
                                  ...prev,
                                  [look.modelImage]: true,
                                }))
                              }
                              className="relative z-10 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]"
                            />

                            {isCenter && (
                              <>
                                {/* Mobile Overlaid Title & Tap Hint Inside 4:5 Hero Frame */}
                                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 rounded-b-[16px] bg-gradient-to-t from-[#2B080E]/92 via-[#2B080E]/65 to-transparent px-4 pt-8 pb-3 text-left md:hidden">
                                  <p className="font-serif text-[18px] leading-snug text-[#F9F1E9] line-clamp-2">
                                    {look.title}
                                  </p>
                                  <div className="mt-1 flex items-center justify-between gap-2">
                                    <span className="font-sans text-[12px] font-semibold uppercase tracking-[0.12em] text-[#E4B765]">
                                      {look.weaveType}
                                    </span>
                                    <span className="font-sans text-[12px] font-semibold text-[#F9F1E9] tabular-price">
                                      {formatINR(fullLookPrice)}
                                    </span>
                                  </div>
                                </div>

                                <span className="pointer-events-none hidden md:inline-flex absolute bottom-14 left-1/2 z-20 -translate-x-1/2 rounded-full bg-[#3E0711] px-4 py-1.5 font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-[#F9F1E9] shadow-[0_8px_22px_rgba(62,7,17,0.22)] transition-all duration-300 group-hover:bg-[#520a18] group-hover:-translate-y-0.5 whitespace-nowrap">
                                  TAP TO INSPECT PIECES
                                </span>
                              </>
                            )}
                          </button>
                        </motion.div>
                      );
                    })}

                    {/* Clean White Circular Navigation Arrows (44px+ on Mobile) */}
                    <button
                      type="button"
                      onClick={goToPrevLook}
                      aria-label="Previous look"
                      className="absolute left-2 sm:left-3 z-40 inline-flex h-11 w-11 md:h-10 md:w-10 items-center justify-center rounded-full border border-[#E6DCD4] bg-white text-[#3E0711] shadow-[0_4px_14px_rgba(62,7,17,0.08)] transition-colors hover:border-[#3E0711] hover:bg-[#3E0711] hover:text-white cursor-pointer"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>

                    <button
                      type="button"
                      onClick={goToNextLook}
                      aria-label="Next look"
                      className="absolute right-2 sm:right-3 z-40 inline-flex h-11 w-11 md:h-10 md:w-10 items-center justify-center rounded-full border border-[#E6DCD4] bg-white text-[#3E0711] shadow-[0_4px_14px_rgba(62,7,17,0.08)] transition-colors hover:border-[#3E0711] hover:bg-[#3E0711] hover:text-white cursor-pointer"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </motion.div>

                  {/* Bottom Look Counter */}
                  <div className="mt-3 flex items-center justify-center gap-3">
                    <span className="tabular-price rounded-full border border-[#E5D9D0] bg-white px-3 py-1 font-sans text-[12px] font-semibold tracking-[0.12em] text-[#3E0711] md:border-0 md:bg-transparent md:px-0 md:py-0 md:text-xs md:font-medium md:tracking-[0.16em] md:text-[#6E5D54]">
                      Look {activeLookIndex + 1} of {looks.length}
                    </span>
                  </div>

                  {/* Mobile Horizontal Square Thumbnail Strip (56px Squares, 8px Gap, Snap Row < 768px) */}
                  <div
                    aria-label="Quick select look thumbnail"
                    className="mobile-scroll-fade mt-3 flex flex-nowrap overflow-x-auto no-scrollbar snap-x snap-mandatory gap-2 pb-1 -mx-5 px-5 scroll-px-5 sm:-mx-6 sm:px-6 sm:scroll-px-6 md:hidden"
                  >
                    {looks.map((look, index) => {
                      const isSelected = index === activeLookIndex;
                      return (
                        <button
                          key={`mobile-look-thumb-${look.id}`}
                          type="button"
                          onClick={() => setActiveLookIndex(index)}
                          aria-label={`Select look ${index + 1}: ${look.title}`}
                          aria-pressed={isSelected}
                          className={`snap-start relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border bg-[#F6EFEA] p-0.5 transition-all cursor-pointer ${isSelected
                            ? 'border-[#C9963B] bg-white ring-2 ring-[#C9963B] shadow-sm'
                            : 'border-[#E5D9D0] opacity-85 hover:opacity-100'
                            }`}
                        >
                          {!failedImages[look.modelImage] ? (
                            <img
                              src={look.modelImage}
                              alt={look.title}
                              loading="lazy"
                              className="h-full w-full rounded-lg object-contain object-bottom"
                            />
                          ) : (
                            <div
                              className="h-full w-full rounded-lg"
                              style={{ backgroundImage: look.fallbackGradient }}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              ) : (
                /* MODE 2: Single-Figure Hotspot Inspector & 360° Drag-to-Rotate */
                <motion.div
                  key={`stage-inspector-${activeLook.id}`}
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.45, ease: LUXURY_EASE }}
                  className="relative flex flex-col items-center"
                >
                  <div className="mb-3 flex flex-wrap items-center justify-center gap-2.5">
                    {isGiftingMood && activeLook.originMoodTitle && (
                      <HeritageOriginTag
                        inline
                        items={[
                          `From ${activeLook.originMoodTitle}`,
                          activeLook.weaveType,
                        ]}
                        compactItems={[activeLook.originMoodTitle]}
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setRotationDeg(0);
                        setAngleFrameIndex(0);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#E5D9D0] bg-white px-3.5 py-1.5 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-[#3E0711] shadow-xs cursor-pointer"
                    >
                      <RotateCw className="h-3 w-3 text-[#C9963B]" />
                      <span>
                        {isFrontView
                          ? '360° Drag to Rotate'
                          : 'Drag to Rotate · Tap to Reset'}
                      </span>
                    </button>
                  </div>

                  <div
                    onPointerDown={handleTurntablePointerDown}
                    onPointerMove={handleTurntablePointerMove}
                    onPointerUp={handleTurntablePointerUp}
                    onPointerCancel={handleTurntablePointerUp}
                    style={{ perspective: 1100 }}
                    className={`relative flex h-[380px] sm:h-[460px] md:h-[500px] lg:h-[540px] w-full max-w-[400px] items-end justify-center select-none touch-none ${isDraggingTurntable ? 'cursor-grabbing' : 'cursor-grab'
                      }`}
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-1 left-1/2 h-7 w-[72%] -translate-x-1/2 rounded-full"
                      style={{
                        background:
                          'radial-gradient(ellipse at center, rgba(62, 7, 17, 0.08) 0%, transparent 70%)',
                      }}
                    />

                    <div
                      style={{
                        transform: `rotateY(${rotationDeg}deg)`,
                        transformStyle: 'preserve-3d',
                        transition: isDraggingTurntable
                          ? 'none'
                          : 'transform 500ms cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                      className="relative flex h-full w-full items-end justify-center pb-3"
                    >
                      <CutoutFigure
                        look={activeLook}
                        imageSrc={activeInspectorImage}
                        hasError={Boolean(failedImages[activeInspectorImage])}
                        onError={() =>
                          setFailedImages((prev) => ({
                            ...prev,
                            [activeInspectorImage]: true,
                          }))
                        }
                      />

                      {Math.abs(rotationDeg) > 2 && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-200"
                          style={{
                            opacity: Math.min(0.45, Math.abs(rotationDeg) / 55),
                            background: `linear-gradient(${rotationDeg > 0 ? '105deg' : '255deg'
                              }, transparent 30%, rgba(228,183,101,0.35) 50%, transparent 70%)`,
                          }}
                        />
                      )}

                      {activeLook.hotspots.map((spot) => {
                        const isPinActive = activeHotspot === spot.number;
                        const tooltipOnLeft = spot.xPercent > 52;

                        return (
                          <div
                            key={spot.number}
                            style={{
                              left: `${spot.xPercent}%`,
                              top: `${spot.yPercent}%`,
                            }}
                            className={`absolute z-30 -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ${isFrontView
                              ? 'opacity-100 scale-100'
                              : 'opacity-0 scale-75 pointer-events-none'
                              }`}
                          >
                            <button
                              type="button"
                              onMouseEnter={() => setActiveHotspot(spot.number)}
                              onMouseLeave={() => setActiveHotspot(null)}
                              onFocus={() => setActiveHotspot(spot.number)}
                              onBlur={() => setActiveHotspot(null)}
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveHotspot((prev) =>
                                  prev === spot.number ? null : spot.number
                                );
                              }}
                              aria-label={`${spot.number}. ${spot.name} — ${formatINR(spot.price)}`}
                              className="group relative flex h-7 w-7 items-center justify-center rounded-full bg-white text-xs font-bold text-[#3E0711] shadow-[0_4px_14px_rgba(62,7,17,0.28)] cursor-pointer focus:outline-none"
                            >
                              <span
                                aria-hidden="true"
                                className={`absolute -inset-1.5 rounded-full border border-[#E4B765] transition-transform duration-300 ${isPinActive
                                  ? 'scale-125 opacity-100'
                                  : 'animate-pulse opacity-80'
                                  }`}
                              />
                              <span className="relative z-10">{spot.number}</span>
                            </button>

                            <AnimatePresence>
                              {isPinActive && (
                                <motion.div
                                  initial={{ opacity: 0, y: 4, scale: 0.96 }}
                                  animate={{ opacity: 1, y: 0, scale: 1 }}
                                  exit={{ opacity: 0, y: 4, scale: 0.96 }}
                                  transition={{ duration: 0.18 }}
                                  className={`pointer-events-none absolute top-1/2 z-40 -translate-y-1/2 w-48 rounded-xl border border-[#E4B765]/75 bg-[#3E0711]/95 px-3 py-2 text-left text-[#F9F1E9] shadow-xl backdrop-blur-sm ${tooltipOnLeft ? 'right-9' : 'left-9'
                                    }`}
                                >
                                  <span className="block font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-[#E4B765]">
                                    {spot.category}
                                  </span>
                                  <span className="mt-0.5 block font-serif text-sm leading-snug text-[#F9F1E9]">
                                    {spot.name}
                                  </span>
                                  <span className="tabular-price mt-0.5 block font-sans text-xs font-semibold text-[#E4B765]">
                                    {formatINR(spot.price)}
                                  </span>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* RIGHT PANEL (50% width) — Gold-Rimmed "Pieces in this Look" Showcase */}
          <div className="w-full lg:w-1/2">
            <div className="rounded-[20px] border border-[#C9963B]/35 bg-white p-5 sm:p-7 shadow-[0_16px_40px_rgba(43,8,14,0.07)]">
              {/* Top-Right Header */}
              <div className="flex items-start justify-between gap-4 border-b border-[#F2E9E1] pb-4">
                <div>
                  <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7A6356]">
                    PIECES IN THIS LOOK
                  </p>
                  <h3 className="mt-1 font-serif text-2xl sm:text-[28px] font-medium leading-tight text-[#2B080E]">
                    {activeLook.title}
                  </h3>
                </div>
                <span className="tabular-price shrink-0 rounded-full bg-[#F5EDE6] px-3 py-1 font-sans text-[11px] font-semibold tracking-[0.12em] text-[#3E0711]">
                  {activeLookIndex + 1} / {looks.length}
                </span>
              </div>

              {/* Stacked Cards on Mobile (12px Gap, 16px Padding) / Horizontal Flat-Lay Grid on Tablet & Desktop */}
              <div
                className={`mt-5 sm:mt-6 grid gap-3 sm:gap-4 ${isGiftingMood
                  ? 'grid-cols-1 sm:grid-cols-4'
                  : 'grid-cols-1 sm:grid-cols-3'
                  }`}
              >
                {displayedSpots.map((spot) => {
                  const colKey = `${activeLook.id}-col-${spot.number}`;
                  const isAdded = getCartItemsForPiece(spot.number).length > 0;
                  const zoom = getPieceMacroZoom(activeLook.moodSlug, spot.number);

                  return (
                    <div
                      key={colKey}
                      onMouseEnter={() => setActiveHotspot(spot.number)}
                      onMouseLeave={() => setActiveHotspot(null)}
                      className="group flex flex-col justify-between rounded-2xl border border-[#EFE4DA] bg-[#FDF9F5] p-4 text-left sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0"
                    >
                      {/* Real Photographic Macro-Focus Frame (1: Drape & Pallu, 2: Matching Blouse, 3: Jewellery / Accent) */}
                      <div className="flex items-start gap-3.5 sm:block">
                        <div
                          ref={(el) => {
                            cutoutRefs.current[colKey] = el;
                          }}
                          className="relative h-24 w-24 shrink-0 sm:h-auto sm:w-full sm:mx-auto sm:mb-3.5 aspect-square overflow-hidden rounded-[14px] bg-[#F6EFEA] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1"
                        >
                          {!failedImages[activeLook.modelImage] ? (
                            <img
                              src={activeLook.modelImage}
                              alt={spot.name}
                              loading="lazy"
                              decoding="async"
                              draggable={false}
                              onError={() =>
                                setFailedImages((prev) => ({
                                  ...prev,
                                  [activeLook.modelImage]: true,
                                }))
                              }
                              style={{
                                transform: `scale(${zoom.scale})`,
                                transformOrigin: zoom.origin,
                                imageRendering:
                                  'high-quality' as React.CSSProperties['imageRendering'],
                              }}
                              className="h-full w-full object-contain object-center select-none"
                            />
                          ) : (
                            <div
                              className="h-full w-full rounded-[14px]"
                              style={{ backgroundImage: activeLook.fallbackGradient }}
                            />
                          )}

                          <span className="absolute top-[8px] left-[8px] sm:top-[10px] sm:left-[10px] z-10 flex h-5 w-5 items-center justify-center rounded-full border border-[#E5D9D0] bg-white font-sans text-[11px] font-bold text-[#3E0711] shadow-xs">
                            {spot.number}
                          </span>
                        </div>

                        {/* Piece Name & Craft Subtitle */}
                        <div className="min-w-0 flex-1">
                          <p
                            title={spot.name}
                            aria-label={spot.name}
                            className="font-serif text-[18px] sm:font-sans sm:text-[13px] font-medium sm:font-bold leading-snug text-[#2B080E] line-clamp-2 sm:min-h-[36px]"
                          >
                            {spot.name}
                          </p>
                          <p className="mt-1 sm:mt-0.5 font-sans text-[13px] sm:text-[11px] text-[#7A6356] line-clamp-1">
                            {spot.subtitle}
                          </p>
                          <p className="tabular-price mt-1.5 font-sans text-[14px] font-semibold text-[#3E0711]">
                            {formatINR(spot.price)}
                          </p>
                        </div>
                      </div>

                      {/* Quick Option Selector Pill + Individual ADD Button */}
                      <div className="mt-3 space-y-2.5">
                        {spot.number === 1 ? (
                          <div className="flex flex-wrap items-center justify-start gap-1.5">
                            {(['Classic 6m', 'Pre-Draped'] as const).map((opt) => (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => setSareeDrapeOption(opt)}
                                className={`min-h-[32px] sm:min-h-0 rounded-full px-3 py-1 sm:px-2 sm:py-0.5 font-sans text-[12px] sm:text-[10px] font-medium transition-colors cursor-pointer ${sareeDrapeOption === opt
                                  ? 'bg-[#3E0711] text-[#F9F1E9]'
                                  : 'border border-[#E5D9D0] bg-[#FAF5F0] text-[#5C4D46] hover:border-[#3E0711]/50'
                                  }`}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                        ) : spot.number === 2 ? (
                          <div className="flex flex-wrap items-center justify-start gap-1.5">
                            {(['XS', 'S', 'M', 'L'] as const).map((size) => (
                              <button
                                key={size}
                                type="button"
                                onClick={() => setBlouseSize(size)}
                                className={`min-h-[32px] min-w-[36px] sm:min-h-0 sm:min-w-0 rounded-full px-2.5 py-1 sm:px-2 sm:py-0.5 font-sans text-[12px] sm:text-[10px] font-medium transition-colors cursor-pointer ${blouseSize === size
                                  ? 'bg-[#3E0711] text-[#F9F1E9]'
                                  : 'border border-[#E5D9D0] bg-[#FAF5F0] text-[#5C4D46] hover:border-[#3E0711]/50'
                                  }`}
                              >
                                {size}
                              </button>
                            ))}
                          </div>
                        ) : (
                          <div className="flex items-center justify-start">
                            <span className="rounded-full border border-[#E5D9D0] bg-[#FAF5F0] px-2.5 py-0.5 font-sans text-[12px] sm:text-[10px] font-medium text-[#5C4D46]">
                              Standard
                            </span>
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => handleToggleSinglePiece(spot)}
                          aria-label={
                            isAdded
                              ? `Remove ${spot.name} from bag`
                              : `Add ${spot.name} to bag`
                          }
                          className={`group/btn w-full min-h-[44px] py-2 font-sans text-[12px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer rounded-full sm:rounded-none ${isAdded
                            ? 'border border-[#3E0711] bg-[#3E0711] text-[#F9F1E9] hover:border-[#6B1222] hover:bg-[#6B1222]'
                            : 'border border-[#3E0711] bg-transparent text-[#3E0711] hover:bg-[#3E0711] hover:text-[#F9F1E9]'
                            }`}
                        >
                          {isAdded ? (
                            <>
                              <span className="group-hover/btn:hidden">✓ IN BAG</span>
                              <span className="hidden group-hover/btn:inline">✕ REMOVE</span>
                            </>
                          ) : (
                            'ADD'
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}

                {/* Column 4 (Gifting Edit Only): Royal Keepsake Silk Gift Box */}
                {isGiftingMood && (
                  <div className="group flex flex-col justify-between rounded-2xl border border-[#EFE4DA] bg-[#FDF9F5] p-4 text-left sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0">
                    <div className="flex items-start gap-3.5 sm:block">
                      <div
                        ref={(el) => {
                          cutoutRefs.current[`${activeLook.id}-col-giftbox`] = el;
                        }}
                        className="relative flex h-24 w-24 shrink-0 sm:h-auto sm:w-full sm:mx-auto sm:mb-3.5 aspect-square items-center justify-center overflow-hidden rounded-[14px] bg-[#F6EFEA] p-[14px] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1"
                      >
                        <SilkGiftBoxVisual className="h-full w-full [filter:drop-shadow(0_6px_12px_rgba(43,8,14,0.08))]" />
                        <span className="absolute top-[8px] left-[8px] sm:top-[10px] sm:left-[10px] z-10 flex h-5 w-5 items-center justify-center rounded-full border border-[#E5D9D0] bg-white font-sans text-[11px] font-bold text-[#3E0711] shadow-xs">
                          4
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="font-serif text-[18px] sm:font-sans sm:text-[13px] font-medium sm:font-bold leading-snug text-[#2B080E] line-clamp-2 sm:min-h-[36px]">
                          Royal Keepsake Silk Gift Box
                        </p>
                        <p className="mt-1 sm:mt-0.5 font-sans text-[13px] sm:text-[11px] text-[#7A6356] line-clamp-1">
                          Zari Ribbon &amp; Crest Seal
                        </p>
                        <p className="tabular-price mt-1.5 font-sans text-[14px] font-semibold text-[#3E0711]">
                          ₹650
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 space-y-2.5">
                      <div className="flex items-center justify-start">
                        <span className="rounded-full border border-[#E5D9D0] bg-[#FAF5F0] px-2.5 py-0.5 font-sans text-[12px] sm:text-[10px] font-medium text-[#5C4D46]">
                          Silk Box
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={handleToggleGiftBoxColumn}
                        aria-label={
                          isGiftBoxInBag
                            ? 'Remove Royal Keepsake Silk Gift Box from bag'
                            : 'Add Royal Keepsake Silk Gift Box to bag'
                        }
                        className={`group/btn w-full min-h-[44px] py-2 font-sans text-[12px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer rounded-full sm:rounded-none ${isGiftBoxInBag
                          ? 'border border-[#3E0711] bg-[#3E0711] text-[#F9F1E9] hover:border-[#6B1222] hover:bg-[#6B1222]'
                          : 'border border-[#3E0711] bg-transparent text-[#3E0711] hover:bg-[#3E0711] hover:text-[#F9F1E9]'
                          }`}
                      >
                        {isGiftBoxInBag ? (
                          <>
                            <span className="group-hover/btn:hidden">✓ IN BAG</span>
                            <span className="hidden group-hover/btn:inline">✕ REMOVE</span>
                          </>
                        ) : (
                          'ADD'
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Optional Personal Gift Note & Attar Extras (Gifting Edit) */}
              {isGiftingMood && (
                <div className="mt-5 space-y-2.5 border-t border-[#F2E9E1] pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setGiftCardSelected((prev) => !prev)}
                      className="inline-flex items-center gap-2 font-sans text-xs font-medium text-[#3E0711] cursor-pointer"
                    >
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded-full border ${giftCardSelected
                          ? 'border-[#3E0711] bg-[#3E0711] text-white'
                          : 'border-[#C9B7AA]'
                          }`}
                      >
                        {giftCardSelected && <Check className="h-2.5 w-2.5 stroke-[2.5]" />}
                      </span>
                      <span>
                        Calligraphy Gift Card{' '}
                        <span className="text-[#9E6B1E]">(Complimentary)</span>
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setAttarSelected((prev) => !prev)}
                      className="inline-flex items-center gap-2 font-sans text-xs font-medium text-[#3E0711] cursor-pointer"
                    >
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded-full border ${attarSelected
                          ? 'border-[#3E0711] bg-[#3E0711] text-white'
                          : 'border-[#C9B765]'
                          }`}
                      >
                        {attarSelected && <Check className="h-2.5 w-2.5 stroke-[2.5]" />}
                      </span>
                      <span>
                        Mogra &amp; Sandalwood Attar{' '}
                        <span className="tabular-price text-[#7A6356]">(+₹450)</span>
                      </span>
                    </button>
                  </div>

                  {giftCardSelected && (
                    <input
                      type="text"
                      maxLength={140}
                      value={giftMessage}
                      onChange={(e) => setGiftMessage(e.target.value)}
                      placeholder="Write your personal gift message (Devanagari or English)..."
                      aria-label="Personal calligraphy gift card message"
                      className="w-full rounded-xl border border-[#E5D9D0] bg-[#FAF5F0] px-3 py-2 font-sans text-xs text-[#2B080E] placeholder:text-[#7A6356]/75 focus:border-[#3E0711] focus:outline-none"
                    />
                  )}
                </div>
              )}

              {/* Smart Bottom Action Bar (0 added -> Full Look | Partial -> Remaining Pieces | All -> Remove All) */}
              <div className="mt-6 border-t border-[#F2E9E1] pt-5">
                <button
                  type="button"
                  onClick={handleFullLookAction}
                  className={`inline-flex w-full min-h-[48px] items-center justify-center gap-2.5 rounded-full px-6 py-3.5 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#F9F1E9] shadow-[0_10px_28px_rgba(62,7,17,0.2)] transition-colors cursor-pointer ${remainingCount === 0
                    ? 'bg-[#3E0711] hover:bg-[#6B1222]'
                    : 'bg-[#3E0711] hover:bg-[#520a18]'
                    }`}
                >
                  {remainingCount === 0 ? (
                    <>
                      <Check className="h-4 w-4 text-[#E4B765]" />
                      <span>✓ FULL LOOK IN BAG • REMOVE ALL</span>
                    </>
                  ) : addedPieceCount > 0 ? (
                    <>
                      <ShoppingBag className="h-4 w-4 text-[#E4B765]" />
                      <span className="tabular-price">
                        ADD REMAINING PIECES TO BAG • {formatINR(remainingPrice)}
                      </span>
                    </>
                  ) : isGiftingMood ? (
                    <>
                      <Gift className="h-4 w-4 text-[#E4B765]" />
                      <span className="tabular-price">
                        ADD GIFT BOX TO BAG • {formatINR(remainingPrice)}
                      </span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4 text-[#E4B765]" />
                      <span className="tabular-price">
                        ADD FULL LOOK TO BAG • {formatINR(remainingPrice)}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Custom Anusaya Textile Luxury Shopping Bag (Desktop/Tablet Only; Mobile uses Sticky Bottom Bar) */}
      <div className="hidden md:block">
        <AnusayaLuxuryBag
          visible={bagVisible}
          bounceTick={bagBounceTick}
          droppedCount={totalBagCount}
          mouthRef={bagMouthRef}
          onOpenBag={onOpenCart}
          raisedAboveSnackbar={Boolean(undoToast)}
        />
      </div>

      {/* Mobile Sticky Quick-Bag Action Bar (Appears After Scrolling Past Hero, Hidden >= 768px) */}
      {scrolledPastHero && (
        <div
          aria-label="Active look quick bag bar"
          className="fixed bottom-0 left-0 right-0 z-[55] border-t border-[#C9963B]/35 bg-[#F9F1E9]/96 px-4 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(43,8,14,0.12)] backdrop-blur-md md:hidden"
        >
          <div className="mx-auto flex h-12 max-w-lg items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="truncate font-serif text-[14px] font-medium text-[#2B080E]">
                {activeLook.title}
              </p>
              <p className="tabular-price font-sans text-[13px] font-semibold text-[#3E0711]">
                {formatINR(remainingCount === 0 ? fullLookPrice : remainingPrice)}
              </p>
            </div>

            <button
              type="button"
              onClick={remainingCount === 0 ? onOpenCart : handleFullLookAction}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#3E0711] px-4 font-sans text-[12px] font-semibold uppercase tracking-[0.08em] text-[#F9F1E9] shadow-sm transition-colors hover:bg-[#520a18] cursor-pointer whitespace-nowrap"
            >
              <ShoppingBag className="h-4 w-4 text-[#E4B765]" />
              <span>
                {remainingCount === 0
                  ? `View Bag${totalBagCount > 0 ? ` (${totalBagCount})` : ''}`
                  : addedPieceCount > 0
                    ? `Add Rest`
                    : `Add Look`}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Quick Undo Snackbar (3.5s) */}
      <AnimatePresence>
        {undoToast && (
          <motion.div
            key={undoToast.id}
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.25, ease: LUXURY_EASE }}
            className={`fixed left-1/2 z-[65] flex w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 items-center justify-between gap-3 rounded-full border border-[#E4B765]/75 bg-[#2B080E]/95 px-4 py-2.5 text-[#F9F1E9] shadow-[0_14px_34px_rgba(43,8,14,0.38)] backdrop-blur-md ${scrolledPastHero
              ? 'bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:bottom-5'
              : 'bottom-4 sm:bottom-5'
              }`}
          >
            <div className="flex min-w-0 items-center gap-2">
              <Check className="h-4 w-4 shrink-0 text-[#E4B765]" />
              <span className="truncate font-sans text-xs font-medium">
                {undoToast.message}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <button
                type="button"
                onClick={handleUndoClick}
                className="font-sans text-xs font-bold uppercase tracking-[0.14em] text-[#E4B765] underline underline-offset-4 transition-colors hover:text-white cursor-pointer"
              >
                UNDO
              </button>
              <button
                type="button"
                onClick={() => setUndoToast(null)}
                aria-label="Dismiss notification"
                className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#F9F1E9]/70 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Flying Product Clones (Bidirectional: Into Bag OR Gliding Back Out on Remove) */}
      {flyingClones.map((clone) => (
        <motion.div
          key={clone.id}
          aria-hidden="true"
          initial={
            clone.direction === 'out'
              ? {
                left: clone.targetX,
                top: clone.targetY,
                scale: 0.25,
                opacity: 0.35,
              }
              : {
                left: clone.startX,
                top: clone.startY,
                scale: 1,
                opacity: 1,
              }
          }
          animate={
            clone.direction === 'out'
              ? {
                left: [clone.targetX, clone.midX, clone.startX],
                top: [clone.targetY, clone.midY, clone.startY],
                scale: [0.25, 0.78, 1],
                opacity: [0.35, 0.96, 0.05],
              }
              : {
                left: [clone.startX, clone.midX, clone.targetX],
                top: [clone.startY, clone.midY, clone.targetY],
                scale: [1, 0.72, 0.2],
                opacity: [1, 0.96, 0.1],
              }
          }
          transition={{
            duration: 0.65,
            times: [0, 0.45, 1],
            ease: LUXURY_EASE,
          }}
          style={{
            width: clone.width,
            height: clone.height,
          }}
          className="pointer-events-none fixed z-[55] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[14px] bg-[#F6EFEA] shadow-lg"
        >
          {clone.isGiftBox ? (
            <SilkGiftBoxVisual className="h-full w-full p-2" />
          ) : (
            <img
              src={clone.image}
              alt=""
              style={{
                transform: `scale(${clone.zoomScale})`,
                transformOrigin: clone.zoomOrigin,
                imageRendering:
                  'high-quality' as React.CSSProperties['imageRendering'],
              }}
              className="h-full w-full object-contain object-center"
            />
          )}
        </motion.div>
      ))}
    </section>
  );
};
