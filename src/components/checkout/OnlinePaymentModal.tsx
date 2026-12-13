import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Building2,
  CreditCard,
  Loader2,
  Lock,
  QrCode,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import { formatINR } from '../../data/mockData';
import type { OnlineChannel } from '../../lib/payments/checkout';

interface OnlinePaymentModalProps {
  isOpen: boolean;
  totalAmountINR: number;
  customerEmail?: string;
  customerPhone: string;
  onCancel: () => void;
  onConfirmDemoPay: (
    channel: OnlineChannel,
    detail: string
  ) => Promise<{ ok: boolean; error?: string }>;
}

const PROTOTYPE_BANKS = [
  'HDFC Bank',
  'ICICI Bank',
  'State Bank of India',
  'Axis Bank',
  'Kotak Mahindra Bank',
] as const;

export const OnlinePaymentModal: React.FC<OnlinePaymentModalProps> = ({
  isOpen,
  totalAmountINR,
  customerEmail,
  customerPhone,
  onCancel,
  onConfirmDemoPay,
}) => {
  const [channel, setChannel] = useState<OnlineChannel>('upi');
  const [upiId, setUpiId] = useState('patron@okicici');
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [cardExpiry, setCardExpiry] = useState('12/29');
  const [cardCvv, setCardCvv] = useState('424');
  const [selectedBank, setSelectedBank] = useState<string>(PROTOTYPE_BANKS[0]);
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [logoFailed, setLogoFailed] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setProcessing(false);
    setErrorMsg(null);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !processing) {
        event.preventDefault();
        onCancel();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, processing, onCancel]);

  const handlePayNow = async () => {
    if (processing) return;
    setErrorMsg(null);

    let detail = '';
    if (channel === 'upi') {
      detail = upiId.trim() || 'Instant UPI QR';
    } else if (channel === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      detail = `Card •••• ${digits.slice(-4) || '4242'}`;
    } else {
      detail = selectedBank;
    }

    setProcessing(true);
    try {
      const result = await onConfirmDemoPay(channel, detail);
      if (!result.ok) {
        setErrorMsg(result.error || 'Could not complete checkout. Please try again.');
        setProcessing(false);
      }
    } catch {
      setErrorMsg('Payment authorization failed. Please try again.');
      setProcessing(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => {
            if (!processing) onCancel();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B080E]/72 p-3 sm:p-4 backdrop-blur-[3px]"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Anusaya Secure Checkout"
            className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border-2 border-[#C9963B] bg-[#F9F1E9] text-[#2B080E] shadow-2xl"
          >
            {/* Razorpay-Inspired Deep Maroon Atelier Header */}
            <div className="bg-[#3E0711] px-5 py-4 text-[#F9F1E9]">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#E4B765]/80 bg-[#2B080E] p-1">
                    {!logoFailed ? (
                      <img
                        src="/images/anusaya-logo.png"
                        alt="अनुसया टेक्सटाईल"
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
                  <div>
                    <p
                      style={{ fontFamily: "'Amita', serif" }}
                      className="text-lg font-bold leading-tight text-[#E4B765]"
                    >
                      अनुसया टेक्सटाईल
                    </p>
                    <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.16em] text-[#F9F1E9]/80">
                      Anusaya Secure Checkout
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={processing}
                  onClick={onCancel}
                  aria-label="Cancel payment"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#F9F1E9]/85 hover:bg-white/10 disabled:opacity-40 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 flex flex-wrap items-end justify-between gap-2 border-t border-[#E4B765]/25 pt-3">
                <div className="min-w-0 text-[11px] text-[#F9F1E9]/80">
                  {customerEmail && <p className="truncate">{customerEmail}</p>}
                  <p className="tabular-price">+91 {customerPhone}</p>
                </div>
                <div className="text-right">
                  <span className="block font-sans text-[10px] uppercase tracking-[0.14em] text-[#E4B765]">
                    Order Total
                  </span>
                  <span className="tabular-price font-serif text-2xl font-semibold text-[#F9F1E9]">
                    {formatINR(totalAmountINR)}
                  </span>
                </div>
              </div>
            </div>

            {/* Payment Method Tabs */}
            <div className="p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#7A6356]">
                  Choose Prototype Method
                </span>
                <span className="rounded-full border border-[#C9963B]/50 bg-[#E4B765]/20 px-2.5 py-0.5 font-sans text-[10px] font-semibold text-[#3E0711]">
                  Prototype Gateway
                </span>
              </div>

              <div
                role="tablist"
                aria-label="Online Payment Channels"
                className="grid grid-cols-3 gap-1.5 rounded-xl border border-[#C9963B]/45 bg-[#EFE4DA] p-1"
              >
                {(
                  [
                    { id: 'upi', label: 'UPI / QR', Icon: Smartphone },
                    { id: 'card', label: 'Card', Icon: CreditCard },
                    { id: 'netbanking', label: 'NetBanking', Icon: Building2 },
                  ] as const
                ).map(({ id, label, Icon }) => {
                  const active = channel === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      disabled={processing}
                      onClick={() => {
                        setChannel(id);
                        setErrorMsg(null);
                      }}
                      className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-2 font-sans text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#3E0711] text-[#F9F1E9] shadow-xs'
                          : 'text-[#3E0711] hover:bg-[#FFFDF9]/70'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Channel Body (Pre-filled Demo Placeholders for Instant 1-Click Testing) */}
              {channel === 'upi' && (
                <div className="space-y-3 rounded-xl border border-[#DFC498] bg-[#FFFDF9] p-4">
                  <div>
                    <label
                      htmlFor="demo-upi-input"
                      className="block font-sans text-xs font-semibold text-[#3E0711]"
                    >
                      UPI ID (Pre-filled Demo)
                    </label>
                    <input
                      id="demo-upi-input"
                      type="text"
                      value={upiId}
                      disabled={processing}
                      onChange={(e) => setUpiId(e.target.value)}
                      className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[#DFC498] bg-[#F9F1E9]/50 px-3 text-sm text-[#2B080E] focus:border-[#3E0711] focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-3 rounded-lg border border-[#E4B765]/45 bg-[#F9F1E9]/70 p-2.5 text-xs text-[#5C4D46]">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md border border-[#3E0711]/20 bg-white">
                      <QrCode className="h-8 w-8 text-[#3E0711]" />
                    </div>
                    <div>
                      <p className="font-semibold text-[#3E0711]">Instant UPI QR Ready</p>
                      <p className="text-[11px]">Supports GPay, PhonePe, Paytm &amp; BHIM</p>
                    </div>
                  </div>
                </div>
              )}

              {channel === 'card' && (
                <div className="space-y-3 rounded-xl border border-[#DFC498] bg-[#FFFDF9] p-4">
                  <div>
                    <label
                      htmlFor="demo-card-num"
                      className="block font-sans text-xs font-semibold text-[#3E0711]"
                    >
                      Card Number (Test Visa)
                    </label>
                    <input
                      id="demo-card-num"
                      type="text"
                      inputMode="numeric"
                      value={cardNumber}
                      disabled={processing}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="tabular-price mt-1.5 min-h-[42px] w-full rounded-lg border border-[#DFC498] bg-[#F9F1E9]/50 px-3 text-sm text-[#2B080E] focus:border-[#3E0711] focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label
                        htmlFor="demo-card-exp"
                        className="block font-sans text-xs font-semibold text-[#3E0711]"
                      >
                        Expiry
                      </label>
                      <input
                        id="demo-card-exp"
                        type="text"
                        value={cardExpiry}
                        disabled={processing}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="tabular-price mt-1 min-h-[42px] w-full rounded-lg border border-[#DFC498] bg-[#F9F1E9]/50 px-3 text-sm text-[#2B080E] focus:border-[#3E0711] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="demo-card-cvv"
                        className="block font-sans text-xs font-semibold text-[#3E0711]"
                      >
                        CVV
                      </label>
                      <input
                        id="demo-card-cvv"
                        type="password"
                        maxLength={4}
                        value={cardCvv}
                        disabled={processing}
                        onChange={(e) => setCardCvv(e.target.value)}
                        className="tabular-price mt-1 min-h-[42px] w-full rounded-lg border border-[#DFC498] bg-[#F9F1E9]/50 px-3 text-sm text-[#2B080E] focus:border-[#3E0711] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {channel === 'netbanking' && (
                <div className="space-y-2 rounded-xl border border-[#DFC498] bg-[#FFFDF9] p-4">
                  <label
                    htmlFor="demo-bank-select"
                    className="block font-sans text-xs font-semibold text-[#3E0711]"
                  >
                    Select Bank (Prototype)
                  </label>
                  <select
                    id="demo-bank-select"
                    value={selectedBank}
                    disabled={processing}
                    onChange={(e) => setSelectedBank(e.target.value)}
                    className="min-h-[44px] w-full rounded-lg border border-[#DFC498] bg-[#F9F1E9]/50 px-3 text-sm text-[#2B080E] focus:border-[#3E0711] focus:outline-none"
                  >
                    {PROTOTYPE_BANKS.map((bank) => (
                      <option key={bank} value={bank}>
                        {bank}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {errorMsg && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-[#8F1922]/30 bg-[#FEF2F2] px-3 py-2.5 text-xs text-[#8F1922]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  disabled={processing}
                  onClick={() => void handlePayNow()}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#3E0711] px-6 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#F9F1E9] shadow-md transition-colors hover:bg-[#520a18] disabled:cursor-wait disabled:opacity-80 cursor-pointer"
                >
                  {processing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-[#E4B765]" />
                      <span>Processing Payment...</span>
                    </>
                  ) : (
                    <span>Pay {formatINR(totalAmountINR)} Now (Demo)</span>
                  )}
                </button>

                <button
                  type="button"
                  disabled={processing}
                  onClick={onCancel}
                  className="inline-flex min-h-[42px] w-full items-center justify-center rounded-full border border-[#3E0711]/30 bg-transparent px-6 font-sans text-xs font-semibold uppercase tracking-[0.12em] text-[#3E0711] transition-colors hover:bg-[#EFE4DA] disabled:opacity-40 cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <div className="flex items-center justify-center gap-2 text-[11px] text-[#6E5A5D]">
                <Lock className="h-3.5 w-3.5 text-[#C9963B]" />
                <span>256-Bit Encrypted · Razorpay-Ready Adapter</span>
                <ShieldCheck className="h-3.5 w-3.5 text-[#C9963B]" />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
