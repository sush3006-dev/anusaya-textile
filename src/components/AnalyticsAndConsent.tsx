import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Cookie, ShieldCheck } from 'lucide-react';

const COOKIE_CONSENT_STORAGE_KEY = 'anusaya_cookie_consent_v1';
const GA_SCRIPT_ELEMENT_ID = 'anusaya-ga4-script';
const CLARITY_SCRIPT_ELEMENT_ID = 'anusaya-clarity-script';

type ConsentChoice = 'accepted' | 'declined' | null;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
  }
}

function getConfiguredAnalyticsIds(): { gaId: string; clarityId: string } {
  const gaId = (import.meta.env.NEXT_PUBLIC_GA_ID || '').trim();
  const clarityId = (import.meta.env.NEXT_PUBLIC_CLARITY_ID || '').trim();
  return { gaId, clarityId };
}

function loadGoogleAnalytics(gaId: string): void {
  if (!gaId || typeof document === 'undefined') return;
  if (document.getElementById(GA_SCRIPT_ELEMENT_ID)) return;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args);
  };
  window.gtag('js', new Date());
  window.gtag('config', gaId, { anonymize_ip: true });

  const script = document.createElement('script');
  script.id = GA_SCRIPT_ELEMENT_ID;
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
  document.head.appendChild(script);
}

function loadMicrosoftClarity(clarityId: string): void {
  if (!clarityId || typeof document === 'undefined') return;
  if (document.getElementById(CLARITY_SCRIPT_ELEMENT_ID)) return;

  if (!window.clarity) {
    const clarityStub = function (...args: unknown[]) {
      (clarityStub.q = clarityStub.q || []).push(args);
    } as NonNullable<Window['clarity']>;
    window.clarity = clarityStub;
  }

  const script = document.createElement('script');
  script.id = CLARITY_SCRIPT_ELEMENT_ID;
  script.async = true;
  script.src = `https://www.clarity.ms/tag/${encodeURIComponent(clarityId)}`;
  document.head.appendChild(script);
}

interface AnalyticsAndConsentProps {
  disabled?: boolean;
}

export const AnalyticsAndConsent: React.FC<AnalyticsAndConsentProps> = ({
  disabled = false,
}) => {
  const [consent, setConsent] = useState<ConsentChoice>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
      if (saved === 'accepted' || saved === 'declined') {
        setConsent(saved);
      }
    } catch {
      // Storage unavailable in restricted browsing context
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (disabled || consent !== 'accepted') return;

    const { gaId, clarityId } = getConfiguredAnalyticsIds();
    if (gaId) {
      loadGoogleAnalytics(gaId);
    }
    if (clarityId) {
      loadMicrosoftClarity(clarityId);
    }
  }, [consent, disabled]);

  const handleChoice = (choice: 'accepted' | 'declined') => {
    setConsent(choice);
    try {
      window.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, choice);
    } catch {
      // Ignore storage write errors gracefully
    }
  };

  const showBanner = !disabled && hydrated && consent === null;

  return (
    <AnimatePresence>
      {showBanner && (
        <motion.aside
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 14 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          role="dialog"
          aria-label="Cookie preferences"
          className="fixed right-4 bottom-4 left-4 z-40 sm:left-auto sm:right-6 sm:w-[400px] rounded-2xl border border-[#C9963B]/70 bg-[#FFFDF9]/95 p-4 shadow-[0_14px_38px_rgba(43,8,14,0.16)] backdrop-blur-md"
        >
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#C9963B]/55 bg-[#F9F1E9] text-[#9A702C]">
              <Cookie className="h-4 w-4" />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="font-serif text-base font-medium text-[#3E0711]">
                  Crafted for Your Visit
                </p>
                <ShieldCheck
                  aria-hidden="true"
                  className="h-3.5 w-3.5 text-[#C9963B]"
                />
              </div>

              <p className="mt-1 font-sans text-xs leading-relaxed text-[#5C4D46]">
                We use gentle analytics cookies only with your permission to understand which weaves you love and improve your Anusaya Textile boutique experience.
              </p>

              <div className="mt-3 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => handleChoice('declined')}
                  className="inline-flex min-h-[38px] items-center justify-center rounded-full border border-[#C9963B]/70 bg-[#F9F1E9] px-4 font-sans text-xs font-semibold text-[#3E0711] transition-colors hover:bg-[#EFE4DA] cursor-pointer"
                >
                  Decline
                </button>
                <button
                  type="button"
                  onClick={() => handleChoice('accepted')}
                  className="inline-flex min-h-[38px] items-center justify-center rounded-full bg-[#3E0711] px-5 font-sans text-xs font-semibold text-[#F9F1E9] transition-colors hover:bg-[#530C19] cursor-pointer"
                >
                  Accept
                </button>
              </div>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};
