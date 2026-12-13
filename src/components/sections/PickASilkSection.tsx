import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, ChevronLeft, ChevronRight, Heart, Plus, X } from 'lucide-react';
import { formatINR } from '../../data/mockData';
import type { MoodSlug } from '../../data/tryTheLookData';
import type { CartItem } from '../../types/store';

export const TUNING = {
  helperText: 'Drag to glide, poke the silk, or tap + to drop a saree into your bag.',
  cardGapPx: 14,
  desktopCard: { width: 195, height: 300 },
  tabletCard: { width: 170, height: 265 },
  mobileCard: { width: 160, height: 260 },
  borderRadiusPx: 18,
  perspectivePx: 1400,
  friction: 0.92,
  wheelImpulseFactor: 1.05,
  restArc: {
    rotateZPerUnit: 2.2,
    translateYQuad: 3,
    rotateYPerUnit: -6,
  },
  whipMotion: {
    rotateZVelocityFactor: 0.02,
    maxRotateZDeg: 12,
    skewXVelocityFactor: 0.01,
    maxSkewXDeg: 8,
    blurVelocityFactor: 0.04,
    maxBlurPx: 4,
    ribbonLagMs: 20,
    settleSpring: { stiffness: 120, damping: 16 },
  },
  hover: {
    liftYPx: -18,
    scale: 1.06,
    maxTiltDeg: 8,
    spring: { stiffness: 300, damping: 24 },
    neighborPushPx: 10,
    modelParallaxPx: 6,
    titleParallaxPx: 4,
  },
  press: {
    scale: 0.96,
    translateZPx: -20,
    jellyScaleY: 0.98,
    jellyMaxSkewDeg: 3.5,
  },
  entrance: {
    visibilityThreshold: 0.25,
    staggerMs: 70,
    bunchedOverlapPx: -40,
    startYPx: 90,
    startScale: 0.92,
    startBlurPx: 6,
    spring: { stiffness: 140, damping: 18 },
  },
} as const;

interface SilkDeckCardSpec {
  id: string;
  lookId: string;
  titleLines: [string, string];
  craftTag: string;
  weaveType: string;
  bgHex: string;
  isLightBg?: boolean;
  image: string;
  priceINR: number;
  moodSlug: Exclude<MoodSlug, 'gifting-edit'>;
  lookIndex: number;
}

const SILK_DECK_CARDS: SilkDeckCardSpec[] = [
  {
    id: 'paithani-peacock',
    lookId: 'royal-heritage-look-2',
    titleLines: ['PAITHANI', 'PEACOCK'],
    craftTag: 'Yeola Handloom · Rich Drape',
    weaveType: 'Pure Katan Banarasi Brocade',
    bgHex: '#146C43',
    image: '/images/royal-heritage/2.webp',
    priceINR: 46800,
    moodSlug: 'royal-heritage',
    lookIndex: 1,
  },
  {
    id: 'kanjivaram-bridal',
    lookId: 'wedding-edit-look-2',
    titleLines: ['KANJIVARAM', 'BRIDAL'],
    craftTag: '3-Ply Mulberry · Bridal',
    weaveType: 'Yeola Bridal Paithani',
    bgHex: '#8F1622',
    image: '/images/wedding-edit/2.webp',
    priceINR: 28499,
    moodSlug: 'wedding-edit',
    lookIndex: 1,
  },
  {
    id: 'monsoon-teal',
    lookId: 'wedding-edit-look-3',
    titleLines: ['MONSOON', 'TEAL'],
    craftTag: 'Morpankhi Zari · Silk',
    weaveType: 'Yeola Morpankhi Paithani',
    bgHex: '#0F6E8C',
    image: '/images/wedding-edit/3.webp',
    priceINR: 24999,
    moodSlug: 'wedding-edit',
    lookIndex: 2,
  },
  {
    id: 'sindoor-silk',
    lookId: 'festive-mornings-look-3',
    titleLines: ['SINDOOR', 'SILK'],
    craftTag: 'Pure Zari · Festive Light',
    weaveType: 'Gauri Puja Gadwal Silk',
    bgHex: '#D96B0C',
    image: '/images/festive-mornings/3.webp',
    priceINR: 17400,
    moodSlug: 'festive-mornings',
    lookIndex: 2,
  },
  {
    id: 'royal-jamuni',
    lookId: 'royal-heritage-look-4',
    titleLines: ['ROYAL', 'JAMUNI'],
    craftTag: 'Kadwa Kinkhab · Royal',
    weaveType: 'Varanasi Kinkhab Silk',
    bgHex: '#5B1D76',
    image: '/images/royal-heritage/4.webp',
    priceINR: 46400,
    moodSlug: 'royal-heritage',
    lookIndex: 3,
  },
  {
    id: 'banarasi-zari',
    lookId: 'festive-mornings-look-6',
    titleLines: ['BANARASI', 'ZARI'],
    craftTag: 'Handloom Silk · Festive',
    weaveType: 'Ilkal Handloom Zari Silk',
    bgHex: '#A31645',
    image: '/images/festive-mornings/6.webp',
    priceINR: 19800,
    moodSlug: 'festive-mornings',
    lookIndex: 5,
  },
  {
    id: 'yeola-gold',
    lookId: 'royal-heritage-look-6',
    titleLines: ['YEOLA', 'GOLD'],
    craftTag: 'Gold Tissue · Heirloom',
    weaveType: 'Regal Gold Tissue Brocade',
    bgHex: '#E5A922',
    isLightBg: true,
    image: '/images/royal-heritage/6.webp',
    priceINR: 47900,
    moodSlug: 'royal-heritage',
    lookIndex: 5,
  },
  {
    id: 'chanderi-grace',
    lookId: 'everyday-grace-look-4',
    titleLines: ['CHANDERI', 'GRACE'],
    craftTag: 'Soft Chanderi · Airy Drape',
    weaveType: 'Chanderi Silk-Cotton',
    bgHex: '#B83B4B',
    image: '/images/everyday-grace/4.webp',
    priceINR: 15800,
    moodSlug: 'everyday-grace',
    lookIndex: 3,
  },
];

const CLONE_COPIES = 3;
const TOTAL_SLOTS = SILK_DECK_CARDS.length * CLONE_COPIES;

interface FlyingBagParcel {
  id: string;
  startX: number;
  startY: number;
  midX: number;
  midY: number;
  endX: number;
  endY: number;
  image: string;
}

interface PickASilkSectionProps {
  cartItems: CartItem[];
  wishlistIds: string[];
  onSelectSilkCard: (moodSlug: MoodSlug, lookIndex: number) => void;
  onToggleWishlist: (lookId: string) => void;
  onAddItemsToCart: (items: CartItem[], openDrawer?: boolean) => void;
  onRemoveItemsFromCart: (ids: string[]) => void;
}

interface SlotSimState {
  settleX: number;
  settleV: number;
  rotateZ: number;
  rotateZV: number;
  rotateY: number;
  rotateYV: number;
  rotateX: number;
  rotateXV: number;
  skewX: number;
  skewXV: number;
  liftY: number;
  liftYV: number;
  scale: number;
  scaleV: number;
  zDepth: number;
  zDepthV: number;
  blurPx: number;
  jellyScaleY: number;
  jellyScaleYV: number;
  jellySkewDeg: number;
  jellySkewV: number;
  modelOffsetX: number;
  modelOffsetY: number;
  titleOffsetX: number;
  titleOffsetY: number;
  entranceProgress: number;
  entranceV: number;
  entranceSeedRotate: number;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function stepSpring(
  value: number,
  velocity: number,
  target: number,
  stiffness: number,
  damping: number,
  dt: number
): [number, number] {
  const force = (target - value) * stiffness;
  const nextVel = (velocity + force * dt) * Math.exp(-damping * dt * 0.55);
  const nextVal = value + nextVel * dt;
  return [nextVal, nextVel];
}

function measureCardSize(vw: number): { width: number; height: number } {
  if (vw >= 1024) return TUNING.desktopCard;
  if (vw >= 640) return TUNING.tabletCard;
  return TUNING.mobileCard;
}

function buildRandomSeeds(): number[] {
  return Array.from({ length: TOTAL_SLOTS }, (_, i) => {
    const s = Math.sin(i * 12.9898 + 7.13) * 43758.5453;
    return ((s - Math.floor(s)) * 2 - 1) * 10;
  });
}

export const PickASilkSection: React.FC<PickASilkSectionProps> = ({
  cartItems,
  wishlistIds,
  onSelectSilkCard,
  onToggleWishlist,
  onAddItemsToCart,
  onRemoveItemsFromCart,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const floorShadowRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const modelWrapRefs = useRef<Array<HTMLDivElement | null>>([]);
  const titleWrapRefs = useRef<Array<HTMLDivElement | null>>([]);

  const [inView, setInView] = useState(false);
  const [cardSize, setCardSize] = useState<{ width: number; height: number }>(() =>
    typeof window !== 'undefined'
      ? measureCardSize(window.innerWidth)
      : TUNING.desktopCard
  );
  const [isDraggingUi, setIsDraggingUi] = useState(false);
  const [recentCheckMap, setRecentCheckMap] = useState<Record<string, boolean>>({});
  const [heartPopMap, setHeartPopMap] = useState<Record<string, number>>({});
  const [flyingParcels, setFlyingParcels] = useState<FlyingBagParcel[]>([]);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const scrollOffsetRef = useRef<number>(0);
  const velocityRef = useRef<number>(0);
  const velHistoryRef = useRef<Array<{ t: number; v: number }>>([]);
  const isDraggingRef = useRef(false);
  const hoveredSlotRef = useRef<number | null>(null);
  const hoverNormRef = useRef<{ nx: number; ny: number }>({ nx: 0, ny: 0 });
  const pressedSlotRef = useRef<number | null>(null);
  const dragPointerRef = useRef<{
    startX: number;
    startY: number;
    lastX: number;
    lastTime: number;
    moved: boolean;
    pointerId: number;
  } | null>(null);
  const cardPointerRef = useRef<{
    slotIdx: number;
    downX: number;
    downY: number;
    downTime: number;
    dragged: boolean;
  } | null>(null);
  const entranceTriggeredAtRef = useRef<number | null>(null);

  const slotsRef = useRef<SlotSimState[]>([]);
  if (slotsRef.current.length !== TOTAL_SLOTS) {
    const seeds = buildRandomSeeds();
    slotsRef.current = seeds.map((seed) => ({
      settleX: 0,
      settleV: 0,
      rotateZ: seed,
      rotateZV: 0,
      rotateY: 0,
      rotateYV: 0,
      rotateX: 0,
      rotateXV: 0,
      skewX: 0,
      skewXV: 0,
      liftY: TUNING.entrance.startYPx,
      liftYV: 0,
      scale: TUNING.entrance.startScale,
      scaleV: 0,
      zDepth: 0,
      zDepthV: 0,
      blurPx: TUNING.entrance.startBlurPx,
      jellyScaleY: 1,
      jellyScaleYV: 0,
      jellySkewDeg: 0,
      jellySkewV: 0,
      modelOffsetX: 0,
      modelOffsetY: 0,
      titleOffsetX: 0,
      titleOffsetY: 0,
      entranceProgress: 0,
      entranceV: 0,
      entranceSeedRotate: seed,
    }));
  }

  useEffect(() => {
    const onResize = () => {
      setCardSize(measureCardSize(window.innerWidth));
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || inView) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          entranceTriggeredAtRef.current = performance.now();
          observer.disconnect();
        }
      },
      { threshold: TUNING.entrance.visibilityThreshold }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [inView]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    // Skip desktop horizontal-wheel listener on coarse/touch mobile pointers so vertical scroll stays 100% passive
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) {
        return;
      }
      event.preventDefault();
      velocityRef.current -= event.deltaX * 14 * TUNING.wheelImpulseFactor;
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  useEffect(() => {
    let rafId = 0;
    let prevNow = performance.now();

    const cardGap = cardSize.width <= TUNING.mobileCard.width ? 12 : TUNING.cardGapPx;
    const stepPx = cardSize.width + cardGap;
    const singleLoopWidth = SILK_DECK_CARDS.length * stepPx;
    const halfBand = (TOTAL_SLOTS * stepPx) / 2;

    const tick = (now: number) => {
      const rawDt = (now - prevNow) / 1000;
      prevNow = now;
      const dt = clamp(rawDt, 0.004, 0.033);

      if (!isDraggingRef.current) {
        const frameFriction = Math.pow(TUNING.friction, dt * 60);
        velocityRef.current *= frameFriction;
        if (Math.abs(velocityRef.current) < 1.2) {
          velocityRef.current = 0;
        }
        scrollOffsetRef.current += velocityRef.current * dt;
      }

      if (scrollOffsetRef.current > singleLoopWidth) {
        scrollOffsetRef.current -= singleLoopWidth;
      } else if (scrollOffsetRef.current < -singleLoopWidth) {
        scrollOffsetRef.current += singleLoopWidth;
      }

      velHistoryRef.current.push({ t: now, v: velocityRef.current });
      if (velHistoryRef.current.length > 90) {
        velHistoryRef.current.shift();
      }

      const stageW = stageRef.current?.clientWidth || window.innerWidth;
      const viewportCenterX = stageW / 2;
      const entranceStart = entranceTriggeredAtRef.current;

      let centerLeftCard = SILK_DECK_CARDS[0];
      let centerRightCard = SILK_DECK_CARDS[1];
      let bestCenterDist = Infinity;

      const hoveredSlot = hoveredSlotRef.current;
      const pressedSlot = pressedSlotRef.current;
      const { nx, ny } = hoverNormRef.current;

      for (let i = 0; i < TOTAL_SLOTS; i++) {
        const slot = slotsRef.current[i];
        const cardBtn = cardRefs.current[i];
        if (!cardBtn) continue;

        let rawX = i * stepPx + scrollOffsetRef.current;
        rawX =
          ((((rawX + halfBand) % (TOTAL_SLOTS * stepPx)) + TOTAL_SLOTS * stepPx) %
            (TOTAL_SLOTS * stepPx)) -
          halfBand;

        const dUnits = rawX / stepPx;

        if (Math.abs(rawX) < bestCenterDist) {
          bestCenterDist = Math.abs(rawX);
          centerLeftCard = SILK_DECK_CARDS[i % SILK_DECK_CARDS.length];
          centerRightCard = SILK_DECK_CARDS[(i + 1) % SILK_DECK_CARDS.length];
        }

        let targetEnt = 0;
        if (prefersReducedMotion) {
          targetEnt = inView ? 1 : 0;
          slot.entranceProgress = targetEnt;
        } else if (entranceStart !== null) {
          const visibleOrder = Math.max(0, Math.round(dUnits + 3));
          const cardDelayMs = visibleOrder * TUNING.entrance.staggerMs;
          if (now - entranceStart >= cardDelayMs) {
            targetEnt = 1;
          }
          const [nextEnt, nextEntV] = stepSpring(
            slot.entranceProgress,
            slot.entranceV,
            targetEnt,
            TUNING.entrance.spring.stiffness,
            TUNING.entrance.spring.damping,
            dt
          );
          slot.entranceProgress = nextEnt;
          slot.entranceV = nextEntV;
        }

        const ent = clamp(slot.entranceProgress, 0, 1.08);
        const invEnt = Math.max(0, 1 - ent);

        const lagOrder = i % SILK_DECK_CARDS.length;
        const targetSampleTime = now - lagOrder * TUNING.whipMotion.ribbonLagMs;
        let sampledVel = velocityRef.current;
        for (let k = velHistoryRef.current.length - 1; k >= 0; k--) {
          if (velHistoryRef.current[k].t <= targetSampleTime) {
            sampledVel = velHistoryRef.current[k].v;
            break;
          }
        }

        const isHovered = hoveredSlot === i;
        const isPressed = pressedSlot === i;

        let neighborPush = 0;
        if (hoveredSlot !== null && hoveredSlot !== i && !prefersReducedMotion) {
          const hoveredRawX =
            ((((hoveredSlot * stepPx + scrollOffsetRef.current + halfBand) %
              (TOTAL_SLOTS * stepPx)) +
              TOTAL_SLOTS * stepPx) %
              (TOTAL_SLOTS * stepPx)) -
            halfBand;
          const deltaFromHover = rawX - hoveredRawX;
          if (Math.abs(deltaFromHover) < stepPx * 3.5) {
            neighborPush =
              deltaFromHover > 0
                ? TUNING.hover.neighborPushPx
                : -TUNING.hover.neighborPushPx;
          }
        }

        const restRotateZ = dUnits * TUNING.restArc.rotateZPerUnit;
        const restArcY = Math.min(80, dUnits * dUnits * TUNING.restArc.translateYQuad);
        const restRotateY = clamp(dUnits * TUNING.restArc.rotateYPerUnit, -28, 28);

        const whipRotZ = prefersReducedMotion
          ? 0
          : clamp(
              sampledVel * TUNING.whipMotion.rotateZVelocityFactor,
              -TUNING.whipMotion.maxRotateZDeg,
              TUNING.whipMotion.maxRotateZDeg
            );
        const whipSkewX = prefersReducedMotion
          ? 0
          : clamp(
              sampledVel * TUNING.whipMotion.skewXVelocityFactor,
              -TUNING.whipMotion.maxSkewXDeg,
              TUNING.whipMotion.maxSkewXDeg
            );
        const whipBlur = prefersReducedMotion
          ? 0
          : clamp(
              Math.abs(sampledVel) * TUNING.whipMotion.blurVelocityFactor,
              0,
              TUNING.whipMotion.maxBlurPx
            );

        const bunchedOffset =
          -dUnits * 14 +
          TUNING.entrance.bunchedOverlapPx * (dUnits > 0 ? 1 : -1) * 0.25;
        const targetX = rawX + neighborPush + bunchedOffset * invEnt;

        const hoverLift = isHovered && !prefersReducedMotion ? TUNING.hover.liftYPx : 0;
        const targetY = restArcY + hoverLift + TUNING.entrance.startYPx * invEnt;

        const targetScale = isPressed
          ? TUNING.press.scale
          : isHovered && !prefersReducedMotion
            ? TUNING.hover.scale
            : 1 - (1 - TUNING.entrance.startScale) * invEnt;

        const targetZ = isPressed ? TUNING.press.translateZPx : 0;

        const targetRotateZ =
          (isHovered ? 0 : restRotateZ) +
          whipRotZ +
          slot.entranceSeedRotate * invEnt;

        const targetRotateY =
          isHovered && !prefersReducedMotion
            ? nx * TUNING.hover.maxTiltDeg * 2
            : restRotateY;

        const targetRotateX =
          isHovered && !prefersReducedMotion
            ? -ny * TUNING.hover.maxTiltDeg * 2
            : 0;

        const springCfg = isHovered
          ? TUNING.hover.spring
          : TUNING.whipMotion.settleSpring;

        [slot.settleX, slot.settleV] = stepSpring(
          slot.settleX,
          slot.settleV,
          targetX,
          springCfg.stiffness,
          springCfg.damping,
          dt
        );
        [slot.liftY, slot.liftYV] = stepSpring(
          slot.liftY,
          slot.liftYV,
          targetY,
          springCfg.stiffness,
          springCfg.damping,
          dt
        );
        [slot.rotateZ, slot.rotateZV] = stepSpring(
          slot.rotateZ,
          slot.rotateZV,
          targetRotateZ,
          TUNING.whipMotion.settleSpring.stiffness,
          TUNING.whipMotion.settleSpring.damping,
          dt
        );
        [slot.rotateY, slot.rotateYV] = stepSpring(
          slot.rotateY,
          slot.rotateYV,
          targetRotateY,
          springCfg.stiffness,
          springCfg.damping,
          dt
        );
        [slot.rotateX, slot.rotateXV] = stepSpring(
          slot.rotateX,
          slot.rotateXV,
          targetRotateX,
          springCfg.stiffness,
          springCfg.damping,
          dt
        );
        [slot.skewX, slot.skewXV] = stepSpring(
          slot.skewX,
          slot.skewXV,
          whipSkewX,
          TUNING.whipMotion.settleSpring.stiffness,
          TUNING.whipMotion.settleSpring.damping,
          dt
        );
        [slot.scale, slot.scaleV] = stepSpring(
          slot.scale,
          slot.scaleV,
          targetScale,
          springCfg.stiffness,
          springCfg.damping,
          dt
        );
        [slot.zDepth, slot.zDepthV] = stepSpring(
          slot.zDepth,
          slot.zDepthV,
          targetZ,
          springCfg.stiffness,
          springCfg.damping,
          dt
        );

        const targetJellyScaleY =
          isPressed && !prefersReducedMotion ? TUNING.press.jellyScaleY : 1;
        const targetJellySkew =
          isPressed && !prefersReducedMotion
            ? clamp(
                nx * 2 * TUNING.press.jellyMaxSkewDeg,
                -TUNING.press.jellyMaxSkewDeg,
                TUNING.press.jellyMaxSkewDeg
              )
            : 0;

        [slot.jellyScaleY, slot.jellyScaleYV] = stepSpring(
          slot.jellyScaleY,
          slot.jellyScaleYV,
          targetJellyScaleY,
          340,
          14,
          dt
        );
        [slot.jellySkewDeg, slot.jellySkewV] = stepSpring(
          slot.jellySkewDeg,
          slot.jellySkewV,
          targetJellySkew,
          340,
          14,
          dt
        );

        const targetModelX =
          isHovered && !prefersReducedMotion
            ? -nx * 2 * TUNING.hover.modelParallaxPx
            : 0;
        const targetModelY =
          isHovered && !prefersReducedMotion
            ? -ny * 2 * TUNING.hover.modelParallaxPx
            : 0;
        const targetTitleX =
          isHovered && !prefersReducedMotion
            ? nx * 2 * TUNING.hover.titleParallaxPx
            : 0;
        const targetTitleY =
          isHovered && !prefersReducedMotion
            ? ny * 2 * TUNING.hover.titleParallaxPx
            : 0;

        slot.modelOffsetX += (targetModelX - slot.modelOffsetX) * 0.18;
        slot.modelOffsetY += (targetModelY - slot.modelOffsetY) * 0.18;
        slot.titleOffsetX += (targetTitleX - slot.titleOffsetX) * 0.18;
        slot.titleOffsetY += (targetTitleY - slot.titleOffsetY) * 0.18;

        const entranceBlur = prefersReducedMotion
          ? 0
          : TUNING.entrance.startBlurPx * invEnt;
        slot.blurPx = Math.max(whipBlur, entranceBlur);

        const centerX = viewportCenterX - cardSize.width / 2 + slot.settleX;
        cardBtn.style.transform = `translate3d(${centerX.toFixed(2)}px, ${slot.liftY.toFixed(
          2
        )}px, ${slot.zDepth.toFixed(1)}px) rotateZ(${slot.rotateZ.toFixed(
          2
        )}deg) rotateY(${slot.rotateY.toFixed(2)}deg) rotateX(${slot.rotateX.toFixed(
          2
        )}deg) skewX(${slot.skewX.toFixed(2)}deg) scale(${slot.scale.toFixed(4)})`;

        cardBtn.style.opacity = clamp(ent * 1.15, 0, 1).toFixed(3);
        cardBtn.style.filter =
          slot.blurPx > 0.15 ? `blur(${slot.blurPx.toFixed(2)}px)` : 'none';
        cardBtn.style.zIndex = isHovered
          ? '60'
          : String(Math.max(1, 30 - Math.round(Math.abs(dUnits) * 2)));

        const modelWrap = modelWrapRefs.current[i];
        if (modelWrap) {
          modelWrap.style.transform = `translate3d(${slot.modelOffsetX.toFixed(
            2
          )}px, ${slot.modelOffsetY.toFixed(2)}px, 28px) scaleY(${slot.jellyScaleY.toFixed(
            4
          )}) skewX(${slot.jellySkewDeg.toFixed(2)}deg)`;
        }

        const titleWrap = titleWrapRefs.current[i];
        if (titleWrap) {
          titleWrap.style.transform = `translate3d(${slot.titleOffsetX.toFixed(
            2
          )}px, ${slot.titleOffsetY.toFixed(2)}px, 0px)`;
        }
      }

      if (floorShadowRef.current) {
        floorShadowRef.current.style.background = `radial-gradient(ellipse at 38% 50%, ${centerLeftCard.bgHex} 0%, ${centerRightCard.bgHex} 52%, transparent 78%)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [cardSize, inView, prefersReducedMotion]);

  const handleRowPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('[data-stop-card-nav="true"]')) {
      return;
    }
    isDraggingRef.current = true;
    velocityRef.current = 0;
    const now = performance.now();
    dragPointerRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastTime: now,
      moved: false,
      pointerId: event.pointerId,
    };
  };

  const handleRowPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragPointerRef.current;
    if (!drag || !isDraggingRef.current) return;

    const now = performance.now();
    const travel = Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY);
    const dxFrame = event.clientX - drag.lastX;
    const dtSec = Math.max(0.008, (now - drag.lastTime) / 1000);

    if (!drag.moved && travel > 6) {
      drag.moved = true;
      if (cardPointerRef.current) {
        cardPointerRef.current.dragged = true;
      }
      setIsDraggingUi(true);
      try {
        event.currentTarget.setPointerCapture(drag.pointerId);
      } catch {
        // ignore if pointer already released
      }
    }

    if (drag.moved) {
      scrollOffsetRef.current += dxFrame;
      velocityRef.current = (dxFrame / dtSec) * 0.72 + velocityRef.current * 0.28;
    }

    drag.lastX = event.clientX;
    drag.lastTime = now;
  };

  const handleRowPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    const drag = dragPointerRef.current;
    if (drag && !drag.moved) {
      const travel = Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY);
      if (travel > 6 && cardPointerRef.current) {
        cardPointerRef.current.dragged = true;
      }
    }
    dragPointerRef.current = null;
    isDraggingRef.current = false;
    pressedSlotRef.current = null;
    setIsDraggingUi(false);
  };

  const glideByCardStep = (direction: -1 | 1) => {
    const cardGap = cardSize.width <= TUNING.mobileCard.width ? 12 : TUNING.cardGapPx;
    const stepPx = cardSize.width + cardGap;
    velocityRef.current += -direction * stepPx * 3.8;
  };

  const handleCardKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      glideByCardStep(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      glideByCardStep(1);
    }
  };

  const launchParabolicToNavbarBag = useCallback(
    (sourceButtonEl: HTMLElement, imageSrc: string) => {
      if (prefersReducedMotion) return;
      const bagTarget = document.querySelector<HTMLElement>(
        'button[aria-label^="Shopping bag"]'
      );
      if (!bagTarget) return;

      const startRect = sourceButtonEl.getBoundingClientRect();
      const endRect = bagTarget.getBoundingClientRect();

      const startX = startRect.left + startRect.width / 2;
      const startY = startRect.top + startRect.height / 2;
      const endX = endRect.left + endRect.width / 2;
      const endY = endRect.top + endRect.height / 2;
      const midX = (startX + endX) / 2;
      const midY = Math.min(startY, endY) - 90;

      const id = `silk-bag-fly-${Date.now()}-${Math.random()}`;
      setFlyingParcels((prev) => [
        ...prev,
        { id, startX, startY, midX, midY, endX, endY, image: imageSrc },
      ]);

      window.setTimeout(() => {
        setFlyingParcels((prev) => prev.filter((p) => p.id !== id));
      }, 660);
    },
    [prefersReducedMotion]
  );

  const handleToggleCardBag = (
    event: React.MouseEvent<HTMLButtonElement>,
    card: SilkDeckCardSpec
  ) => {
    event.stopPropagation();
    const matching = cartItems.filter((item) =>
      item.id.startsWith(`${card.lookId}-piece-1-`)
    );

    if (matching.length > 0) {
      onRemoveItemsFromCart(matching.map((item) => item.id));
      return;
    }

    const displayName = `${card.titleLines[0]} ${card.titleLines[1]}`;
    const newItem: CartItem = {
      id: `${card.lookId}-piece-1-Classic 6m`,
      catalogId: 'kanjivaram-devayani-maroon',
      name: `${displayName} Handloom Saree`,
      sku: `PSK-${card.id.slice(0, 4).toUpperCase()}-${card.lookIndex + 1}`,
      weaveType: card.weaveType,
      shadeName: 'Classic 6m',
      priceINR: card.priceINR,
      quantity: 1,
      image: card.image,
      imageFilterClass: '!object-contain bg-[#F6EFEA] p-1',
      fallbackGradient: `linear-gradient(155deg, ${card.bgHex} 0%, #2B080E 100%)`,
    };

    onAddItemsToCart([newItem], false);
    launchParabolicToNavbarBag(event.currentTarget, card.image);

    setRecentCheckMap((prev) => ({ ...prev, [card.id]: true }));
    window.setTimeout(() => {
      setRecentCheckMap((prev) => ({ ...prev, [card.id]: false }));
    }, 1200);
  };

  const handleHeartClick = (
    event: React.MouseEvent<HTMLButtonElement>,
    card: SilkDeckCardSpec
  ) => {
    event.stopPropagation();
    onToggleWishlist(card.lookId);
    setHeartPopMap((prev) => ({
      ...prev,
      [card.id]: (prev[card.id] || 0) + 1,
    }));
  };

  const slotCards = useMemo(
    () =>
      Array.from({ length: TOTAL_SLOTS }, (_, slotIdx) => ({
        slotIdx,
        card: SILK_DECK_CARDS[slotIdx % SILK_DECK_CARDS.length],
      })),
    []
  );

  return (
    <section
      ref={sectionRef}
      id="pick-a-silk"
      aria-labelledby="pick-silk-heading"
      className="relative flex w-full flex-col overflow-hidden py-14 sm:py-16 md:pt-12 md:pb-14"
      style={{
        backgroundColor: '#F9F3EE',
        backgroundImage:
          'radial-gradient(ellipse at 50% 45%, rgba(228, 183, 101, 0.14) 0%, transparent 65%)',
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:block absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, #3E0711 0px, #3E0711 1px, transparent 1px, transparent 10px), repeating-linear-gradient(90deg, #C9963B 0px, #C9963B 1px, transparent 1px, transparent 10px)',
        }}
      />

      <div
        aria-hidden="true"
        className="relative z-10 mx-auto w-full max-w-[1360px] px-5 sm:px-6 md:px-12 flex items-center justify-center"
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

      <div className="relative z-10 mx-auto mt-6 mb-5 sm:mb-6 w-full max-w-[1360px] px-5 sm:px-6 md:px-12 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-sans text-[12px] sm:text-[11px] font-semibold uppercase tracking-[0.12em] sm:tracking-[0.22em] text-[#9A702C]">
            HEIRLOOM WEAVES
          </p>
          <div className="mt-1 overflow-hidden">
            <motion.h2
              id="pick-silk-heading"
              initial={prefersReducedMotion ? { opacity: 0 } : { y: '100%' }}
              animate={
                inView
                  ? prefersReducedMotion
                    ? { opacity: 1 }
                    : { y: '0%' }
                  : prefersReducedMotion
                    ? { opacity: 0 }
                    : { y: '100%' }
              }
              transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
              className="font-serif text-[28px] sm:text-[32px] lg:text-[42px] font-normal tracking-[-0.02em] leading-[1.08] text-[#2B080E]"
            >
              Pick a{' '}
              <em
                className="italic font-normal bg-clip-text text-transparent"
                style={{
                  backgroundImage:
                    'linear-gradient(110deg, #3E0711 0%, #8A4B1C 45%, #C9963B 100%)',
                }}
              >
                Silk.
              </em>
            </motion.h2>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.6, delay: prefersReducedMotion ? 0 : 0.3 }}
          className="flex flex-wrap items-center justify-start gap-4 sm:justify-end"
        >
          <p className="hidden sm:block max-w-[260px] font-sans text-[13px] leading-relaxed text-[#6E5A50] sm:text-right">
            {TUNING.helperText}
          </p>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => glideByCardStep(-1)}
              aria-label="Glide silk deck left"
              className="inline-flex h-11 w-11 md:h-9 md:w-9 items-center justify-center rounded-full border border-[#3E0711] bg-[#F9F3EE] text-[#3E0711] shadow-xs transition-colors hover:bg-[#3E0711] hover:text-[#F9F1E9] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => glideByCardStep(1)}
              aria-label="Glide silk deck right"
              className="inline-flex h-11 w-11 md:h-9 md:w-9 items-center justify-center rounded-full border border-[#3E0711] bg-[#F9F3EE] text-[#3E0711] shadow-xs transition-colors hover:bg-[#3E0711] hover:text-[#F9F1E9] cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      </div>

      <div
        ref={stageRef}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="Signature silk weaves showcase — use Left and Right arrows or drag to browse"
        onKeyDown={handleCardKeyDown}
        onMouseLeave={() => {
          hoveredSlotRef.current = null;
        }}
        onPointerDown={handleRowPointerDown}
        onPointerMove={handleRowPointerMove}
        onPointerUp={handleRowPointerUp}
        onPointerCancel={handleRowPointerUp}
        style={{
          height: cardSize.height + 64,
          perspective: `${TUNING.perspectivePx}px`,
        }}
        className={`relative z-20 w-full flex items-center select-none touch-pan-y focus:outline-none ${
          isDraggingUi ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        <div
          style={{
            height: cardSize.height,
            transformStyle: 'preserve-3d',
          }}
          className="relative w-full"
        >
          {slotCards.map(({ slotIdx, card }) => {
            const isWishlisted = wishlistIds.includes(card.lookId);
            const isInCart = cartItems.some((item) =>
              item.id.startsWith(`${card.lookId}-piece-1-`)
            );
            const showRecentCheck = Boolean(recentCheckMap[card.id]);
            const popTick = heartPopMap[card.id] || 0;
            const titleColor = card.isLightBg ? '#2B080E' : '#F9F1E9';
            const displayTitle = `${card.titleLines[0]} ${card.titleLines[1]}`;

            return (
              <div
                key={`slot-${slotIdx}`}
                ref={(el) => {
                  cardRefs.current[slotIdx] = el;
                }}
                role="button"
                tabIndex={0}
                aria-label={`${displayTitle}, ${formatINR(card.priceINR)}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectSilkCard(card.moodSlug, card.lookIndex);
                  }
                }}
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const nx = (e.clientX - rect.left) / rect.width - 0.5;
                  const ny = (e.clientY - rect.top) / rect.height - 0.5;
                  hoveredSlotRef.current = slotIdx;
                  hoverNormRef.current = { nx, ny };
                }}
                onMouseLeave={() => {
                  if (hoveredSlotRef.current === slotIdx) {
                    hoveredSlotRef.current = null;
                  }
                }}
                onPointerDown={(e) => {
                  if (
                    (e.target as HTMLElement).closest('[data-stop-card-nav="true"]')
                  ) {
                    return;
                  }
                  pressedSlotRef.current = slotIdx;
                  cardPointerRef.current = {
                    slotIdx,
                    downX: e.clientX,
                    downY: e.clientY,
                    downTime: performance.now(),
                    dragged: false,
                  };
                  const rect = e.currentTarget.getBoundingClientRect();
                  hoverNormRef.current = {
                    nx: (e.clientX - rect.left) / rect.width - 0.5,
                    ny: (e.clientY - rect.top) / rect.height - 0.5,
                  };
                }}
                onPointerUp={() => {
                  if (pressedSlotRef.current === slotIdx) {
                    pressedSlotRef.current = null;
                  }
                }}
                onClick={(e) => {
                  if (
                    (e.target as HTMLElement).closest('[data-stop-card-nav="true"]')
                  ) {
                    cardPointerRef.current = null;
                    return;
                  }
                  const press = cardPointerRef.current;
                  cardPointerRef.current = null;
                  if (press && press.slotIdx === slotIdx) {
                    const travel = Math.hypot(
                      e.clientX - press.downX,
                      e.clientY - press.downY,
                    );
                    const duration = performance.now() - press.downTime;
                    if (press.dragged || travel > 6) {
                      return;
                    }
                    if (travel <= 6 || duration < 300) {
                      onSelectSilkCard(card.moodSlug, card.lookIndex);
                    }
                    return;
                  }
                  onSelectSilkCard(card.moodSlug, card.lookIndex);
                }}
                style={{
                  width: cardSize.width,
                  height: cardSize.height,
                  borderRadius: `${TUNING.borderRadiusPx}px`,
                  backgroundColor: card.bgHex,
                  boxShadow: `0 24px 40px -12px ${card.bgHex}73`,
                  willChange: 'transform, opacity, filter',
                  transformStyle: 'preserve-3d',
                }}
                className="group/card absolute top-0 left-0 overflow-hidden text-left cursor-pointer focus:outline-none"
              >
                <div
                  aria-hidden="true"
                  style={{ borderRadius: `${TUNING.borderRadiusPx}px` }}
                  className="pointer-events-none absolute inset-0 border border-white/22 bg-[linear-gradient(135deg,rgba(255,255,255,0.16)_0%,rgba(255,255,255,0)_55%)]"
                />

                <div
                  ref={(el) => {
                    titleWrapRefs.current[slotIdx] = el;
                  }}
                  aria-hidden="true"
                  style={{ color: titleColor }}
                  className="pointer-events-none absolute top-3.5 left-3.5 right-[44px] sm:right-[34px] z-10 select-none"
                >
                  <span
                    style={{ fontFamily: "'Bebas Neue', sans-serif" }}
                    className="block truncate text-[24px] sm:text-[31px] lg:text-[36px] font-normal uppercase leading-[0.92] tracking-[0.02em]"
                  >
                    {card.titleLines[0]}
                  </span>
                  <span
                    style={{ fontFamily: "'Bebas Neue', sans-serif" }}
                    className="block truncate text-[24px] sm:text-[31px] lg:text-[36px] font-normal uppercase leading-[0.92] tracking-[0.02em]"
                  >
                    {card.titleLines[1]}
                  </span>
                  <span className="mt-1 block truncate font-sans text-[10px] font-medium uppercase tracking-[0.12em] sm:tracking-[0.14em] opacity-90">
                    {card.craftTag}
                  </span>
                </div>

                <div
                  ref={(el) => {
                    modelWrapRefs.current[slotIdx] = el;
                  }}
                  style={{ height: '86%' }}
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-center px-2"
                >
                  {!failedImages[card.image] ? (
                    <img
                      src={card.image}
                      alt={displayTitle}
                      width={195}
                      height={260}
                      sizes="(max-width: 640px) 160px, (max-width: 1024px) 170px, 195px"
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      onError={() =>
                        setFailedImages((prev) => ({
                          ...prev,
                          [card.image]: true,
                        }))
                      }
                      className="h-full w-full object-contain object-bottom drop-shadow-[0_10px_16px_rgba(0,0,0,0.28)]"
                    />
                  ) : (
                    <div className="h-[72%] w-3/4 rounded-t-full bg-white/15" />
                  )}
                </div>

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-25 h-24 bg-gradient-to-t from-black/45 via-black/15 to-transparent"
                />

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-11 left-1/2 z-30 -translate-x-1/2 opacity-0 translate-y-1 transition-all duration-200 group-hover/card:opacity-100 group-hover/card:translate-y-0 group-focus-visible/card:opacity-100 group-focus-visible/card:translate-y-0"
                >
                  <span className="inline-flex items-center rounded-full border border-[#E4B765]/50 bg-[#2B080E]/82 px-2.5 py-0.5 font-sans text-[10px] font-medium tracking-[0.08em] text-[#F9F1E9] shadow-sm backdrop-blur-[6px] whitespace-nowrap">
                    Style Look ↗
                  </span>
                </div>

                <motion.button
                  key={`heart-${slotIdx}-${popTick}`}
                  type="button"
                  data-stop-card-nav="true"
                  initial={popTick > 0 ? { scale: 1 } : false}
                  animate={popTick > 0 ? { scale: [1, 1.32, 1] } : { scale: 1 }}
                  transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => handleHeartClick(e, card)}
                  aria-label={
                    isWishlisted
                      ? `Remove ${displayTitle} from wishlist`
                      : `Save ${displayTitle} to wishlist`
                  }
                  className="pointer-events-auto absolute top-2.5 right-2.5 sm:top-3 sm:right-3 z-30 inline-flex h-9 w-9 sm:h-[26px] sm:w-[26px] items-center justify-center rounded-full bg-[#F9F3EE]/90 text-[#3E0711] shadow-sm transition-transform duration-200 hover:scale-105 cursor-pointer"
                >
                  <Heart
                    className={`h-4 w-4 sm:h-3 sm:w-3 transition-colors ${
                      isWishlisted ? 'fill-[#B91C1C] text-[#B91C1C]' : 'text-[#3E0711]'
                    }`}
                  />
                </motion.button>

                <div
                  style={{ color: card.isLightBg ? '#2B080E' : '#F9F1E9' }}
                  className={`pointer-events-none absolute bottom-3 left-3 z-30 rounded-full px-2.5 py-0.5 font-sans text-[12px] font-semibold backdrop-blur-xs [font-variant-numeric:tabular-nums] ${
                    card.isLightBg
                      ? 'bg-white/65 border border-[#2B080E]/15'
                      : 'bg-black/30 border border-white/20'
                  }`}
                >
                  {formatINR(card.priceINR)}
                </div>

                <button
                  type="button"
                  data-stop-card-nav="true"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => handleToggleCardBag(e, card)}
                  aria-label={
                    isInCart
                      ? `Remove ${displayTitle} from bag`
                      : `Add ${displayTitle} to bag`
                  }
                  className={`pointer-events-auto group/bagbtn absolute right-2.5 bottom-2.5 sm:right-3 sm:bottom-3 z-30 inline-flex h-9 w-9 sm:h-[30px] sm:w-[30px] items-center justify-center rounded-full border-[1.5px] shadow-md transition-all duration-200 cursor-pointer ${
                    isInCart
                      ? 'border-[#E4B765] bg-[#3E0711] text-[#E4B765] hover:border-white/80 hover:bg-[#6B1222] hover:text-white'
                      : 'border-[#E4B765]/80 bg-[#2B080E]/90 text-white hover:scale-105 hover:border-[#F9F1E9]'
                  }`}
                >
                  {showRecentCheck ? (
                    <Check className="h-3.5 w-3.5 text-[#E4B765]" />
                  ) : isInCart ? (
                    <>
                      <Check className="h-3.5 w-3.5 group-hover/bagbtn:hidden" />
                      <X className="hidden h-3.5 w-3.5 group-hover/bagbtn:block" />
                    </>
                  ) : (
                    <Plus className="h-3.5 w-3.5 stroke-[2.2]" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[820px] px-8 -mt-2">
        <div
          ref={floorShadowRef}
          aria-hidden="true"
          className="h-9 w-full rounded-full opacity-[0.14] blur-[28px] transition-colors duration-300"
          style={{
            background:
              'radial-gradient(ellipse at 38% 50%, #146C43 0%, #8F1622 52%, transparent 78%)',
          }}
        />
      </div>

      <AnimatePresence>
        {flyingParcels.map((parcel) => (
          <motion.div
            key={parcel.id}
            aria-hidden="true"
            initial={{
              left: parcel.startX,
              top: parcel.startY,
              scale: 1,
              opacity: 1,
            }}
            animate={{
              left: [parcel.startX, parcel.midX, parcel.endX],
              top: [parcel.startY, parcel.midY, parcel.endY],
              scale: [1, 0.85, 0.25],
              opacity: [1, 0.95, 0.15],
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.62, times: [0, 0.45, 1], ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none fixed z-[70] h-14 w-11 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-lg border border-[#E4B765] bg-[#F6EFEA] p-0.5 shadow-xl"
          >
            <img
              src={parcel.image}
              alt=""
              className="h-full w-full object-contain object-center"
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </section>
  );
};