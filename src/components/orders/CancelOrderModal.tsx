import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, AlertTriangle, Loader2, X } from 'lucide-react';
import { formatINR } from '../../data/mockData';
import {
  CANCELLATION_REASON_PRESETS,
  type CustomerOrderRecord,
} from '../../lib/orders/ordersService';

interface CancelOrderModalProps {
  order: CustomerOrderRecord | null;
  onClose: () => void;
  onConfirmCancel: (
    order: CustomerOrderRecord,
    reason: string
  ) => Promise<{ ok: boolean; error?: string }>;
}

export const CancelOrderModal: React.FC<CancelOrderModalProps> = ({
  order,
  onClose,
  onConfirmCancel,
}) => {
  const [selectedPreset, setSelectedPreset] = useState<string>(
    CANCELLATION_REASON_PRESETS[0]
  );
  const [customReason, setCustomReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!order) return;
    setSelectedPreset(CANCELLATION_REASON_PRESETS[0]);
    setCustomReason('');
    setSubmitting(false);
    setErrorMsg(null);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !submitting) {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [order, onClose, submitting]);

  const resolvedReason =
    selectedPreset === 'Other'
      ? customReason.trim()
      : customReason.trim()
        ? `${selectedPreset} — ${customReason.trim()}`
        : selectedPreset;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order || submitting) return;

    if (!resolvedReason) {
      setErrorMsg('Please enter a brief cancellation reason.');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    const result = await onConfirmCancel(order, resolvedReason);
    if (!result.ok) {
      setErrorMsg(result.error || 'Unable to cancel this order. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {order && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => {
            if (!submitting) onClose();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B080E]/70 p-3 sm:p-4 backdrop-blur-[3px]"
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={`Cancel order ${order.order_number}`}
            className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border-2 border-[#C9963B] bg-[#F9F1E9] p-5 sm:p-6 text-[#2B080E] shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#9A702C]">
                  CANCEL ORDER · {order.order_number}
                </p>
                <h2 className="mt-1 font-serif text-2xl font-medium text-[#3E0711]">
                  Confirm Cancellation
                </h2>
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={onClose}
                aria-label="Close cancellation dialog"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#3E0711] hover:bg-[#EFE4DA] disabled:opacity-40 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#8F1922]/30 bg-[#FEF2F2] p-3.5 text-xs leading-relaxed text-[#8F1922]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-semibold">Immediate &amp; irreversible action</p>
                <p className="mt-0.5 text-[#6B1222]">
                  Cancelling immediately releases your reserved silk saree ({formatINR(order.total_amount)}).
                  {order.payment_method === 'online'
                    ? ' Online demo payments will be noted for refund.'
                    : ''}
                </p>
              </div>
            </div>

            <form onSubmit={(e) => void handleSubmit(e)} className="mt-4 space-y-4">
              <div>
                <p className="font-sans text-xs font-semibold text-[#3E0711]">
                  Reason for Cancellation *
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {CANCELLATION_REASON_PRESETS.map((preset) => {
                    const active = selectedPreset === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        disabled={submitting}
                        onClick={() => {
                          setSelectedPreset(preset);
                          setErrorMsg(null);
                        }}
                        className={`min-h-[36px] rounded-full border px-3.5 py-1.5 font-sans text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border-[#3E0711] bg-[#3E0711] text-[#F9F1E9]'
                            : 'border-[#C9963B]/55 bg-[#FFFDF9] text-[#3E0711] hover:bg-[#F5E9DC]'
                        }`}
                      >
                        {preset}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="cancel-order-notes"
                  className="block font-sans text-xs font-semibold text-[#3E0711]"
                >
                  {selectedPreset === 'Other'
                    ? 'Please share your reason *'
                    : 'Additional note (optional)'}
                </label>
                <textarea
                  id="cancel-order-notes"
                  rows={2}
                  disabled={submitting}
                  value={customReason}
                  onChange={(e) => {
                    setCustomReason(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder={
                    selectedPreset === 'Other'
                      ? 'Tell us why you need to cancel...'
                      : 'Any note for our atelier concierge...'
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#DFC498] bg-[#FFFDF9] px-3.5 py-2.5 font-sans text-sm text-[#2B080E] focus:border-[#3E0711] focus:outline-none"
                />
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-[#8F1922]/30 bg-[#FEF2F2] px-3 py-2 text-xs text-[#8F1922]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={onClose}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#3E0711]/35 px-5 font-sans text-xs font-semibold uppercase tracking-[0.12em] text-[#3E0711] hover:bg-[#EFE4DA] disabled:opacity-40 cursor-pointer"
                >
                  Keep Order
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#8F1922] px-6 font-sans text-xs font-semibold uppercase tracking-[0.12em] text-[#F9F1E9] shadow-sm transition-colors hover:bg-[#6E1219] disabled:opacity-70 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Cancelling...</span>
                    </>
                  ) : (
                    <span>Confirm Cancellation</span>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
