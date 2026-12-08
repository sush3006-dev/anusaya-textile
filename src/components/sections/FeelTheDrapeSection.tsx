import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { drapeReels, formatINR } from '../../data/mockData';
import { OrnateSectionHeading } from '../ui/RoyalOrnaments';
import { SilkImage } from '../ui/SilkImage';

interface FeelTheDrapeSectionProps {
  onOpenProduct: (catalogId: string) => void;
}

export const FeelTheDrapeSection: React.FC<FeelTheDrapeSectionProps> = ({
  onOpenProduct,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);

  const activeReel = drapeReels[activeIndex];
  const otherReels = drapeReels
    .map((reel, idx) => ({ reel, idx }))
    .filter(({ idx }) => idx !== activeIndex);

  const leftThumbs = otherReels.slice(0, 2);
  const rightThumbs = otherReels.slice(2, 4);

  useEffect(() => {
    const node = stageRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setIsPlaying(entry.isIntersecting);
        });
      },
      { threshold: 0.35 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 0 : prev + 1));
    }, 120);
    return () => window.clearInterval(interval);
  }, [isPlaying, activeIndex]);

  const handleSelectReel = (idx: number) => {
    setActiveIndex(idx);
    setProgress(0);
    setIsPlaying(true);
  };

  return (
    <section
      id="feel-the-drape"
      aria-labelledby="feel-drape-heading"
      className="bg-cream-royal w-full py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
        <OrnateSectionHeading
          id="feel-drape-heading"
          eyebrow="Movement & Fall Study"
          title="Feel the Drape"
          subtitle="Observe how pure mulberry pleats settle and catch golden daylight before choosing your heirloom weave."
        />

        <div
          ref={stageRef}
          className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center"
        >
          {/* Left Flank Thumbnails (Desktop) */}
          <div className="hidden lg:flex lg:col-span-3 flex-col gap-5 items-end">
            {leftThumbs.map(({ reel, idx }) => (
              <button
                key={reel.id}
                type="button"
                onClick={() => handleSelectReel(idx)}
                className="group relative aspect-[9/16] w-44 overflow-hidden rounded-2xl border-2 border-[#D8A955]/70 bg-[#240307] text-left shadow-md transition-transform duration-300 hover:-translate-y-1 hover:border-[#420810]"
              >
                <SilkImage
                  src={reel.posterImage}
                  alt={reel.title}
                  fallbackGradient={reel.fallbackGradient}
                  imgClassName={`${reel.imageFilterClass || ''} group-hover:scale-105 opacity-92`}
                  objectPosition="center 15%"
                  className="h-full w-full"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#210206]/88 via-transparent to-transparent" />
                <span className="bg-royal-gold absolute top-3 right-3 inline-flex h-7 w-7 items-center justify-center rounded-full text-[#31050A] shadow">
                  <Play className="h-3 w-3 fill-current ml-0.5" />
                </span>
                <div className="absolute inset-x-0 bottom-0 p-3">
                  <span className="block text-[10px] tracking-[0.12em] text-[#F3D998]">
                    {reel.duration} · {reel.weave}
                  </span>
                  <span className="mt-0.5 block font-serif text-base font-medium leading-tight text-[#FBF4EC]">
                    {reel.title}
                  </span>
                </div>
              </button>
            ))}
          </div>

          {/* Center Tall Vertical 9:16 Drape Showcase Frame */}
          <div className="lg:col-span-6 flex flex-col items-center">
            <div className="relative w-full max-w-[360px] sm:max-w-[390px] rounded-3xl border-2 border-[#D8A955] bg-[#FFFDF9] p-2.5 shadow-[0_24px_48px_-22px_rgba(66,8,16,0.3)]">
              <div className="relative aspect-[9/16] w-full overflow-hidden rounded-2xl bg-[#240307]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeReel.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.45 }}
                    className="absolute inset-0"
                  >
                    <motion.div
                      animate={
                        isPlaying
                          ? {
                              scale: [1.02, 1.11, 1.04],
                              y: ['0%', '-2.5%', '0%'],
                            }
                          : { scale: 1.02, y: '0%' }
                      }
                      transition={{
                        duration: 11,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                      className="h-full w-full"
                    >
                      <SilkImage
                        src={activeReel.posterImage}
                        alt={`Drape motion preview of ${activeReel.title}`}
                        fallbackGradient={activeReel.fallbackGradient}
                        imgClassName={activeReel.imageFilterClass}
                        objectPosition="center 15%"
                        className="h-full w-full"
                      />
                    </motion.div>

                    {isPlaying && (
                      <motion.div
                        aria-hidden="true"
                        animate={{ x: ['-120%', '180%'] }}
                        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                        className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-[#F3D998]/22 to-transparent"
                      />
                    )}
                  </motion.div>
                </AnimatePresence>

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#210206]/92 via-transparent to-[#210206]/35"
                />

                <div className="absolute inset-x-4 top-4 z-10">
                  <div className="h-[2.5px] w-full rounded-full bg-[#FBF4EC]/25 overflow-hidden">
                    <div
                      className="h-full bg-royal-gold transition-all duration-150"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-[11px] tracking-[0.12em] text-[#FBF4EC]/92">
                      {activeReel.drapeStyle}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setIsPlaying((p) => !p)}
                        aria-label={isPlaying ? 'Pause drape showcase' : 'Play drape showcase'}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D8A955]/70 bg-[#420810]/80 text-[#F5DC9B] transition-colors hover:bg-royal-gold hover:text-[#31050A]"
                      >
                        {isPlaying ? (
                          <Pause className="h-3.5 w-3.5" />
                        ) : (
                          <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsMuted((m) => !m)}
                        aria-label={isMuted ? 'Unmute ambient loom audio' : 'Mute ambient loom audio'}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D8A955]/70 bg-[#420810]/80 text-[#F5DC9B] transition-colors hover:bg-royal-gold hover:text-[#31050A]"
                      >
                        {isMuted ? (
                          <VolumeX className="h-3.5 w-3.5" />
                        ) : (
                          <Volume2 className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="absolute inset-x-0 bottom-0 z-10 p-5 text-[#FBF4EC]">
                  <p className="text-xs tracking-[0.12em] text-[#F3D998]">
                    {activeReel.weave} · {activeReel.duration}
                  </p>
                  <h3 className="mt-1 font-serif text-2xl font-semibold">
                    {activeReel.title}
                  </h3>
                  <p className="tabular-price mt-1 text-sm font-medium text-[#FBF4EC]/90">
                    {formatINR(activeReel.priceINR)}
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenProduct(activeReel.catalogId)}
              className="mt-5 inline-flex w-full max-w-[360px] sm:max-w-[390px] items-center justify-center gap-2.5 rounded-full bg-[#420810] px-7 py-3.5 text-sm font-medium tracking-[0.04em] text-[#F5DC9B] shadow-md transition-colors hover:bg-[#5E0E1A]"
            >
              <span>Shop This Look</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Right Flank Thumbnails (Desktop) */}
          <div className="hidden lg:flex lg:col-span-3 flex-col gap-5 items-start">
            {rightThumbs.map(({ reel, idx }) => (
              <button
                key={reel.id}
                type="button"
                onClick={() => handleSelectReel(idx)}
                className="group relative aspect-[9/16] w-44 overflow-hidden rounded-2xl border-2 border-[#D8A955]/70 bg-[#240307] text-left shadow-md transition-transform duration-300 hover:-translate-y-1 hover:border-[#420810]"
              >
                <SilkImage
                  src={reel.posterImage}
                  alt={reel.title}
                  fallbackGradient={reel.fallbackGradient}
                  imgClassName={`${reel.imageFilterClass || ''} group-hover:scale-105 opacity-92`}
                  objectPosition="center 15%"
                  className="h-full w-full"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#210206]/88 via-transparent to-transparent" />
                <span className="bg-royal-gold absolute top-3 right-3 inline-flex h-7 w-7 items-center justify-center rounded-full text-[#31050A] shadow">
                  <Play className="h-3 w-3 fill-current ml-0.5" />
                </span>
                <div className="absolute inset-x-0 bottom-0 p-3">
                  <span className="block text-[10px] tracking-[0.12em] text-[#F3D998]">
                    {reel.duration} · {reel.weave}
                  </span>
                  <span className="mt-0.5 block font-serif text-base font-medium leading-tight text-[#FBF4EC]">
                    {reel.title}
                  </span>
                </div>
              </button>
            ))}
          </div>

          {/* Mobile Horizontal 4-Reel Switcher */}
          <div className="lg:hidden no-scrollbar flex gap-3.5 overflow-x-auto pb-2 snap-x">
            {otherReels.map(({ reel, idx }) => (
              <button
                key={reel.id}
                type="button"
                onClick={() => handleSelectReel(idx)}
                className="relative aspect-[9/16] w-32 shrink-0 snap-start overflow-hidden rounded-xl border border-[#D8A955]/75 text-left"
              >
                <SilkImage
                  src={reel.posterImage}
                  alt={reel.title}
                  fallbackGradient={reel.fallbackGradient}
                  imgClassName={reel.imageFilterClass}
                  objectPosition="center 15%"
                  className="h-full w-full"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#210206]/90 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-2.5">
                  <span className="block text-[10px] text-[#F3D998]">{reel.duration}</span>
                  <span className="block font-serif text-sm leading-tight text-[#FBF4EC] line-clamp-2">
                    {reel.title}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
