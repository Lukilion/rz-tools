'use client';

import React, { useEffect, useState } from 'react';
import { Check, Crown, ShieldCheck, X } from 'lucide-react';
import { useQuota } from '@/context/QuotaContext';

export function QuotaModal() {
  const {
    upgradeModalOpen,
    upgradeReason,
    closeUpgradeModal,
    startCheckout,
    isPro,
  } = useQuota();
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleClose = () => {
    setFeedback(null);
    setLoading(false);
    closeUpgradeModal();
  };

  useEffect(() => {
    if (!upgradeModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setFeedback(null);
        setLoading(false);
        closeUpgradeModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [upgradeModalOpen, closeUpgradeModal]);

  if (!upgradeModalOpen || isPro) return null;

  const handleUpgrade = async () => {
    setLoading(true);
    setFeedback(null);
    const result = await startCheckout(window.location.pathname || '/');
    if (result.mode === 'error') {
      setFeedback(result.message || 'Unable to start checkout.');
      setLoading(false);
    } else {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upgrade-modal-title"
      onClick={handleClose}
    >
      <div
        className="glass-card relative w-full max-w-lg bg-white dark:bg-[#1A1B1E] p-6 sm:p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close upgrade dialog"
          className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full text-[#5F6268] dark:text-[#9da7b3] transition-colors hover:bg-black/5 dark:hover:bg-white/10 hover:text-[#18191B] dark:hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-5">
          <p className="font-editorial text-lg italic text-[#2E3035] dark:text-[#e1e4e6]">
            Reliablzz Tools Pro
          </p>
          <h2
            id="upgrade-modal-title"
            className="mt-1 text-2xl font-semibold tracking-tight text-[#18191B] dark:text-white"
          >
            Unlock Unlimited Batch Conversions
          </h2>
          {upgradeReason && (
            <p className="mt-2.5 text-sm leading-relaxed text-[#2E3035] dark:text-[#e1e4e6]">
              {upgradeReason}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 border-y border-[#E4E5E7] dark:border-white/12 py-4 text-sm">
          <div>
            <p className="text-xs font-medium text-[#5F6268] dark:text-[#9da7b3]">Free Plan</p>
            <ul className="mt-2 space-y-1.5 text-[#2E3035] dark:text-[#e1e4e6]">
              <li className="tabular-nums">3 sessions / day</li>
              <li>1 file per session</li>
              <li className="tabular-nums">Up to 5 MB / file</li>
              <li>All 8 utilities free</li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-medium text-[#18191B] dark:text-white flex items-center gap-1.5">
              <Crown className="h-3.5 w-3.5" aria-hidden="true" />
              Pro Plan · $9/mo
            </p>
            <ul className="mt-2 space-y-1.5 text-[#18191B] dark:text-white">
              <li className="flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 shrink-0 text-[#2E3035] dark:text-white/80" />
                Unlimited sessions
              </li>
              <li className="flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 shrink-0 text-[#2E3035] dark:text-white/80" />
                20 files / batch (ZIP)
              </li>
              <li className="flex items-center gap-1.5 tabular-nums">
                <Check className="h-3.5 w-3.5 shrink-0 text-[#2E3035] dark:text-white/80" />
                Up to 100 MB / file
              </li>
              <li className="flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 shrink-0 text-[#2E3035] dark:text-white/80" />
                100% private in-browser
              </li>
            </ul>
          </div>
        </div>

        {feedback && (
          <p className="mt-3 text-sm text-amber-900 dark:text-amber-200" role="alert">
            {feedback}
          </p>
        )}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={handleUpgrade}
            disabled={loading}
            className="btn-primary w-full sm:flex-1"
          >
            {loading ? 'Preparing Checkout…' : 'Upgrade to Pro'}
          </button>
          <button
            type="button"
            onClick={handleClose}
            className="btn-secondary w-full sm:w-auto"
          >
            Maybe Later
          </button>
        </div>

        <p className="mt-4 flex items-center gap-1.5 text-xs text-[#5F6268] dark:text-[#9da7b3]">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Stripe Checkout launches when configured; otherwise activates Pro demo mode instantly.
        </p>
      </div>
    </div>
  );
}
