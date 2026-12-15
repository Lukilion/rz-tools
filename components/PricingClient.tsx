'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check, Crown, RotateCcw, ShieldCheck } from 'lucide-react';
import { useQuota } from '@/context/QuotaContext';

const MATRIX_ROWS = [
  { feature: 'Daily File-Tool Sessions', free: '3 / day', pro: 'Unlimited' },
  { feature: 'Files per Batch', free: '1 file (2 for Merge PDF)', pro: 'Up to 20 files + ZIP' },
  { feature: 'Max File Size', free: '5 MB / file', pro: '100 MB / file' },
  { feature: 'Always-Free Utilities (8 tools)', free: 'Unlimited', pro: 'Unlimited' },
  { feature: 'Client-Side Privacy (Zero Uploads)', free: 'Included', pro: 'Included' },
  { feature: 'Watermark-Free Output', free: 'Included', pro: 'Included' },
];

export function PricingClient() {
  const {
    hydrated,
    isPro,
    sessionsRemaining,
    dailyLimit,
    startCheckout,
    resetToFreeDemo,
  } = useQuota();
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleUpgrade = async () => {
    setLoading(true);
    setStatusMessage(null);
    const res = await startCheckout('/pricing');
    if (res.mode === 'demo') {
      setStatusMessage(res.message || 'Pro demo mode is now active.');
    } else if (res.mode === 'error') {
      setStatusMessage(res.message || 'Unable to start checkout.');
    }
    setLoading(false);
  };

  return (
    <div className="space-y-12">
      {/* Status Banner */}
      {hydrated && (
        <div className="glass-card flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-[#18191B] dark:text-white">
              Current Plan: {isPro ? 'Reliablzz Tools Pro' : 'Free Plan'}
            </p>
            <p className="mt-1 text-xs text-[#5F6268] dark:text-[#9da7b3] tabular-nums">
              {isPro
                ? 'Unlimited daily sessions, up to 20 files per batch (ZIP), and 100 MB per file.'
                : `${sessionsRemaining} of ${dailyLimit} free file-tool sessions remaining today.`}
            </p>
          </div>
          {isPro && (
            <button
              type="button"
              onClick={() => {
                resetToFreeDemo();
                setStatusMessage('Switched back to Free plan for testing.');
              }}
              className="btn-secondary !px-4 !py-2 !text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Switch Back to Free (Demo)
            </button>
          )}
        </div>
      )}

      {statusMessage && (
        <p
          role="status"
          className="rounded-xl border border-[#D0D2D6] dark:border-white/20 bg-[#EFEFF2] dark:bg-white/[0.08] px-4 py-3 text-sm text-[#18191B] dark:text-white"
        >
          {statusMessage}
        </p>
      )}

      {/* Plan Cards */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="glass-card flex flex-col justify-between p-7">
          <div>
            <p className="text-xs font-medium text-[#5F6268] dark:text-[#9da7b3]">For everyday quick conversions</p>
            <h2 className="mt-1 text-2xl font-semibold text-[#18191B] dark:text-white">Free</h2>
            <p className="mt-4 text-4xl font-bold text-[#18191B] dark:text-white tabular-nums">
              $0 <span className="text-sm font-normal text-[#5F6268] dark:text-[#9da7b3]">/ forever</span>
            </p>
            <ul className="mt-6 space-y-3 text-sm text-[#2E3035] dark:text-[#e1e4e6]">
              <li className="flex items-center gap-2.5 tabular-nums">
                <Check className="h-4 w-4 shrink-0 text-[#5F6268] dark:text-[#9da7b3]" />
                3 sessions per day on Image &amp; PDF tools
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-[#5F6268] dark:text-[#9da7b3]" />
                1 file per session (2 PDFs on Merge PDF)
              </li>
              <li className="flex items-center gap-2.5 tabular-nums">
                <Check className="h-4 w-4 shrink-0 text-[#5F6268] dark:text-[#9da7b3]" />
                Max 5 MB per file
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-[#5F6268] dark:text-[#9da7b3]" />
                Unlimited access to all 8 Free Utilities
              </li>
            </ul>
          </div>
          <Link href="/" className="btn-secondary mt-8 w-full">
            Continue Using Free
          </Link>
        </div>

        <div className="glass-card flex flex-col justify-between border-[#C4C7CE] dark:border-white/30 bg-[#EFEFF2] dark:bg-white/[0.09] p-7">
          <div>
            <p className="text-xs font-medium text-[#2E3035] dark:text-[#e1e4e6]">
              For freelance studios, agencies &amp; batch workflows
            </p>
            <h2 className="mt-1 flex items-center gap-2 text-2xl font-semibold text-[#18191B] dark:text-white">
              <Crown className="h-5 w-5" aria-hidden="true" />
              Pro
            </h2>
            <p className="mt-4 text-4xl font-bold text-[#18191B] dark:text-white tabular-nums">
              $9 <span className="text-sm font-normal text-[#2E3035] dark:text-[#e1e4e6]">/ month</span>
            </p>
            <ul className="mt-6 space-y-3 text-sm text-[#18191B] dark:text-white">
              <li className="flex items-center gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-[#18191B] dark:text-white" />
                Unlimited daily sessions across all 21 tools
              </li>
              <li className="flex items-center gap-2.5 tabular-nums">
                <Check className="h-4 w-4 shrink-0 text-[#18191B] dark:text-white" />
                Batch process up to 20 files at once + ZIP export
              </li>
              <li className="flex items-center gap-2.5 tabular-nums">
                <Check className="h-4 w-4 shrink-0 text-[#18191B] dark:text-white" />
                Up to 100 MB per file directly in browser
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-[#18191B] dark:text-white" />
                Zero server uploads · Cancel anytime
              </li>
            </ul>
          </div>

          <button
            type="button"
            disabled={loading || isPro}
            onClick={handleUpgrade}
            className="btn-primary mt-8 w-full"
          >
            {isPro
              ? 'Pro Plan Active'
              : loading
                ? 'Starting Checkout…'
                : 'Upgrade to Pro'}
          </button>
        </div>
      </div>

      {/* Comparison Matrix */}
      <div className="glass-card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#E4E5E7] dark:border-white/12 text-xs text-[#5F6268] dark:text-[#9da7b3]">
              <th className="px-6 py-4 font-medium">Capability</th>
              <th className="px-6 py-4 font-medium">Free</th>
              <th className="px-6 py-4 font-medium text-[#18191B] dark:text-white">Pro</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4E5E7] dark:divide-white/8">
            {MATRIX_ROWS.map((row) => (
              <tr key={row.feature} className="hover:bg-black/[0.03] dark:hover:bg-white/[0.03]">
                <td className="px-6 py-3.5 font-medium text-[#18191B] dark:text-white">
                  {row.feature}
                </td>
                <td className="px-6 py-3.5 text-[#5F6268] dark:text-[#9da7b3] tabular-nums">
                  {row.free}
                </td>
                <td className="px-6 py-3.5 font-medium text-[#18191B] dark:text-white tabular-nums">
                  {row.pro}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="flex items-center gap-2 text-xs text-[#5F6268] dark:text-[#9da7b3]">
        <ShieldCheck className="h-4 w-4 shrink-0 text-[#2E3035] dark:text-[#e1e4e6]" aria-hidden="true" />
        Stripe Checkout runs automatically when STRIPE_SECRET_KEY is configured; otherwise clicking Upgrade activates Pro demo mode locally.
      </p>
    </div>
  );
}
