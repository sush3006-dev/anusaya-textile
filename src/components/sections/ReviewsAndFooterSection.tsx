import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Award,
  Headphones,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  ShieldCheck,
  Star,
  Truck,
  X,
} from 'lucide-react';
import { customerReviews } from '../../data/mockData';
import type { NavCategory } from './Header';
import { OrnateSectionHeading } from '../ui/RoyalOrnaments';
import { SilkImage } from '../ui/SilkImage';

interface ReviewsAndFooterSectionProps {
  onSelectCategory: (category: NavCategory) => void;
  onOpenOrders?: (tab?: 'my-orders' | 'track') => void;
  onOpenAdmin?: () => void;
}

const TRUST_PILLARS = [
  {
    icon: Truck,
    title: 'Pan-India Delivery',
    detail: 'Complimentary insured shipping',
  },
  {
    icon: Award,
    title: 'Silk Mark Certified',
    detail: '100% authentic pure handloom',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Payment',
    detail: '100% encrypted UPI & Cards',
  },
  {
    icon: RefreshCw,
    title: '7-Day Easy Exchange',
    detail: 'Doorstep exchange pickup',
  },
  {
    icon: Headphones,
    title: 'Atelier Concierge',
    detail: 'WhatsApp drape styling help',
  },
];

const POLICY_COPY: Record<string, { title: string; body: string[] }> = {
  'Shipping & Returns': {
    title: 'Complimentary Shipping & 7-Day Returns',
    body: [
      'Every Anusaya Textile handloom saree is inspected by hand, wrapped in breathable unbleached mulmul cotton, and dispatched within 24–48 business hours via insured express courier across India at zero extra charge.',
      'We gladly accept exchanges or returns within 7 days of delivery for unworn, unwashed sarees with the original Silk Mark card and Anusaya loom seal intact.',
      'To schedule a complimentary doorstep pickup, message our atelier concierge on WhatsApp with your Order ID.',
    ],
  },
  'Silk Care Guide': {
    title: 'Pure Handloom Silk & Zari Care Guide',
    body: [
      'Air your pure Kanjivaram, Paithani, or Banarasi saree in indirect shade for 20 minutes after every wear before refolding.',
      'Store wrapped in unbleached muslin or mulmul cloth in a dry, dark wardrobe—never in plastic covers—and refold along fresh creases every 4 to 6 months to protect real zari threads.',
      'Dry clean only with a trusted specialist experienced in handwoven silk and tested zari borders.',
    ],
  },
  'Privacy Policy': {
    title: 'Patron Privacy Commitment',
    body: [
      'Anusaya Textile collects only the shipping, contact, and delivery information needed to fulfill your orders and assist with requested WhatsApp consultations.',
      'We never sell patron records. Payments are processed over encrypted UPI and PCI-DSS compliant Indian gateways.',
    ],
  },
  'Terms of Service': {
    title: 'Atelier Terms of Service',
    body: [
      'Because our sarees are handwoven on traditional throw-shuttle and pit looms, subtle slubs in mulberry yarn and slight variations in artisanal dye baths are authentic marks of handcraft.',
      'All prices are listed in Indian Rupees (INR) inclusive of applicable GST.',
    ],
  },
};

export const ReviewsAndFooterSection: React.FC<ReviewsAndFooterSectionProps> = ({
  onSelectCategory,
  onOpenOrders,
  onOpenAdmin,
}) => {
  const [openPolicy, setOpenPolicy] = useState<string | null>(null);
  const [footerLogoFailed, setFooterLogoFailed] = useState(false);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      {/* Patron Stories Review Band */}
      <section
        aria-labelledby="patron-reviews-heading"
        className="bg-cream-royal w-full py-20 lg:py-24"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="flex flex-col items-center gap-5 text-center">
            <OrnateSectionHeading
              id="patron-reviews-heading"
              eyebrow="Patron Stories"
              title="Worn & Cherished Across India"
            />

            {/* 4.9 / 5 Rating Anchor */}
            <div className="inline-flex items-center gap-3 rounded-full border border-[#DFC597] bg-[#FFFDF9] px-5 py-2 shadow-sm">
              <div className="flex items-center gap-0.5">
                {[0, 1, 2, 3, 4].map((star) => (
                  <Star
                    key={star}
                    className="h-3.5 w-3.5 fill-[#D8A955] text-[#D8A955]"
                  />
                ))}
              </div>
              <span className="tabular-price text-sm font-semibold text-[#420810]">
                4.9 / 5
              </span>
              <span className="text-xs text-[#6E4E52]">
                · 420+ verified handloom orders
              </span>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {customerReviews.map((review) => (
              <article
                key={review.id}
                className="flex flex-col justify-between rounded-2xl border border-[#DFC597] bg-[#FFFDF9] p-6 shadow-[0_12px_28px_-18px_rgba(66,8,16,0.16)]"
              >
                <div>
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-14 shrink-0 overflow-hidden rounded-lg border border-[#D8A955]/60">
                      <SilkImage
                        src={review.image}
                        alt={review.sareeName}
                        fallbackGradient={review.fallbackGradient}
                        imgClassName={review.imageFilterClass}
                        objectPosition="center 15%"
                        className="h-full w-full"
                      />
                    </div>
                    <div>
                      <h3 className="font-serif text-xl font-semibold text-[#420810]">
                        {review.name}
                      </h3>
                      <p className="text-xs text-[#6E4E52]">
                        {review.city} · {review.date}
                      </p>
                      <p className="mt-1 text-[11px] font-semibold text-[#8B5E2A]">
                        {review.weaveTag}
                      </p>
                    </div>
                  </div>

                  <p className="mt-5 font-serif text-lg italic leading-relaxed text-[#2B1014]">
                    “{review.quote}”
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#E6D2AE]/70 pt-3.5 text-xs text-[#6E4E52]">
                  <span>{review.sareeName}</span>
                  <div className="flex items-center gap-0.5">
                    {[0, 1, 2, 3, 4].map((s) => (
                      <Star
                        key={s}
                        className="h-3 w-3 fill-[#D8A955] text-[#D8A955]"
                      />
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Signature 5-Column Gold-Icon Trust Bar matching Reference Layout */}
      <section
        aria-label="Anusaya Textile Service Guarantees"
        className="w-full border-y border-[#DFC597] bg-[#FFFDF9] py-8"
      >
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-y-6 px-4 sm:grid-cols-3 sm:px-8 lg:grid-cols-5 lg:divide-x lg:divide-[#E6D2AE] lg:px-12">
          {TRUST_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="flex items-center gap-3.5 px-2 lg:justify-center lg:px-4"
              >
                <Icon className="h-8 w-8 shrink-0 text-[#C6923B] stroke-[1.4]" />
                <div>
                  <h3 className="text-sm font-semibold text-[#420810] leading-snug">
                    {pillar.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#6E4E52] leading-tight">
                    {pillar.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Airy, Minimal Deep Maroon Footer */}
      <footer
        id="atelier-footer"
        style={{
          backgroundImage: 'linear-gradient(180deg, #3E0711 0%, #2B080E 100%)',
        }}
        className="relative w-full overflow-x-clip border-t border-[#E4B765]/25 text-[#F9F1E9]"
      >
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
          {/* Clean 3-Part Layout */}
          <div className="grid grid-cols-1 gap-10 py-12 md:grid-cols-12 md:gap-8 md:py-16">
            {/* Part 1: Real Brand Logo + Concise Value Line */}
            <div className="md:col-span-5">
              <div className="flex items-center gap-3.5">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#E4B765]/75 bg-[#2B080E] p-1 shadow-[0_6px_18px_rgba(0,0,0,0.35)]">
                  {!footerLogoFailed ? (
                    <img
                      src="/images/anusaya-logo.png"
                      alt="अनुसया टेक्सटाईल Emblem"
                      onError={() => setFooterLogoFailed(true)}
                      className="h-full w-full rounded-full object-contain"
                    />
                  ) : (
                    <span
                      style={{ fontFamily: "'Amita', serif" }}
                      className="text-2xl font-bold text-[#E4B765]"
                    >
                      अ
                    </span>
                  )}
                </div>

                <div className="min-w-0">
                  <p
                    style={{ fontFamily: "'Amita', serif" }}
                    className="py-0.5 text-[24px] sm:text-[26px] font-bold leading-[1.15] text-[#E4B765]"
                  >
                    अनुसया टेक्सटाईल
                  </p>
                  <p
                    style={{ fontFamily: "'Tiro Devanagari Marathi', serif" }}
                    className="mt-0.5 text-[12px] tracking-[0.14em] text-[#E4B765]/85"
                  >
                    सौंदर्याचा पारंपरिक साज
                  </p>
                </div>
              </div>

              <p className="mt-4 max-w-sm font-sans text-[14px] leading-relaxed text-[#F9F1E9]/80">
                Pure single-loom Indian silk sarees crafted with genuine zari and personal care for life&apos;s treasured milestones.
              </p>

              <div className="mt-5 flex items-center gap-3">
                <a
                  href="https://wa.me/919820411809"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="WhatsApp Concierge"
                  className="inline-flex h-11 w-11 md:h-9 md:w-9 items-center justify-center rounded-full border border-[#E4B765]/40 bg-[#2B080E]/60 text-[#E4B765] transition-colors hover:bg-[#E4B765] hover:text-[#2B080E]"
                >
                  <MessageCircle className="h-4 w-4" />
                </a>
                <a
                  href="#our-story"
                  aria-label="Instagram"
                  className="inline-flex h-11 w-11 md:h-9 md:w-9 items-center justify-center rounded-full border border-[#E4B765]/40 bg-[#2B080E]/60 text-[#E4B765] transition-colors hover:bg-[#E4B765] hover:text-[#2B080E]"
                >
                  <Instagram className="h-4 w-4" />
                </a>
                <a
                  href="mailto:concierge@anusayatextile.in"
                  aria-label="Email Concierge"
                  className="inline-flex h-11 w-11 md:h-9 md:w-9 items-center justify-center rounded-full border border-[#E4B765]/40 bg-[#2B080E]/60 text-[#E4B765] transition-colors hover:bg-[#E4B765] hover:text-[#2B080E]"
                >
                  <Mail className="h-4 w-4" />
                </a>
              </div>
            </div>

            {/* Part 2: Shop & Explore */}
            <div className="md:col-span-3">
              <h4 className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E4B765]">
                Shop &amp; Explore
              </h4>
              <ul className="mt-4 flex flex-col gap-2.5 text-[15px] md:text-sm text-[#F9F1E9]/85">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('bridal-edit')}
                    className="inline-flex min-h-[40px] md:min-h-0 items-center transition-colors hover:text-[#E4B765] cursor-pointer"
                  >
                    Bridal Edit
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('try-the-look')}
                    className="inline-flex min-h-[40px] md:min-h-0 items-center transition-colors hover:text-[#E4B765] cursor-pointer"
                  >
                    Try the Look
                  </button>
                </li>
                {(['Paithani', 'Kanjivaram', 'Banarasi'] as NavCategory[]).map((col) => (
                  <li key={col}>
                    <button
                      type="button"
                      onClick={() => onSelectCategory(col)}
                      className="inline-flex min-h-[40px] md:min-h-0 items-center transition-colors hover:text-[#E4B765] cursor-pointer"
                    >
                      {col}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Part 3: Buyer Care & Contact */}
            <div className="md:col-span-4">
              <h4 className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E4B765]">
                Buyer Care
              </h4>
              <ul className="mt-4 flex flex-col gap-2.5 text-[15px] md:text-sm text-[#F9F1E9]/85">
                {onOpenOrders && (
                  <li>
                    <button
                      type="button"
                      onClick={() => onOpenOrders('track')}
                      className="inline-flex min-h-[40px] md:min-h-0 items-center transition-colors hover:text-[#E4B765] cursor-pointer"
                    >
                      Track Order / My Orders
                    </button>
                  </li>
                )}
                <li>
                  <button
                    type="button"
                    onClick={() => setOpenPolicy('Shipping & Returns')}
                    className="inline-flex min-h-[40px] md:min-h-0 items-center transition-colors hover:text-[#E4B765] cursor-pointer"
                  >
                    Shipping &amp; Returns
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setOpenPolicy('Silk Care Guide')}
                    className="inline-flex min-h-[40px] md:min-h-0 items-center transition-colors hover:text-[#E4B765] cursor-pointer"
                  >
                    Silk Care Guide
                  </button>
                </li>
                <li>
                  <a
                    href="https://wa.me/919820411809"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[40px] md:min-h-0 items-center gap-2.5 transition-colors hover:text-[#E4B765]"
                  >
                    <Phone className="h-4 w-4 shrink-0 text-[#E4B765]" />
                    <span className="tabular-price">+91 98204 11809</span>
                  </a>
                </li>
                <li>
                  <a
                    href="mailto:concierge@anusayatextile.in"
                    className="inline-flex min-h-[40px] md:min-h-0 items-center gap-2.5 transition-colors hover:text-[#E4B765]"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-[#E4B765]" />
                    <span>concierge@anusayatextile.in</span>
                  </a>
                </li>
                <li className="inline-flex min-h-[40px] md:min-h-0 items-start gap-2.5 pt-0.5 text-[#F9F1E9]/80">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E4B765]" />
                  <span>Panvel Flagship Store · Navi Mumbai / Raigad, Maharashtra</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Minimal Bottom Copyright & Legal Bar */}
          <div className="flex flex-col items-center justify-between gap-3 border-t border-[#E4B765]/20 pt-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] text-xs text-[#F9F1E9]/70 sm:flex-row md:py-6">
            <p>© 2026 Anusaya Textile</p>
            <div className="flex flex-wrap items-center gap-5">
              {(['Privacy Policy', 'Terms of Service'] as const).map((policyName) => (
                <button
                  key={policyName}
                  type="button"
                  onClick={() => setOpenPolicy(policyName)}
                  className="inline-flex min-h-[40px] md:min-h-0 items-center transition-colors hover:text-[#E4B765] cursor-pointer"
                >
                  {policyName}
                </button>
              ))}
              {onOpenAdmin && (
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="inline-flex min-h-[40px] md:min-h-0 items-center text-[#E4B765] transition-colors hover:opacity-80 cursor-pointer"
                >
                  Admin Dashboard
                </button>
              )}
            </div>
          </div>
        </div>
      </footer>

      {/* Policy Modal */}
      <AnimatePresence>
        {openPolicy && POLICY_COPY[openPolicy] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpenPolicy(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#230307]/72 p-4 backdrop-blur-[2px]"
          >
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              className="w-full max-w-lg rounded-2xl border-2 border-[#D8A955] bg-[#FFFDF9] p-6 sm:p-8 text-[#2B1014] shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#E6D2AE] pb-4">
                <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#420810]">
                  {POLICY_COPY[openPolicy].title}
                </h3>
                <button
                  type="button"
                  onClick={() => setOpenPolicy(null)}
                  aria-label="Close policy dialog"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#420810] hover:bg-[#F3E7D8]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-5 space-y-3.5 text-sm leading-relaxed text-[#2B1014]/90">
                {POLICY_COPY[openPolicy].body.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
