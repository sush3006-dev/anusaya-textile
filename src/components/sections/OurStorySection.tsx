import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { HeritageOriginTag } from '../ui/HeritageOriginTag';

interface OurStorySectionProps {
  onExploreCollection?: () => void;
}

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

const CRAFT_PILLARS = [
  {
    code: '01 · HAND-INSPECTED EFFORT',
    description:
      'Personally checked by our founders for pure silk, zari finish, and comfortable drape.',
  },
  {
    code: '02 · MAHARASHTRA TO ALL INDIA',
    description:
      'Curating Paithani, Kanjivaram, Banarasi, and Chanderi heritage under one roof.',
  },
  {
    code: '03 · BUILT FOR YOUR MILESTONES',
    description:
      'Crafted for weddings, festivals, and family moments meant to last for generations.',
  },
] as const;

export const OurStorySection: React.FC<OurStorySectionProps> = ({
  onExploreCollection,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [imageFailed, setImageFailed] = useState(false);
  const [expandedStory, setExpandedStory] = useState(false);

  const handleExploreClick = () => {
    if (onExploreCollection) {
      onExploreCollection();
      return;
    }

    const target =
      document.getElementById('our-collection') ||
      document.getElementById('collection-catalog') ||
      document.getElementById('try-the-look');

    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="our-story"
      aria-labelledby="our-story-heading"
      className="scroll-mt-20 relative w-full overflow-hidden bg-[#F9F3EE]"
      style={{
        backgroundImage:
          'radial-gradient(ellipse at 28% 42%, rgba(228, 183, 101, 0.13) 0%, transparent 62%)',
      }}
    >
      {/* Subtle Woven Silk-Linen Micro-Texture (Hidden on Phones for Calm Layout) */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:block absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, #3E0711 0px, #3E0711 1px, transparent 1px, transparent 10px), repeating-linear-gradient(90deg, #C9963B 0px, #C9963B 1px, transparent 1px, transparent 10px)',
        }}
      />

      {/* Top Antique-Gold Diamond Hairline Divider */}
      <div
        aria-hidden="true"
        className="relative z-10 mx-auto flex max-w-[1360px] items-center justify-center px-5 sm:px-6 pt-8 md:pt-10 md:px-12"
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

      {/* Main 2-Column Split */}
      <div className="relative z-10 mx-auto max-w-[1360px] px-5 sm:px-6 py-14 sm:py-16 md:px-12">
        <div className="grid grid-cols-1 items-center gap-7 md:gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left Column (Visual Frame — 5 Cols) */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease: LUXURY_EASE }}
            className="lg:col-span-5"
          >
            <div
              className="relative aspect-[16/10] md:aspect-[4/5] w-full overflow-hidden rounded-[16px] md:rounded-[20px] border border-[#C9963B]/40 shadow-[0_22px_44px_-18px_rgba(43,8,14,0.22)]"
              style={{
                background:
                  'radial-gradient(circle at 50% 38%, #5D1220 0%, #3E0711 54%, #2B080E 100%)',
              }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'radial-gradient(circle at 50% 32%, rgba(228, 183, 101, 0.15) 0%, transparent 62%)',
                }}
              />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3 z-20 rounded-[14px] border border-[#E4B765]/30"
              />

              {!imageFailed ? (
                <img
                  src="/images/royal-heritage/2.webp"
                  alt="Handwoven silk saree showcased by Anusaya Textile"
                  loading="lazy"
                  onError={() => setImageFailed(true)}
                  className="relative z-10 h-full w-full object-contain object-bottom px-5 pt-7 drop-shadow-[0_18px_28px_rgba(12,2,4,0.55)]"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="relative z-10 flex h-full w-full items-center justify-center p-10 text-center"
                >
                  <p
                    className="text-2xl text-[#E4B765]"
                    style={{ fontFamily: "'Tiro Devanagari Marathi', serif" }}
                  >
                    अनुसया
                  </p>
                </div>
              )}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 z-15 h-28 bg-gradient-to-t from-[#1B0408]/80 via-[#1B0408]/25 to-transparent"
              />

              <HeritageOriginTag
                items={['Maharashtra', 'Yeola', 'Kanchipuram', 'Banarasi']}
                compactItems={['Yeola', 'Banarasi']}
              />
            </div>
          </motion.div>

          {/* Right Column (Story Copy — 7 Cols) */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.6,
              delay: prefersReducedMotion ? 0 : 0.08,
              ease: LUXURY_EASE,
            }}
            className="lg:col-span-7"
          >
            <p className="font-sans text-[12px] md:text-[11px] font-semibold uppercase tracking-[0.12em] md:tracking-[0.22em] text-[#9A702C]">
              OUR STORY · आमचा प्रवास
            </p>

            <h2
              id="our-story-heading"
              className="mt-3 font-serif text-[28px] sm:text-[32px] lg:text-[48px] font-normal leading-[1.1] tracking-[-0.015em] text-[#2B080E]"
            >
              Rooted in Maharashtra,{' '}
              <em
                className="italic font-normal bg-clip-text text-transparent"
                style={{
                  backgroundImage:
                    'linear-gradient(110deg, #8F5B14 0%, #C9963B 52%, #7E4E12 100%)',
                }}
              >
                Woven for All India.
              </em>
            </h2>

            <blockquote className="mt-5 md:mt-6 border-l-0 pl-0 text-center md:border-l-2 md:border-[#C9963B] md:pl-5 md:text-left py-0.5">
              <p
                className="text-[17px] leading-[1.7] md:text-[20px] md:leading-relaxed text-[#3E0711]"
                style={{ fontFamily: "'Tiro Devanagari Marathi', serif" }}
              >
                &ldquo;सौंदर्याचा पारंपरिक साज — महाराष्ट्राच्या वारशातून आणि भारताच्या
                विणकर परंपरेतून, तुमच्या प्रत्येक खास क्षणासाठी.&rdquo;
              </p>
            </blockquote>

            <div className="mt-5 md:mt-6 space-y-4 font-sans text-[15px] leading-[1.6] md:leading-[1.75] text-[#5C4D46]">
              <p>
                From Maharashtra&apos;s Paithani looms to Kanchipuram, Banarasi, and
                Chanderi weaves across India,{' '}
                <strong className="font-semibold text-[#2B080E]">अनुसया</strong> honors
                timeless handloom artistry across every region and milestone.
              </p>
              <p className={expandedStory ? 'block' : 'hidden md:block'}>
                Our founders built this house the hard way—traveling directly to looms,
                inspecting threads and zari by hand, and refusing shortcuts—so every
                saree reaches you with genuine care, comfort, and pride.
              </p>
              <button
                type="button"
                onClick={() => setExpandedStory((prev) => !prev)}
                className="inline-flex min-h-[44px] items-center font-sans text-[14px] font-semibold text-[#3E0711] underline underline-offset-4 md:hidden cursor-pointer"
              >
                {expandedStory ? 'Read less' : 'Read more'}
              </button>
            </div>

            <div className="mt-6 md:mt-8">
              <button
                type="button"
                onClick={handleExploreClick}
                className="group inline-flex w-full md:w-auto min-h-[52px] md:min-h-[48px] items-center justify-center gap-3 rounded-full border border-[#E4B765]/75 bg-[#3E0711] px-7 py-3.5 font-sans text-[12px] font-medium uppercase tracking-[0.14em] md:tracking-[0.18em] text-[#F9F1E9] shadow-[0_12px_28px_-10px_rgba(62,7,17,0.45)] transition-all duration-300 hover:bg-[#2B080E] hover:border-[#E4B765] cursor-pointer"
              >
                <span>Explore Our Weaves</span>
                <ArrowRight
                  aria-hidden="true"
                  className="h-4 w-4 text-[#E4B765] transition-transform duration-300 group-hover:translate-x-1"
                />
              </button>
            </div>
          </motion.div>
        </div>

        {/* Three Concise Trust Pillars (Tablet & Desktop Only to Keep Phone Scroll Calm) */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{
            duration: 0.55,
            delay: prefersReducedMotion ? 0 : 0.12,
            ease: LUXURY_EASE,
          }}
          className="mt-14 hidden md:block border-t border-b border-[#C9963B]/25"
        >
          <div className="grid grid-cols-1 divide-y divide-[#C9963B]/25 md:grid-cols-3 md:divide-y-0 md:divide-x">
            {CRAFT_PILLARS.map((pillar) => (
              <div
                key={pillar.code}
                className="py-6 md:px-8 md:first:pl-0 md:last:pr-0"
              >
                <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A702C]">
                  {pillar.code}
                </p>
                <p className="mt-2 font-sans text-[13.5px] leading-relaxed text-[#5C4D46]">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};
