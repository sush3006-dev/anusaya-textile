import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

export const TUNING = {
  brandLogoSrc: '/images/anusaya-logo.png',
  fallbackMonogram: 'अ',
  brandNameDevanagari: 'अनुसया',
  brandNameLatin: 'ANUSAYA TEXTILE',
  tagline: 'सौंदर्याचा पारंपरिक साज',
  skipUnlockDelaySec: 0.8,
  emblemReveal: {
    delaySec: 0.1,
    durationSec: 0.65,
    ease: [0.22, 1, 0.36, 1] as const,
  },
  brandNameReveal: {
    delaySec: 0.4,
    durationSec: 0.55,
    ease: [0.22, 1, 0.36, 1] as const,
  },
  taglineAndRulesReveal: {
    delaySec: 0.65,
    durationSec: 0.6,
    ease: [0.22, 1, 0.36, 1] as const,
  },
  centerpieceFadeOut: {
    delaySec: 1.8,
    durationSec: 0.42,
    ease: [0.22, 1, 0.36, 1] as const,
  },
  curtainDissolve: {
    delaySec: 2.25,
    durationSec: 0.9,
    ease: [0.22, 1, 0.36, 1] as const,
  },
  skipCenterFadeSec: 0.16,
  skipCurtainDurationSec: 0.45,
  completeDelaySec: 3.18,
  reducedMotionFadeSec: 0.35,
} as const;

interface BrandIntroProps {
  onDissolveStart?: () => void;
  onComplete: () => void;
}

// Clean deep burgundy/maroon vertically pleated curtain using pure CSS gradients (no extra motifs or patterns)
const PLEATED_CURTAIN_BG = [
  'linear-gradient(180deg, rgba(16, 2, 5, 0.45) 0%, rgba(43, 8, 14, 0.06) 40%, rgba(16, 2, 5, 0.58) 100%)',
  'repeating-linear-gradient(90deg, rgba(20, 2, 6, 0.64) 0px, rgba(62, 7, 17, 0.04) 26px, rgba(92, 15, 29, 0.24) 52px, rgba(43, 8, 14, 0.44) 84px, rgba(18, 2, 5, 0.64) 110px)',
  'linear-gradient(180deg, #3E0711 0%, #2B080E 100%)',
].join(', ');

export const BrandIntro: React.FC<BrandIntroProps> = ({
  onDissolveStart,
  onComplete,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [logoFailed, setLogoFailed] = useState(false);
  const [canSkip, setCanSkip] = useState(false);
  const [isSkipping, setIsSkipping] = useState(false);
  const [curtainDissolving, setCurtainDissolving] = useState(false);
  const [centerFadeOut, setCenterFadeOut] = useState(false);
  const [reducedFadeOut, setReducedFadeOut] = useState(false);

  const completedRef = useRef(false);
  const dissolveStartedRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const clearScheduledTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const triggerDissolve = useCallback(() => {
    if (!dissolveStartedRef.current) {
      dissolveStartedRef.current = true;
      onDissolveStart?.();
    }
    setCurtainDissolving(true);
  }, [onDissolveStart]);

  const finishIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    clearScheduledTimers();
    if (!dissolveStartedRef.current) {
      dissolveStartedRef.current = true;
      onDissolveStart?.();
    }
    onComplete();
  }, [clearScheduledTimers, onComplete, onDissolveStart]);

  const handleSkip = useCallback(() => {
    if (!canSkip || completedRef.current) return;
    clearScheduledTimers();

    if (prefersReducedMotion) {
      if (!dissolveStartedRef.current) {
        dissolveStartedRef.current = true;
        onDissolveStart?.();
      }
      setReducedFadeOut(true);
      const t = window.setTimeout(
        finishIntro,
        TUNING.reducedMotionFadeSec * 1000
      );
      timersRef.current.push(t);
      return;
    }

    setIsSkipping(true);
    setCenterFadeOut(true);

    // Wait for the center brand lockup to fade to 0 before dissolving the maroon curtain
    const dissolveTimer = window.setTimeout(
      triggerDissolve,
      TUNING.skipCenterFadeSec * 1000
    );
    const doneTimer = window.setTimeout(
      finishIntro,
      (TUNING.skipCenterFadeSec + TUNING.skipCurtainDurationSec) * 1000
    );
    timersRef.current.push(dissolveTimer, doneTimer);
  }, [
    canSkip,
    clearScheduledTimers,
    finishIntro,
    onDissolveStart,
    prefersReducedMotion,
    triggerDissolve,
  ]);

  // Lock body & html scrolling cleanly during the intro and always restore on unmount
  useEffect(() => {
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, []);

  // Strict no-overlap timeline:
  // 0.0s–1.8s: opaque curtain holds at opacity 1 while logo reveals
  // 1.8s–2.22s: center lockup fades completely out (opacity 1 -> 0) BEFORE curtain dissolves
  // 2.25s–3.15s: opaque curtain dissolves smoothly (opacity 1 -> 0) synced with Hero video start
  // 3.18s: unmount cleanly
  useEffect(() => {
    if (prefersReducedMotion) {
      const skipTimer = window.setTimeout(() => setCanSkip(true), 120);
      const fadeTimer = window.setTimeout(() => {
        if (!dissolveStartedRef.current) {
          dissolveStartedRef.current = true;
          onDissolveStart?.();
        }
        setReducedFadeOut(true);
      }, 220);
      const doneTimer = window.setTimeout(
        finishIntro,
        (0.22 + TUNING.reducedMotionFadeSec) * 1000
      );
      timersRef.current.push(skipTimer, fadeTimer, doneTimer);
      return clearScheduledTimers;
    }

    const skipTimer = window.setTimeout(
      () => setCanSkip(true),
      TUNING.skipUnlockDelaySec * 1000
    );
    const centerTimer = window.setTimeout(
      () => setCenterFadeOut(true),
      TUNING.centerpieceFadeOut.delaySec * 1000
    );
    const dissolveTimer = window.setTimeout(
      triggerDissolve,
      TUNING.curtainDissolve.delaySec * 1000
    );
    const doneTimer = window.setTimeout(
      finishIntro,
      TUNING.completeDelaySec * 1000
    );

    timersRef.current.push(skipTimer, centerTimer, dissolveTimer, doneTimer);
    return clearScheduledTimers;
  }, [
    clearScheduledTimers,
    finishIntro,
    onDissolveStart,
    prefersReducedMotion,
    triggerDissolve,
  ]);

  // Global keyboard skip support (Enter, Space, Escape) after 0.8s
  useEffect(() => {
    if (!canSkip) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === ' ' || event.key === 'Escape') {
        event.preventDefault();
        handleSkip();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [canSkip, handleSkip]);

  const curtainDuration = isSkipping
    ? TUNING.skipCurtainDurationSec
    : TUNING.curtainDissolve.durationSec;

  const centerFadeDuration = isSkipping
    ? TUNING.skipCenterFadeSec
    : TUNING.centerpieceFadeOut.durationSec;

  const isDissolvingOrDone = curtainDissolving || reducedFadeOut;

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Loading Anusaya Textile"
      aria-live="polite"
      onClick={canSkip ? handleSkip : undefined}
      animate={
        prefersReducedMotion
          ? { opacity: reducedFadeOut ? 0 : 1 }
          : { opacity: 1 }
      }
      exit={{ opacity: 0, transition: { duration: 0.1 } }}
      transition={{ duration: TUNING.reducedMotionFadeSec }}
      className={`fixed inset-0 z-[100] flex items-center justify-center overflow-hidden select-none ${
        isDissolvingOrDone ? 'pointer-events-none' : ''
      } ${canSkip ? 'cursor-pointer' : 'cursor-default'}`}
    >
      {/* Opaque Burgundy/Maroon Vertically Pleated Curtain Shield (opacity 1 until logo finishes fading out at 2.25s) */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 1 }}
        animate={{ opacity: !prefersReducedMotion && curtainDissolving ? 0 : 1 }}
        transition={{
          duration: curtainDuration,
          ease: TUNING.curtainDissolve.ease,
        }}
        style={{ backgroundImage: PLEATED_CURTAIN_BG, willChange: 'opacity' }}
        className="pointer-events-none absolute inset-0 bg-[#3E0711]"
      >
        <div className="absolute inset-y-0 left-1/2 w-12 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#180206]/35 to-transparent" />
      </motion.div>

      {/* Centered Brand Lockup Only: Emblem + Brand Name + Flanked Tagline (fades to opacity 0 BEFORE curtain dissolves) */}
      <motion.div
        initial={{ opacity: 1, y: 0 }}
        animate={{
          opacity: centerFadeOut || reducedFadeOut ? 0 : 1,
          y: centerFadeOut && !prefersReducedMotion ? -6 : 0,
        }}
        transition={{
          duration: centerFadeDuration,
          ease: TUNING.centerpieceFadeOut.ease,
        }}
        style={{ willChange: 'opacity, transform' }}
        className="relative z-10 mx-auto flex w-full max-w-[92vw] sm:max-w-lg flex-col items-center px-4 text-center"
      >
        {/* Existing Brand Logo Inside Gold Circular Emblem Frame */}
        <motion.div
          initial={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, scale: 0.9, filter: 'blur(3px)' }
          }
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          transition={
            prefersReducedMotion
              ? { duration: 0.2 }
              : {
                  delay: TUNING.emblemReveal.delaySec,
                  duration: TUNING.emblemReveal.durationSec,
                  ease: TUNING.emblemReveal.ease,
                }
          }
          style={{ willChange: 'transform, opacity, filter' }}
          className="flex h-[108px] w-[108px] sm:h-[136px] sm:w-[136px] md:h-[152px] md:w-[152px] items-center justify-center rounded-full border border-[#E4B765]/75 bg-[#2B080E] p-2 shadow-[0_14px_40px_rgba(0,0,0,0.45)]"
        >
          {!logoFailed ? (
            <img
              src={TUNING.brandLogoSrc}
              alt="अनुसया टेक्सटाईल Emblem"
              onError={() => setLogoFailed(true)}
              className="h-full w-full rounded-full object-contain"
            />
          ) : (
            <span
              style={{ fontFamily: "'Amita', serif" }}
              className="text-5xl sm:text-6xl font-bold text-[#E4B765]"
            >
              {TUNING.fallbackMonogram}
            </span>
          )}
        </motion.div>

        {/* Brand Name: अनुसया + Wide-Tracked Gold ANUSAYA TEXTILE */}
        <motion.div
          initial={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: 10, filter: 'blur(3px)' }
          }
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={
            prefersReducedMotion
              ? { duration: 0.25 }
              : {
                  delay: TUNING.brandNameReveal.delaySec,
                  duration: TUNING.brandNameReveal.durationSec,
                  ease: TUNING.brandNameReveal.ease,
                }
          }
          style={{ willChange: 'transform, opacity, filter' }}
          className="mt-5 sm:mt-6 flex flex-col items-center"
        >
          <span
            style={{ fontFamily: "'Amita', serif" }}
            className="text-[28px] sm:text-[36px] md:text-[40px] font-bold leading-[1.15] text-[#E4B765] drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]"
          >
            {TUNING.brandNameDevanagari}
          </span>
          <h1 className="mt-1.5 font-serif text-[14px] sm:text-[18px] md:text-[20px] font-medium uppercase tracking-[0.34em] sm:tracking-[0.4em] text-[#E4B765] whitespace-nowrap">
            {TUNING.brandNameLatin}
          </h1>
        </motion.div>

        {/* Tagline Flanked on Left and Right by Extending Horizontal Gold Rule Lines */}
        <div className="mt-3.5 sm:mt-4 flex w-full max-w-[300px] sm:max-w-[400px] items-center justify-center gap-3 sm:gap-4">
          <motion.span
            aria-hidden="true"
            initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={
              prefersReducedMotion
                ? { duration: 0.2 }
                : {
                    delay: TUNING.taglineAndRulesReveal.delaySec,
                    duration: TUNING.taglineAndRulesReveal.durationSec,
                    ease: TUNING.taglineAndRulesReveal.ease,
                  }
            }
            style={{ transformOrigin: 'right center', willChange: 'transform' }}
            className="h-px flex-1 bg-gradient-to-l from-[#E4B765] to-transparent"
          />

          <motion.p
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={
              prefersReducedMotion
                ? { duration: 0.2 }
                : {
                    delay: TUNING.taglineAndRulesReveal.delaySec,
                    duration: TUNING.taglineAndRulesReveal.durationSec,
                    ease: TUNING.taglineAndRulesReveal.ease,
                  }
            }
            style={{
              fontFamily: "'Tiro Devanagari Marathi', serif",
              willChange: 'transform, opacity',
            }}
            className="shrink-0 text-[13px] sm:text-[15px] md:text-[16px] tracking-[0.1em] text-[#E4B765]/90 whitespace-nowrap"
          >
            {TUNING.tagline}
          </motion.p>

          <motion.span
            aria-hidden="true"
            initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={
              prefersReducedMotion
                ? { duration: 0.2 }
                : {
                    delay: TUNING.taglineAndRulesReveal.delaySec,
                    duration: TUNING.taglineAndRulesReveal.durationSec,
                    ease: TUNING.taglineAndRulesReveal.ease,
                  }
            }
            style={{ transformOrigin: 'left center', willChange: 'transform' }}
            className="h-px flex-1 bg-gradient-to-r from-[#E4B765] to-transparent"
          />
        </div>
      </motion.div>
    </motion.div>
  );
};
