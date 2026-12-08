import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Award,
  Check,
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
import {
  AnusayaBrandLockup,
  DamaskCornerFlourish,
  OrnateSectionHeading,
} from '../ui/RoyalOrnaments';
import { SilkImage } from '../ui/SilkImage';

interface ReviewsAndFooterSectionProps {
  onSelectCategory: (category: NavCategory) => void;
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
  'Shipping Policy': {
    title: 'Shipping & Insured Dispatch Policy',
    body: [
      'Every Anusaya Textile handloom saree is inspected by our master archivist before being wrapped in unbleached mulmul cotton inside a rigid archival keepsake box.',
      'Ready-to-ship single-loom sarees dispatch within 24–48 business hours via insured BlueDart or Delhivery Air Express across India.',
      'All domestic shipments within India are 100% complimentary and fully insured until signed delivery.',
    ],
  },
  'Returns & Refunds': {
    title: '7-Day Easy Exchange & Returns',
    body: [
      'We accept exchanges or atelier credit requests within 7 days of delivery for unworn, unwashed sarees with the original Silk Mark card and Anusaya loom seal intact.',
      'Sarees customized with fall & pico or stitched blouse tailoring are final sale unless received with a transit defect.',
      'To arrange a doorstep pickup, message our concierge on WhatsApp with your Order ID.',
    ],
  },
  'Privacy Policy': {
    title: 'Patron Privacy Commitment',
    body: [
      'Anusaya Textile collects only the shipping, contact, and delivery pin-code information needed to fulfill orders and provide requested WhatsApp consultations.',
      'We never sell patron records. Payments are processed over encrypted UPI and PCI-DSS compliant Indian gateways.',
    ],
  },
  'Terms of Service': {
    title: 'Atelier Terms of Service',
    body: [
      'Because our sarees are handwoven on traditional throw-shuttle and pit looms in Kanchipuram, Varanasi, Yeola, and Chanderi, subtle slubs in mulberry yarn and slight variations in artisanal dye baths are authentic markers of handcraft.',
      'All prices are listed in Indian Rupees (INR) inclusive of applicable GST.',
    ],
  },
};

export const ReviewsAndFooterSection: React.FC<ReviewsAndFooterSectionProps> = ({
  onSelectCategory,
}) => {
  const [openPolicy, setOpenPolicy] = useState<string | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || !newsletterEmail.includes('@')) return;
    setSubscribed(true);
    setNewsletterEmail('');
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

      {/* Two-Tier Deep Velvet Maroon Footer matching Reference Design */}
      <footer
        id="our-story"
        className="bg-velvet-maroon relative w-full overflow-hidden border-t-2 border-[#D8A955]/75 text-[#FBF4EC]"
      >
        <DamaskCornerFlourish className="absolute -left-8 bottom-0 h-52 w-52 opacity-40" />
        <DamaskCornerFlourish className="absolute -right-8 top-0 h-52 w-52 -scale-x-100 opacity-40" />

        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          {/* UPPER TIER: Left Newsletter Form | Right Brand Crest & Pledge */}
          <div className="grid grid-cols-1 items-center gap-10 border-b border-[#D8A955]/35 py-12 lg:grid-cols-12 lg:gap-0">
            {/* Left: Newsletter Subscribe */}
            <div className="lg:col-span-6 lg:pr-12">
              <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F6E2AE]">
                Subscribe to Our Atelier Dispatch
              </h3>
              <p className="mt-1.5 text-xs sm:text-sm text-[#FBF4EC]/80">
                Receive private previews of single-loom Kanjivaram, Banarasi, and Paithani releases.
              </p>

              {subscribed ? (
                <div className="mt-5 inline-flex items-center gap-2 rounded-lg border border-[#D8A955]/60 bg-[#2A0409]/80 px-4 py-3 text-xs text-[#F3D998]">
                  <Check className="h-4 w-4" />
                  <span>Welcome to the Anusaya Patron Circle. Your private preview invite is on its way.</span>
                </div>
              ) : (
                <form
                  onSubmit={handleSubscribe}
                  className="mt-5 flex max-w-md overflow-hidden rounded-lg border border-[#D8A955]/70 shadow-md"
                >
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Enter your email address"
                    aria-label="Email address for atelier newsletter"
                    className="flex-1 bg-[#FFFDF9] px-4 py-3 text-sm text-[#2B1014] placeholder:text-[#6E4E52] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="bg-royal-gold px-6 py-3 text-xs sm:text-sm font-semibold text-[#31050A] whitespace-nowrap shrink-0 transition-opacity hover:opacity-95"
                  >
                    Subscribe
                  </button>
                </form>
              )}
            </div>

            {/* Right: Ornate Brand Crest, Pledge & Circular Gold Social Buttons */}
            <div className="lg:col-span-6 lg:border-l lg:border-[#D8A955]/30 lg:pl-12 flex flex-col items-start lg:items-center lg:text-center">
              <AnusayaBrandLockup dark />
              <p className="mt-4 max-w-md text-xs sm:text-sm leading-relaxed text-[#FBF4EC]/80">
                Partnering directly with master weaving families in Kanchipuram, Varanasi, Yeola, Chanderi, and Phulia—bringing authentic Silk Mark certified heirlooms from pit loom to wardrobe.
              </p>

              <div className="mt-5 flex items-center gap-3">
                <a
                  href="https://wa.me/919820411809"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="WhatsApp Concierge"
                  className="bg-royal-gold inline-flex h-9 w-9 items-center justify-center rounded-full text-[#31050A] transition-transform hover:scale-105"
                >
                  <MessageCircle className="h-4 w-4" />
                </a>
                <a
                  href="#our-story"
                  aria-label="Instagram"
                  className="bg-royal-gold inline-flex h-9 w-9 items-center justify-center rounded-full text-[#31050A] transition-transform hover:scale-105"
                >
                  <Instagram className="h-4 w-4" />
                </a>
                <a
                  href="mailto:concierge@anusayatextile.in"
                  aria-label="Email Concierge"
                  className="bg-royal-gold inline-flex h-9 w-9 items-center justify-center rounded-full text-[#31050A] transition-transform hover:scale-105"
                >
                  <Mail className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>

          {/* LOWER TIER: 4-Column Links & Atelier Contact */}
          <div className="grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
            {/* Col 1: Collections */}
            <div>
              <h4 className="font-serif text-xl font-semibold text-[#F6E2AE]">
                Collections
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm text-[#FBF4EC]/82">
                {(['New Arrivals', 'Kanjivaram', 'Banarasi', 'Paithani', 'Cotton', 'Bridal'] as NavCategory[]).map(
                  (col) => (
                    <li key={col}>
                      <button
                        type="button"
                        onClick={() => onSelectCategory(col)}
                        className="transition-colors hover:text-[#F3D998]"
                      >
                        {col}
                      </button>
                    </li>
                  )
                )}
              </ul>
            </div>

            {/* Col 2: Policies & Legal */}
            <div>
              <h4 className="font-serif text-xl font-semibold text-[#F6E2AE]">
                Patron Care & Policies
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm text-[#FBF4EC]/82">
                {Object.keys(POLICY_COPY).map((policyName) => (
                  <li key={policyName}>
                    <button
                      type="button"
                      onClick={() => setOpenPolicy(policyName)}
                      className="transition-colors hover:text-[#F3D998]"
                    >
                      {policyName}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 3: Loom Clusters */}
            <div>
              <h4 className="font-serif text-xl font-semibold text-[#F6E2AE]">
                Weaving Clusters
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm text-[#FBF4EC]/82">
                <li>Kanchipuram, Tamil Nadu</li>
                <li>Varanasi, Uttar Pradesh</li>
                <li>Yeola, Maharashtra</li>
                <li>Chanderi, Madhya Pradesh</li>
                <li>Phulia, West Bengal</li>
              </ul>
            </div>

            {/* Col 4: Contact & Legal Business */}
            <div>
              <h4 className="font-serif text-xl font-semibold text-[#F6E2AE]">
                Contact Atelier
              </h4>
              <div className="mt-4 space-y-3 text-sm text-[#FBF4EC]/85">
                <a
                  href="https://wa.me/919820411809"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 hover:text-[#F3D998]"
                >
                  <Phone className="h-4 w-4 shrink-0 text-[#E4B765]" />
                  <span className="tabular-price">+91 98204 11809</span>
                </a>
                <p className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-[#E4B765]" />
                  <span>concierge@anusayatextile.in</span>
                </p>
                <p className="flex items-start gap-2.5 text-xs leading-relaxed text-[#FBF4EC]/75">
                  <MapPin className="h-4 w-4 shrink-0 text-[#E4B765] mt-0.5" />
                  <span>
                    Anusaya Textile Heritage Pvt. Ltd., 14 Heritage Weaver’s Arcade, Laxmi Road, Pune — 411030, Maharashtra
                  </span>
                </p>
                <p className="tabular-price text-xs text-[#E4B765]">
                  GSTIN: 27AAECA9412K1Z8
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Centered Copyright Bar */}
          <div className="border-t border-[#D8A955]/30 py-6 text-center text-xs text-[#FBF4EC]/70">
            © {new Date().getFullYear()} Anusaya Textile Heritage Pvt. Ltd. All rights reserved. · Silk Mark Certified Handlooms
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
