import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface HeroBannerProps {
  introDissolving?: boolean;
  onExploreClick: () => void;
  onWatchDrapeClick: () => void;
}

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;
const SHOWROOM_REPLAY_START_SECONDS = 3.5;

export const HeroBanner: React.FC<HeroBannerProps> = ({
  introDissolving = true,
  onExploreClick,
  onWatchDrapeClick,
}) => {
  const heroRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hasLeftHeroRef = useRef(false);
  const shouldReduceMotion = Boolean(useReducedMotion());
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [mediaVisible, setMediaVisible] = useState(true);
  const [deferredVideoSrc, setDeferredVideoSrc] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const isSmall = window.matchMedia('(max-width: 767px)').matches;
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    const saveData = Boolean(
      (navigator as { connection?: { saveData?: boolean } }).connection?.saveData
    );
    return isSmall || isCoarse || saveData ? null : '/videos/hero-showroom.mp4';
  });

  // Detect < 768px so mobile keeps seamless looping & shorter slide, while desktop behavior stays intact
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsMobileViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Defer hero <video> download on mobile/coarse/data-saver until after first paint / idle
  useEffect(() => {
    if (deferredVideoSrc) return;
    if (!introDissolving) return;

    const attachVideo = () => setDeferredVideoSrc('/videos/hero-showroom.mp4');
    const winWithIdle = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof winWithIdle.requestIdleCallback === 'function') {
      const idleId = winWithIdle.requestIdleCallback(attachVideo, { timeout: 1200 });
      return () => winWithIdle.cancelIdleCallback?.(idleId);
    }

    const timer = window.setTimeout(attachVideo, 900);
    return () => window.clearTimeout(timer);
  }, [deferredVideoSrc, introDissolving]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !shouldReduceMotion) return;

    const seekToFinalFrame = () => {
      video.pause();
      if (Number.isFinite(video.duration) && video.duration > 0) {
        video.currentTime = Math.max(0, video.duration - 0.01);
      }
      setMediaVisible(true);
    };

    if (video.readyState >= 1) {
      seekToFinalFrame();
    } else {
      video.addEventListener('loadedmetadata', seekToFinalFrame, { once: true });
      return () => {
        video.removeEventListener('loadedmetadata', seekToFinalFrame);
      };
    }
  }, [shouldReduceMotion]);

  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl || shouldReduceMotion || isMobileViewport) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        if (!entry.isIntersecting) {
          hasLeftHeroRef.current = true;
          return;
        }

        if (entry.isIntersecting && hasLeftHeroRef.current) {
          hasLeftHeroRef.current = false;
          const video = videoRef.current;
          if (!video) return;
          video.currentTime = SHOWROOM_REPLAY_START_SECONDS;
          void video.play().catch(() => {});
        }
      },
      { threshold: 0.4 }
    );

    observer.observe(heroEl);
    return () => observer.disconnect();
  }, [shouldReduceMotion, isMobileViewport]);

  // Hold hero curtain video at frame 0 behind the opaque intro, then start playing once intro begins dissolving
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !deferredVideoSrc || shouldReduceMotion) return;

    if (!introDissolving) {
      video.pause();
      if (video.currentTime > 0.05) {
        video.currentTime = 0;
      }
      return;
    }

    void video.play().catch(() => {});
  }, [deferredVideoSrc, introDissolving, shouldReduceMotion]);

  const readyToReveal = mediaVisible && introDissolving;

  const animateInitial = shouldReduceMotion
    ? { opacity: 0 }
    : { opacity: 0, y: isMobileViewport ? 12 : 16 };

  const animateTarget = shouldReduceMotion
    ? { opacity: readyToReveal ? 1 : 0 }
    : readyToReveal
      ? { opacity: 1, y: 0 }
      : { opacity: 0, y: isMobileViewport ? 12 : 16 };

  const animateTransition = shouldReduceMotion
    ? { duration: 0.2 }
    : {
        duration: isMobileViewport ? 0.65 : 0.9,
        delay: isMobileViewport ? 0.15 : 0.45,
        ease: LUXURY_EASE,
      };

  return (
    <section
      ref={heroRef}
      aria-label="Anusaya Textile Heritage Showroom"
      className="hero-mobile-shell relative flex flex-col md:block md:h-screen md:min-h-[640px] w-full overflow-hidden bg-[#2B080E] md:bg-[#3E0711]"
    >
      {/* Part A (Mobile ~68% / 64% on <700px height): Unobstructed Arch, Chandelier & Saree Stage | Desktop: Full-Bleed */}
      <div className="relative flex-1 min-h-[64%] md:min-h-0 md:absolute md:inset-0 md:h-full md:w-full overflow-hidden bg-[#3E0711]">
        {/* Immediate static heritage visual for instant mobile/Android FCP & LCP */}
        <img
          src="/src/assets/images/hero_heritage_saree_1796760876897.jpg"
          alt="Anusaya Textile Heritage Silk Atelier"
          fetchPriority="high"
          decoding="async"
          onLoad={() => setMediaVisible(true)}
          className="h-full w-full object-cover object-[center_35%] scale-100 md:object-top md:scale-[1.15] origin-top"
        />
        {deferredVideoSrc && (
          <video
            ref={videoRef}
            src={deferredVideoSrc}
            poster="/src/assets/images/hero_heritage_saree_1796760876897.jpg"
            autoPlay={!shouldReduceMotion && introDissolving}
            muted
            playsInline
            loop={isMobileViewport && !shouldReduceMotion}
            preload="metadata"
            onLoadedData={() => setMediaVisible(true)}
            className="absolute inset-0 h-full w-full object-cover object-[center_35%] scale-100 md:object-top md:scale-[1.15] origin-top"
          />
        )}

        {/* Subtle ~80px Top Gradient Only Behind Navbar Icons (No Darkening Wash Over Upper Image on Mobile) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 inset-x-0 z-10 h-20 md:h-40 bg-gradient-to-b from-[#2B080E]/55 via-[#2B080E]/15 md:from-[#3E0711]/80 md:via-[#3E0711]/25 to-transparent"
        />

        {/* Desktop-Only Bottom Gradient Scrim Behind Overlaid Typography */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute bottom-0 inset-x-0 z-10 h-64 bg-gradient-to-t from-[#3E0711]/90 via-[#3E0711]/35 to-transparent"
        />
      </div>

      {/* Part B (Mobile Bottom ~32% / 36% on <700px height): Deep Maroon Panel Below Subject | Desktop: Transparent Bottom Overlay */}
      <div className="relative z-20 shrink-0 min-h-[32%] [@media(max-height:699px)]:min-h-[36%] md:min-h-0 md:flex md:h-full md:w-full md:flex-col md:items-center md:justify-end bg-[#2B080E]/[0.92] md:bg-transparent px-5 pt-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] [@media(max-height:699px)]:pt-3.5 [@media(max-height:699px)]:pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:px-8 md:pt-0 md:pb-16 text-center">
        {/* Soft 40px Gradient Feather Above Mobile Text Panel Seam */}
        <div
          aria-hidden="true"
          className="pointer-events-none md:hidden absolute -top-10 inset-x-0 h-10 bg-gradient-to-b from-transparent to-[#2B080E]/[0.92]"
        />

        <motion.div
          initial={animateInitial}
          animate={animateTarget}
          transition={animateTransition}
          className="mx-auto flex max-w-3xl w-full flex-col items-center"
        >
          <span className="font-sans text-[11px] md:text-[12px] font-medium uppercase tracking-[0.22em] md:tracking-[0.28em] text-[#E4B765]">
            HERITAGE SILK ATELIER
          </span>

          <h1 className="mt-[10px] md:mt-2 font-serif text-[34px] [@media(max-height:699px)]:text-[30px] sm:text-[36px] md:text-[56px] font-medium leading-[1.1] md:leading-[1.08] tracking-[-0.01em] text-[#F9F1E9] drop-shadow-[0_4px_20px_rgba(62,7,17,0.7)]">
            Woven in Heritage.{' '}
            <span className="block italic font-normal text-[#E4B765] md:text-[#F9F1E9]">
              Draped for Now.
            </span>
          </h1>

          <div className="mt-5 [@media(max-height:699px)]:mt-3.5 md:mt-6 flex w-full md:w-auto flex-col md:flex-row items-center justify-center gap-3 [@media(max-height:699px)]:gap-1.5 md:gap-4">
            <button
              type="button"
              onClick={onExploreClick}
              className="w-full md:w-auto h-[52px] md:h-auto rounded-[10px] md:rounded-none bg-[#E4B765] px-7 py-3 font-sans text-[13px] md:text-xs font-semibold uppercase tracking-[0.14em] md:tracking-[0.16em] text-[#2B080E] md:text-[#3E0711] transition-colors duration-300 hover:bg-[#F9F1E9] cursor-pointer"
            >
              Explore Collection
            </button>

            <button
              type="button"
              onClick={onWatchDrapeClick}
              className="inline-flex min-h-[44px] md:min-h-0 items-center justify-center gap-1.5 bg-transparent md:border md:border-[#F9F1E9]/70 md:bg-[#3E0711]/25 px-3 md:px-7 py-2 md:py-3 font-sans text-[13px] md:text-xs font-medium tracking-[0.04em] md:uppercase md:tracking-[0.16em] text-[#F9F1E9]/85 md:text-[#F9F1E9] md:backdrop-blur-xs transition-colors duration-300 hover:text-[#E4B765] md:hover:border-[#E4B765] cursor-pointer"
            >
              <span>Watch Drape</span>
              <span aria-hidden="true" className="md:hidden">→</span>
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
