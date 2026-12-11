import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, type PanInfo } from 'motion/react';
import {
  ArrowLeft,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Gift,
  RotateCw,
  ShoppingBag,
  Sparkles,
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

interface TryTheLookSectionProps {
  activeMood: MoodSlug;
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
  transitionTick,
  cartItems,
  onSelectMood,
  onAddItemsToCart,
  onRemoveItemsFromCart,
  onOpenCart,
  onChangeMoodClick,
}) => {
  const [activeLookIndex, setActiveLookIndex] = useState(0);
  const [inspecting, setInspecting] = useState(false);
  const [activeHotspot, setActiveHotspot] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [moodMenuOpen, setMoodMenuOpen] = useState(false);
  const moodMenuRef = useRef<HTMLDivElement | null>(null);

  // Per-look quick options
  const [sareeDrapeOption, setSareeDrapeOption] = useState<'Classic 6m' | 'Pre-Draped'>('Classic 6m');
  const [blouseSize, setBlouseSize] = useState<'XS' | 'S' | 'M' | 'L'>('M');

  // Gifting Edit extras (Silk Box is Column 4; Card & Attar sit neatly below)
  const [giftCardSelected, setGiftCardSelected] = useState(true);
  const [giftMessage, setGiftMessage] = useState('');
  const [attarSelected, setAttarSelected] = useState(false);

  // Custom Luxury Bag, Dual-Direction Flight State & 3.5s Undo Snackbar
  const [bagVisible, setBagVisible] = useState(false);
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

  // Reset carousel to Look #1 & close inspector when mood changes
  useEffect(() => {
    setActiveLookIndex(0);
    setInspecting(false);
    setActiveHotspot(null);
    setRotationDeg(0);
    setAngleFrameIndex(0);
    setMoodMenuOpen(false);
    setGiftCardSelected(true);
    setAttarSelected(false);
    setGiftMessage('');
  }, [activeMood, transitionTick]);

  // Reset rotation & hover pin when switching between looks
  useEffect(() => {
    setActiveHotspot(null);
    setRotationDeg(0);
    setAngleFrameIndex(0);
  }, [activeLook.id]);

  // Close CHANGE MOOD dropdown on outside click or Escape
  useEffect(() => {
    if (!moodMenuOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        moodMenuRef.current &&
        !moodMenuRef.current.contains(event.target as Node)
      ) {
        setMoodMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMoodMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [moodMenuOpen]);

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
      className="scroll-mt-24 relative w-full overflow-hidden border-t border-[#E5D9D0] bg-[#F9F3EE] py-16 md:py-24 px-6 md:px-12 lg:px-16"
    >
      <div className="relative z-10 mx-auto max-w-[1440px]">
        {/* Split-Screen 50% Left / 50% Right Stage Layout */}
        <div className="flex flex-col gap-10 lg:flex-row lg:items-center lg:gap-10">
          {/* LEFT STAGE (50% width) */}
          <div className="w-full lg:w-1/2">
            {/* Top-Left Dynamic Header */}
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <AnimatePresence mode="wait">
                {!inspecting ? (
                  <motion.div
                    key={`header-carousel-${activeMood}-${transitionTick}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.35, ease: LUXURY_EASE }}
                  >
                    <p className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-[#7A6356]">
                      STYLED HEAD TO TOE
                    </p>
                    <h2
                      id="try-look-heading"
                      className="mt-1.5 font-serif text-[36px] sm:text-[42px] lg:text-[46px] font-normal leading-[1.06] text-[#2B080E]"
                    >
                      Try the <span className="italic">Look.</span>
                    </h2>
                    <p className="mt-2 font-sans text-sm text-[#5C4D46]">
                      {isGiftingMood
                        ? 'All fifty signature looks, curated for timeless gifting. Tap a look to customize your gift box.'
                        : 'Ten looks, styled head to toe. Tap a look to see the pieces.'}
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key={`header-inspector-${activeLook.id}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.35, ease: LUXURY_EASE }}
                  >
                    <p className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-[#7A6356]">
                      STYLED HEAD TO TOE
                    </p>
                    <h2
                      id="try-look-heading"
                      className="mt-1.5 font-serif text-[30px] sm:text-[36px] lg:text-[40px] font-normal leading-[1.08] text-[#2B080E]"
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
                      className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#E5D9D0] bg-white px-4 py-1.5 font-sans text-[11px] font-medium text-[#3E0711] shadow-xs transition-colors hover:border-[#3E0711] hover:bg-[#3E0711] hover:text-[#F9F1E9] cursor-pointer"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>Back to all looks</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Active Mood Pill + CHANGE MOOD Dropdown */}
              <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-end shrink-0">
                <motion.span
                  key={`mood-badge-${activeMood}-${transitionTick}`}
                  initial={{ scale: 0.96, opacity: 0.7 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.4, ease: LUXURY_EASE }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E5D9D0] bg-white px-3.5 py-1.5 font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-[#3E0711] shadow-[0_2px_10px_rgba(62,7,17,0.06)] whitespace-nowrap"
                >
                  <Sparkles className="h-3 w-3 text-[#C9963B]" />
                  <span>{moodMeta.title}</span>
                </motion.span>

                <div ref={moodMenuRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setMoodMenuOpen((prev) => !prev)}
                    aria-expanded={moodMenuOpen}
                    aria-haspopup="menu"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E5D9D0] bg-white/85 px-3 py-1.5 font-sans text-[10px] font-semibold uppercase tracking-[0.16em] text-[#4A3531] shadow-xs transition-colors hover:border-[#C9963B] hover:text-[#3E0711] cursor-pointer whitespace-nowrap"
                  >
                    <span>CHANGE MOOD</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-200 ${
                        moodMenuOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence>
                    {moodMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 4, scale: 0.98 }}
                        transition={{ duration: 0.18, ease: LUXURY_EASE }}
                        role="menu"
                        aria-label="Switch saree mood"
                        className="absolute left-0 sm:left-auto sm:right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-[#E5D9D0] bg-white py-2 shadow-[0_14px_38px_rgba(62,7,17,0.12)]"
                      >
                        {(Object.values(TRY_THE_LOOK_MOODS)).map((mood) => {
                          const isCurrent = mood.slug === activeMood;
                          return (
                            <button
                              key={mood.slug}
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setMoodMenuOpen(false);
                                onSelectMood(mood.slug);
                              }}
                              className={`flex w-full items-center justify-between px-4 py-2.5 text-left transition-colors cursor-pointer ${
                                isCurrent
                                  ? 'bg-[#F6EFEA] text-[#3E0711]'
                                  : 'text-[#3E0711] hover:bg-[#F6EFEA]'
                              }`}
                            >
                              <div>
                                <span className="block font-sans text-[11px] font-semibold uppercase tracking-[0.16em]">
                                  {mood.title}
                                </span>
                                <span className="block font-sans text-[10px] text-[#6E5D54]">
                                  {mood.subtitle}
                                </span>
                              </div>
                              {isCurrent && (
                                <Check className="h-3.5 w-3.5 shrink-0 text-[#C9963B]" />
                              )}
                            </button>
                          );
                        })}

                        <div className="mt-1 border-t border-[#E5D9D0] pt-1">
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setMoodMenuOpen(false);
                              onChangeMoodClick();
                            }}
                            className="flex w-full items-center justify-between px-4 py-2 font-sans text-[10px] font-semibold uppercase tracking-[0.16em] text-[#4A3531] hover:bg-[#F6EFEA] cursor-pointer"
                          >
                            <span>View All Mood Archways</span>
                            <ArrowUp className="h-3 w-3" />
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>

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
                    className="relative flex h-[430px] sm:h-[500px] lg:h-[540px] w-full items-center justify-center overflow-hidden select-none touch-pan-y focus:outline-none"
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
                          className="absolute bottom-4 flex h-[390px] sm:h-[460px] lg:h-[500px] w-[230px] sm:w-[270px] lg:w-[305px] flex-col items-center justify-end"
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
                            {/* Collection Origin Pill on Active Mannequin (Gifting Edit) */}
                            {isCenter && isGiftingMood && look.originMoodTitle && (
                              <span className="pointer-events-none absolute -top-2 left-1/2 z-20 -translate-x-1/2 rounded-full border border-[#E5D9D0] bg-white px-3 py-1 font-sans text-[9px] font-semibold uppercase tracking-[0.18em] text-[#3E0711] whitespace-nowrap shadow-[0_2px_10px_rgba(62,7,17,0.08)]">
                                FROM {look.originMoodTitle.toUpperCase()}
                              </span>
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
                              <span className="pointer-events-none absolute bottom-5 left-1/2 z-20 -translate-x-1/2 rounded-full bg-[#3E0711] px-4 py-1.5 font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-[#F9F1E9] shadow-[0_8px_22px_rgba(62,7,17,0.22)] transition-all duration-300 group-hover:bg-[#520a18] group-hover:-translate-y-0.5 whitespace-nowrap">
                                TAP TO INSPECT PIECES
                              </span>
                            )}
                          </button>
                        </motion.div>
                      );
                    })}

                    {/* Clean White Circular Navigation Arrows */}
                    <button
                      type="button"
                      onClick={goToPrevLook}
                      aria-label="Previous look"
                      className="absolute left-1 sm:left-3 z-40 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E6DCD4] bg-white text-[#3E0711] shadow-[0_4px_14px_rgba(62,7,17,0.08)] transition-colors hover:border-[#3E0711] hover:bg-[#3E0711] hover:text-white cursor-pointer"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>

                    <button
                      type="button"
                      onClick={goToNextLook}
                      aria-label="Next look"
                      className="absolute right-1 sm:right-3 z-40 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E6DCD4] bg-white text-[#3E0711] shadow-[0_4px_14px_rgba(62,7,17,0.08)] transition-colors hover:border-[#3E0711] hover:bg-[#3E0711] hover:text-white cursor-pointer"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </motion.div>

                  {/* Bottom Look Counter */}
                  <div className="mt-2 flex items-center justify-center gap-3">
                    <span className="tabular-price font-sans text-xs font-medium tracking-[0.16em] text-[#6E5D54]">
                      {activeLookIndex + 1} / {looks.length}
                    </span>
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
                      <span className="inline-flex items-center rounded-full border border-[#E5D9D0] bg-white px-3.5 py-1.5 font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-[#3E0711] shadow-xs">
                        FROM {activeLook.originMoodTitle.toUpperCase()}
                      </span>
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
                    className={`relative flex h-[430px] sm:h-[500px] lg:h-[540px] w-full max-w-[400px] items-end justify-center select-none touch-none ${
                      isDraggingTurntable ? 'cursor-grabbing' : 'cursor-grab'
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
                            background: `linear-gradient(${
                              rotationDeg > 0 ? '105deg' : '255deg'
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
                            className={`absolute z-30 -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ${
                              isFrontView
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
                                className={`absolute -inset-1.5 rounded-full border border-[#E4B765] transition-transform duration-300 ${
                                  isPinActive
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
                                  className={`pointer-events-none absolute top-1/2 z-40 -translate-y-1/2 w-48 rounded-xl border border-[#E4B765]/75 bg-[#3E0711]/95 px-3 py-2 text-left text-[#F9F1E9] shadow-xl backdrop-blur-sm ${
                                    tooltipOnLeft ? 'right-9' : 'left-9'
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

          {/* RIGHT PANEL (50% width) — Spacious Horizontal Flat-Lay "Pieces in this Look" Showcase */}
          <div className="w-full lg:w-1/2">
            <div className="rounded-[20px] border border-[#E5D9D0]/90 bg-white p-5 sm:p-7 shadow-[0_12px_35px_rgba(62,7,17,0.06)]">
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

              {/* Horizontal Flat-Lay Cutout Grid (3 Columns, + Column 4 Gift Box in Gifting Edit) */}
              <div
                className={`mt-6 grid gap-4 ${
                  isGiftingMood
                    ? 'grid-cols-2 sm:grid-cols-4'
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
                      className="group flex flex-col justify-between text-center sm:text-left"
                    >
                      {/* Real Photographic Macro-Focus Frame (1: Drape & Pallu, 2: Matching Blouse, 3: Jewellery / Accent) */}
                      <div>
                        <div
                          ref={(el) => {
                            cutoutRefs.current[colKey] = el;
                          }}
                          className="relative mx-auto mb-3.5 aspect-square w-full overflow-hidden rounded-[14px] bg-[#F6EFEA] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1"
                        >
                          {!failedImages[activeLook.modelImage] ? (
                            <img
                              src={activeLook.modelImage}
                              alt={spot.name}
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

                          <span className="absolute top-[10px] left-[10px] z-10 flex h-5 w-5 items-center justify-center rounded-full border border-[#E5D9D0] bg-white font-sans text-[10px] font-bold text-[#3E0711] shadow-xs">
                            {spot.number}
                          </span>
                        </div>

                        {/* Piece Name & Craft Subtitle */}
                        <p className="font-sans text-[13px] font-bold leading-snug text-[#2B080E] line-clamp-2 min-h-[36px]">
                          {spot.name}
                        </p>
                        <p className="mt-0.5 font-sans text-[11px] text-[#7A6356] line-clamp-1">
                          {spot.subtitle}
                        </p>
                        <p className="tabular-price mt-1.5 font-sans text-sm font-semibold text-[#3E0711]">
                          {formatINR(spot.price)}
                        </p>
                      </div>

                      {/* Quick Option Selector Pill + Individual ADD Button */}
                      <div className="mt-3 space-y-2.5">
                        {spot.number === 1 ? (
                          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1">
                            {(['Classic 6m', 'Pre-Draped'] as const).map((opt) => (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => setSareeDrapeOption(opt)}
                                className={`rounded-full px-2 py-0.5 font-sans text-[10px] font-medium transition-colors cursor-pointer ${
                                  sareeDrapeOption === opt
                                    ? 'bg-[#3E0711] text-[#F9F1E9]'
                                    : 'border border-[#E5D9D0] bg-[#FAF5F0] text-[#5C4D46] hover:border-[#3E0711]/50'
                                }`}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                        ) : spot.number === 2 ? (
                          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1">
                            {(['XS', 'S', 'M', 'L'] as const).map((size) => (
                              <button
                                key={size}
                                type="button"
                                onClick={() => setBlouseSize(size)}
                                className={`rounded-full px-2 py-0.5 font-sans text-[10px] font-medium transition-colors cursor-pointer ${
                                  blouseSize === size
                                    ? 'bg-[#3E0711] text-[#F9F1E9]'
                                    : 'border border-[#E5D9D0] bg-[#FAF5F0] text-[#5C4D46] hover:border-[#3E0711]/50'
                                }`}
                              >
                                {size}
                              </button>
                            ))}
                          </div>
                        ) : (
                          <div className="flex items-center justify-center sm:justify-start">
                            <span className="rounded-full border border-[#E5D9D0] bg-[#FAF5F0] px-2.5 py-0.5 font-sans text-[10px] font-medium text-[#5C4D46]">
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
                          className={`group/btn w-full py-2 font-sans text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                            isAdded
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
                  <div className="group flex flex-col justify-between text-center sm:text-left">
                    <div>
                      <div
                        ref={(el) => {
                          cutoutRefs.current[`${activeLook.id}-col-giftbox`] = el;
                        }}
                        className="relative mx-auto mb-3.5 flex aspect-square w-full items-center justify-center overflow-hidden rounded-[14px] bg-[#F6EFEA] p-[14px] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1"
                      >
                        <SilkGiftBoxVisual className="h-full w-full [filter:drop-shadow(0_6px_12px_rgba(43,8,14,0.08))]" />
                        <span className="absolute top-[10px] left-[10px] z-10 flex h-5 w-5 items-center justify-center rounded-full border border-[#E5D9D0] bg-white font-sans text-[10px] font-bold text-[#3E0711] shadow-xs">
                          4
                        </span>
                      </div>

                      <p className="font-sans text-[13px] font-bold leading-snug text-[#2B080E] line-clamp-2 min-h-[36px]">
                        Royal Keepsake Silk Gift Box
                      </p>
                      <p className="mt-0.5 font-sans text-[11px] text-[#7A6356] line-clamp-1">
                        Zari Ribbon &amp; Crest Seal
                      </p>
                      <p className="tabular-price mt-1.5 font-sans text-sm font-semibold text-[#3E0711]">
                        ₹650
                      </p>
                    </div>

                    <div className="mt-3 space-y-2.5">
                      <div className="flex items-center justify-center sm:justify-start">
                        <span className="rounded-full border border-[#E5D9D0] bg-[#FAF5F0] px-2.5 py-0.5 font-sans text-[10px] font-medium text-[#5C4D46]">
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
                        className={`group/btn w-full py-2 font-sans text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                          isGiftBoxInBag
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
                        className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                          giftCardSelected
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
                        className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                          attarSelected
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
                  className={`inline-flex w-full items-center justify-center gap-2.5 rounded-full px-6 py-3.5 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#F9F1E9] shadow-[0_10px_28px_rgba(62,7,17,0.2)] transition-colors cursor-pointer ${
                    remainingCount === 0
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

      {/* Custom Anusaya Textile Luxury Shopping Bag Catching Dropped Cutouts (Clickable to Open Drawer) */}
      <AnusayaLuxuryBag
        visible={bagVisible}
        bounceTick={bagBounceTick}
        droppedCount={totalBagCount}
        mouthRef={bagMouthRef}
        onOpenBag={onOpenCart}
        raisedAboveSnackbar={Boolean(undoToast)}
      />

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
            className="fixed bottom-4 sm:bottom-5 left-1/2 z-[65] flex w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 items-center justify-between gap-3 rounded-full border border-[#E4B765]/75 bg-[#2B080E]/95 px-4 py-2.5 text-[#F9F1E9] shadow-[0_14px_34px_rgba(43,8,14,0.38)] backdrop-blur-md"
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
