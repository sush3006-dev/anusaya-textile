import React, { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface HeroBannerProps {
  onExploreClick: () => void;
  onWatchDrapeClick: () => void;
}

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;
const SHOWROOM_REPLAY_START_SECONDS = 3.5;

export const HeroBanner: React.FC<HeroBannerProps> = ({
  onExploreClick,
  onWatchDrapeClick,
}) => {
  const heroRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hasLeftHeroRef = useRef(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !shouldReduceMotion) return;

    const seekToFinalFrame = () => {
      video.pause();
      if (Number.isFinite(video.duration) && video.duration > 0) {
        video.currentTime = Math.max(0, video.duration - 0.01);
      }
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
    if (!heroEl || shouldReduceMotion) return;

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
  }, [shouldReduceMotion]);

  return (
    <section
      ref={heroRef}
      aria-label="Anusaya Textile Heritage Showroom"
      className="relative h-screen min-h-[640px] w-full overflow-hidden bg-[#3E0711]"
    >
      {/* Full-Screen Cinematic Showroom Video (Plays Once, Replays 3.5s-End on Re-Entry) */}
      <video
        ref={videoRef}
        src="/videos/hero-showroom.mp4"
        autoPlay={!shouldReduceMotion}
        muted
        playsInline
        preload="auto"
        className="absolute inset-0 h-full w-full object-cover object-top scale-[1.15] origin-top"
      />

      {/* Top Gradient Scrim: Keeps Fixed Transparent Navbar Razor-Sharp Over Chandeliers */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 z-10 h-40 bg-gradient-to-b from-[#3E0711]/80 via-[#3E0711]/25 to-transparent"
      />

      {/* Bottom Gradient Scrim: Soft Editorial Backing Without Obscuring Center Sarees */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 inset-x-0 z-10 h-64 bg-gradient-to-t from-[#3E0711]/90 via-[#3E0711]/35 to-transparent"
      />

      {/* Low-Center Hero Copy & Actions (Synced With Velvet Curtain Reveal) */}
      <div className="relative z-20 flex h-full w-full flex-col items-center justify-end px-4 pb-14 text-center sm:px-8 md:pb-16">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : { duration: 0.9, delay: 1.8, ease: LUXURY_EASE }
          }
          className="flex max-w-3xl flex-col items-center"
        >
          <span className="font-sans text-[11px] sm:text-xs font-medium uppercase tracking-[0.28em] text-[#E4B765]">
            HERITAGE SILK ATELIER
          </span>

          <h1 className="mt-2.5 font-serif text-4xl sm:text-5xl md:text-[56px] font-medium leading-[1.08] tracking-[-0.01em] text-[#F9F1E9] drop-shadow-[0_4px_20px_rgba(62,7,17,0.7)]">
            Woven in Heritage.{' '}
            <span className="italic font-normal">Draped for Now.</span>
          </h1>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3.5 sm:gap-4">
            <button
              type="button"
              onClick={onExploreClick}
              className="bg-[#E4B765] px-7 py-3 font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#3E0711] transition-colors duration-300 hover:bg-[#F9F1E9] cursor-pointer"
            >
              Explore Collection
            </button>

            <button
              type="button"
              onClick={onWatchDrapeClick}
              className="border border-[#F9F1E9]/70 bg-[#3E0711]/25 px-7 py-3 font-sans text-xs font-medium uppercase tracking-[0.16em] text-[#F9F1E9] backdrop-blur-xs transition-colors duration-300 hover:border-[#E4B765] hover:text-[#E4B765] cursor-pointer"
            >
              Watch Drape
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
