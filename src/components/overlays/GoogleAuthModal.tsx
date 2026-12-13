import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, Loader2, ShieldCheck, X } from 'lucide-react';
import { useCart } from '../../context/CartContext';

interface GoogleAuthModalProps {
  isOpen: boolean;
  pendingCheckout?: boolean;
  onClose: () => void;
}

export const GoogleMarkIcon: React.FC<{ className?: string }> = ({
  className = 'h-5 w-5 shrink-0',
}) => (
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    className={className}
  >
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
    />
  </svg>
);

export const GoogleAuthModal: React.FC<GoogleAuthModalProps> = ({
  isOpen,
  pendingCheckout = false,
  onClose,
}) => {
  const { signInWithGoogle } = useCart();
  const [connecting, setConnecting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [logoFailed, setLogoFailed] = useState(false);

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;

    setConnecting(false);
    setErrorMsg(null);

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [isOpen]);

  const handleGoogleContinue = async () => {
    if (connecting) return;
    setConnecting(true);
    setErrorMsg(null);

    try {
      const { error } = await signInWithGoogle(pendingCheckout);
      if (error) {
        setErrorMsg(error);
        setConnecting(false);
      }
    } catch {
      setErrorMsg('Unable to start Google sign-in right now. Please try again.');
      setConnecting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B080E]/68 p-3 sm:p-4 backdrop-blur-[3px]"
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Sign In or Register with Anusaya Textile"
            className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border-2 border-[#C9963B] bg-[#F9F1E9] p-5 sm:p-7 text-[#2B080E] shadow-2xl"
          >
            {/* Close Button (44px+ Touch Target) */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close sign in window"
              className="absolute top-3.5 right-3.5 inline-flex h-11 w-11 items-center justify-center rounded-full text-[#3E0711] transition-colors hover:bg-[#EFE4DA] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Brand Crest Emblem & Lockup */}
            <div className="flex flex-col items-center pt-1 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#E4B765]/80 bg-[#2B080E] p-1 shadow-[0_6px_18px_rgba(43,8,14,0.28)]">
                {!logoFailed ? (
                  <img
                    src="/images/anusaya-logo.png"
                    alt="अनुसया टेक्सटाईल Emblem"
                    onError={() => setLogoFailed(true)}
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

              <p
                style={{ fontFamily: "'Amita', serif" }}
                className="mt-2.5 text-[22px] font-bold leading-tight text-[#3E0711]"
              >
                अनुसया टेक्सटाईल
              </p>
              <p
                style={{ fontFamily: "'Tiro Devanagari Marathi', serif" }}
                className="text-[11px] tracking-[0.14em] text-[#9A702C]"
              >
                सौंदर्याचा पारंपरिक साज
              </p>
            </div>

            <div className="mt-6 border-t border-[#C9963B]/30 pt-5 text-center">
              <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A702C]">
                SIGN IN / REGISTER
              </p>
              <h2 className="mt-1.5 font-serif text-2xl font-medium text-[#3E0711]">
                Sign in to your account
              </h2>
              <p className="mt-1.5 font-sans text-xs leading-relaxed text-[#5C4D46]">
                {pendingCheckout
                  ? 'Sign in with Google to save your curated bag and proceed seamlessly to delivery.'
                  : 'Access your Anusaya Textile bag, saved looks, and Silk Mark order updates.'}
              </p>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#8F1922]/30 bg-[#FEF2F2] px-3.5 py-2.5 text-left text-xs text-[#8F1922]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="mt-5 space-y-4">
              <button
                type="button"
                onClick={() => void handleGoogleContinue()}
                disabled={connecting}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-3 rounded-full border border-[#C9963B] bg-[#3E0711] px-6 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#F9F1E9] shadow-md transition-colors hover:bg-[#520a18] disabled:cursor-wait disabled:opacity-75 cursor-pointer"
              >
                {connecting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-[#E4B765]" />
                    <span>Connecting to Google...</span>
                  </>
                ) : (
                  <>
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white shadow-xs">
                      <GoogleMarkIcon className="h-4 w-4" />
                    </span>
                    <span>Continue with Google</span>
                  </>
                )}
              </button>

              <p className="text-center font-sans text-[11px] leading-relaxed text-[#6E5A5D]">
                By continuing, you agree to Anusaya Textile&apos;s Terms of Service and Privacy Policy.
              </p>

              <div className="flex items-center justify-center gap-1.5 pt-1 text-[11px] text-[#6E5A5D]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#C9963B]" />
                <span>Encrypted Google Sign-In · Your Bag Is Preserved</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
