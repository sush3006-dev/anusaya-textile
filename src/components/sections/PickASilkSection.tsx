import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { weaveCards } from '../../data/mockData';
import { OrnateSectionHeading } from '../ui/RoyalOrnaments';
import { SilkImage } from '../ui/SilkImage';

interface PickASilkSectionProps {
  onSelectWeave: (category: string) => void;
}

export const PickASilkSection: React.FC<PickASilkSectionProps> = ({
  onSelectWeave,
}) => {
  const [hoveredId, setHoveredId] = useState<string>(weaveCards[0].id);

  return (
    <section
      aria-labelledby="pick-silk-heading"
      className="w-full bg-[#F4E9DC] py-20 lg:py-24 border-y border-[#D8A955]/45"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
        <OrnateSectionHeading
          id="pick-silk-heading"
          eyebrow="Five Regional Loom Traditions"
          title="Pick a Silk"
          subtitle="Every Indian weaving cluster carries its own zari grammar, motif lineage, and drape weight. Hover to inspect each craft."
        />

        {/* Desktop Expanding Flex Cards / Mobile Clean Stack */}
        <div className="mt-11 flex flex-col lg:flex-row gap-3.5 lg:h-[520px]">
          {weaveCards.map((card, index) => {
            const isExpanded = hoveredId === card.id;
            return (
              <button
                key={card.id}
                type="button"
                onMouseEnter={() => setHoveredId(card.id)}
                onFocus={() => setHoveredId(card.id)}
                onClick={() => onSelectWeave(card.filterCategory)}
                style={{
                  flexGrow: isExpanded ? 2.6 : 1,
                }}
                className={`group relative overflow-hidden rounded-2xl border-2 text-left transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] h-[220px] sm:h-[260px] lg:h-full lg:min-w-[140px] ${
                  isExpanded
                    ? 'border-[#D8A955] opacity-100 shadow-[0_20px_40px_-18px_rgba(66,8,16,0.35)]'
                    : 'border-[#D8A955]/55 opacity-92 lg:opacity-82 hover:opacity-100'
                }`}
              >
                <SilkImage
                  src={card.image}
                  alt={`${card.title} handloom silk saree from ${card.origin}`}
                  fallbackGradient={card.fallbackGradient}
                  imgClassName={`${card.imageFilterClass || ''} ${
                    isExpanded ? 'scale-[1.03]' : 'scale-100 saturate-[0.82]'
                  }`}
                  objectPosition="center 20%"
                  className="absolute inset-0 h-full w-full"
                />

                {/* Velvet Maroon Contrast Scrim */}
                <div
                  aria-hidden="true"
                  className={`absolute inset-0 transition-opacity duration-500 ${
                    isExpanded
                      ? 'bg-gradient-to-t from-[#240307]/92 via-[#420810]/35 to-transparent'
                      : 'bg-gradient-to-t from-[#240307]/88 via-[#240307]/45 to-[#240307]/20'
                  }`}
                />

                <div className="relative z-10 flex h-full flex-col justify-between p-5 sm:p-6">
                  <div className="flex items-center justify-between">
                    <span className="tabular-price font-serif text-sm tracking-[0.14em] text-[#F3D998]">
                      0{index + 1}
                    </span>
                    <span className="text-[11px] tracking-[0.12em] text-[#FBF4EC]/85">
                      {card.origin}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-serif text-3xl sm:text-[34px] font-semibold leading-none text-[#F6E2AE]">
                      {card.title}
                    </h3>

                    <div
                      className={`overflow-hidden transition-all duration-500 ${
                        isExpanded
                          ? 'mt-3 max-h-28 opacity-100'
                          : 'mt-2 max-h-20 lg:mt-0 lg:max-h-0 lg:opacity-0'
                      }`}
                    >
                      <p className="max-w-sm text-xs sm:text-sm leading-relaxed text-[#FBF4EC]/90">
                        {card.description}
                      </p>
                      <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-royal-gold px-4 py-1.5 text-xs font-semibold text-[#31050A]">
                        <span>Explore {card.title}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
