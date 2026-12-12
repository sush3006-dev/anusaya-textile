import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

export interface HeritageOriginTagProps {
  /** Ordered origin/heritage labels separated by 3px gold dots. */
  items: string[];
  /** Compact fallback labels for screens < 640px if the full list overflows 88% width. */
  compactItems?: string[];
  /** Show 14px woven leaf/loom gold emblem on the left when it fits cleanly. */
  showIcon?: boolean;
  /** Override bottom-left inset classes inside image containers. */
  positionClassName?: string;
  /** Border radius matching parent image radius minus 4px on mobile, pill on desktop. */
  radiusClassName?: string;
  /** Render inline (e.g. inside inspector action strip) rather than absolute bottom-left. */
  inline?: boolean;
  className?: string;
}

const EASE = [0.22, 1, 0.36, 1] as const;

export const HeritageOriginTag: React.FC<HeritageOriginTagProps> = ({
  items,
  compactItems,
  showIcon = true,
  positionClassName = 'bottom-3 left-3 md:bottom-4 md:left-4',
  radiusClassName = 'rounded-[10px] md:rounded-full',
  inline = false,
  className = '',
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const containerRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const fullNaturalWidthRef = useRef<number>(0);
  const [useCompact, setUseCompact] = useState(false);

  const fullLabel = items.join(' · ');

  // Re-evaluate compact mode only when label text changes
  useEffect(() => {
    fullNaturalWidthRef.current = 0;
    setUseCompact(false);
  }, [fullLabel]);

  // Measure parent width cleanly (no ResizeObserver loop on self) and fall back to compactItems on < 640px
  useLayoutEffect(() => {
    const evaluateFit = () => {
      const container = containerRef.current;
      const content = contentRef.current;
      const parent = container?.parentElement;
      if (!container || !content || !parent) return;

      const isSmallScreen = window.innerWidth < 640;
      if (!isSmallScreen || !compactItems || compactItems.length === 0) {
        setUseCompact(false);
        return;
      }

      if (!useCompact) {
        fullNaturalWidthRef.current = content.scrollWidth;
      }

      const maxAvailableContentWidth = Math.max(0, parent.clientWidth * 0.88 - 22);
      const neededWidth = fullNaturalWidthRef.current || content.scrollWidth;
      const shouldCompact = neededWidth > maxAvailableContentWidth;

      if (shouldCompact !== useCompact) {
        setUseCompact(shouldCompact);
      }
    };

    evaluateFit();

    const parentEl = containerRef.current?.parentElement;
    const ro =
      typeof ResizeObserver !== 'undefined' && parentEl
        ? new ResizeObserver(evaluateFit)
        : null;

    if (ro && parentEl) {
      ro.observe(parentEl);
    }
    window.addEventListener('resize', evaluateFit, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', evaluateFit);
    };
  }, [fullLabel, compactItems, useCompact]);

  const activeItems =
    useCompact && compactItems && compactItems.length > 0 ? compactItems : items;
  const shouldRenderIcon = showIcon && !useCompact;

  return (
    <motion.div
      ref={containerRef}
      role="note"
      aria-label={fullLabel}
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.3, ease: EASE }}
      className={`${
        inline ? 'relative inline-flex' : `pointer-events-none absolute z-30 ${positionClassName}`
      } inline-flex max-w-[88%] sm:max-w-[80%] items-center overflow-hidden border border-[#E4B765]/[0.45] bg-[#2B080E]/[0.72] px-[10px] py-[4px] md:px-3 md:py-[6px] ${radiusClassName} shadow-[0_8px_20px_-8px_rgba(0,0,0,0.45)] backdrop-blur-[8px] ${className}`}
    >
      {shouldRenderIcon && (
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          fill="none"
          className="mr-[6px] h-[14px] w-[14px] shrink-0 text-[#E4B765]"
        >
          {/* Delicate Handloom Shuttle & Leaf Accent */}
          <path
            d="M2.5 11.5C5.2 10.8 7.5 8.8 13.5 3.5C12.2 8.2 9.4 11.4 4.8 12.6L2.5 11.5Z"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path
            d="M5.2 10.6L10.6 5.8"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
        </svg>
      )}

      <div
        ref={contentRef}
        className="min-w-0 flex-1 truncate whitespace-nowrap font-sans text-[10px] font-semibold uppercase tracking-[0.14em] leading-tight text-[#F9F1E9] sm:font-serif sm:text-[13px] sm:font-medium sm:normal-case sm:tracking-[0.02em]"
      >
        {activeItems.map((segment, index) => (
          <React.Fragment key={`${segment}-${index}`}>
            {index > 0 && (
              <span
                aria-hidden="true"
                className="mx-[6px] inline-block h-[3px] w-[3px] align-middle rounded-full bg-[#E4B765]"
              />
            )}
            <span>{segment}</span>
          </React.Fragment>
        ))}
      </div>
    </motion.div>
  );
};
