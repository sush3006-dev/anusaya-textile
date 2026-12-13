import React, { useState } from 'react';
import { ArrowLeft, Lock } from 'lucide-react';

interface CheckoutLayoutProps {
  onBackHome: () => void;
  children: React.ReactNode;
}

export const CheckoutLayout: React.FC<CheckoutLayoutProps> = ({
  onBackHome,
  children,
}) => {
  const [logoFailed, setLogoFailed] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F3EE] text-[#2B080E]">
      {/* Minimal Distraction-Free Checkout Header */}
      <header className="sticky top-0 z-40 border-b border-[#E4B765]/30 bg-[#3E0711] text-[#F9F1E9] shadow-[0_6px_22px_rgba(43,8,14,0.18)]">
        <div className="mx-auto flex h-16 sm:h-[72px] max-w-[1320px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-12">
          <button
            type="button"
            onClick={onBackHome}
            className="flex items-center gap-2.5 sm:gap-3 text-left group cursor-pointer"
          >
            <div className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-full border border-[#E4B765]/80 bg-[#2B080E] p-1">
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
                  className="text-lg font-bold text-[#E4B765]"
                >
                  अ
                </span>
              )}
            </div>
            <div className="min-w-0">
              <span
                style={{ fontFamily: "'Amita', serif" }}
                className="block truncate text-lg sm:text-2xl font-bold leading-none text-[#E4B765] transition-opacity group-hover:opacity-90"
              >
                अनुसया टेक्सटाईल
              </span>
              <span className="hidden sm:block mt-0.5 font-sans text-[10px] uppercase tracking-[0.2em] text-[#F9F1E9]/75">
                Royal Silk Atelier Checkout
              </span>
            </div>
          </button>

          <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#E4B765]/40 bg-[#2B080E]/45 px-3 sm:px-4 font-sans text-[11px] sm:text-xs font-medium text-[#F9F1E9] transition-colors hover:border-[#E4B765] hover:bg-[#2B080E] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#E4B765]" />
              <span className="hidden xs:inline sm:inline">Back to Storefront</span>
              <span className="sm:hidden">Store</span>
            </button>

            <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-[#E4B765]/35 bg-[#2B080E]/55 px-3.5 py-1.5 font-sans text-[11px] font-medium text-[#F9F1E9]/90">
              <Lock className="h-3.5 w-3.5 text-[#E4B765]" />
              <span>100% Encrypted Checkout</span>
            </span>
          </div>
        </div>
      </header>

      {/* Main Checkout Workspace */}
      <main className="flex-1">{children}</main>

      {/* Single-Line Minimal Copyright Footer */}
      <footer className="border-t border-[#E4B765]/25 bg-[#F9F1E9] py-4 px-4 text-center">
        <p className="font-sans text-xs text-[#6E5A5D]">
          © {new Date().getFullYear()} Anusaya Textile ·{' '}
          <span className="text-[#3E0711]/80">All rights reserved</span>
        </p>
      </footer>
    </div>
  );
};
