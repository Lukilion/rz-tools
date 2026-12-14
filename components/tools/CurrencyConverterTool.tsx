'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, Lock, RefreshCw } from 'lucide-react';

// Curated baseline rates relative to 1 USD for resilient offline fallback
const FALLBACK_RATES: Record<string, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  CAD: 1.36,
  AUD: 1.52,
  JPY: 152.4,
  CHF: 0.88,
  AED: 3.6725,
  SAR: 3.75,
  PKR: 278.5,
  INR: 83.8,
  SGD: 1.34,
  NZD: 1.66,
  CNY: 7.22,
  MXN: 17.8,
  BRL: 5.45,
  ZAR: 18.2,
  TRY: 33.4,
  SEK: 10.6,
  NOK: 10.8,
};

const CURRENCY_LABELS: Record<string, string> = {
  USD: 'US Dollar',
  EUR: 'Euro',
  GBP: 'British Pound',
  CAD: 'Canadian Dollar',
  AUD: 'Australian Dollar',
  JPY: 'Japanese Yen',
  CHF: 'Swiss Franc',
  AED: 'UAE Dirham',
  SAR: 'Saudi Riyal',
  PKR: 'Pakistani Rupee',
  INR: 'Indian Rupee',
  SGD: 'Singapore Dollar',
  NZD: 'New Zealand Dollar',
  CNY: 'Chinese Yuan',
  MXN: 'Mexican Peso',
  BRL: 'Brazilian Real',
  ZAR: 'South African Rand',
  TRY: 'Turkish Lira',
  SEK: 'Swedish Krona',
  NOK: 'Norwegian Krone',
};

const POPULAR_CODES = ['USD', 'EUR', 'GBP', 'AED', 'CAD', 'AUD', 'PKR', 'INR'];

async function fetchUsdRates(
  signal?: AbortSignal
): Promise<{ rates: Record<string, number>; updatedAt: string }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch('https://open.er-api.com/v6/latest/USD', {
      signal: signal ?? controller.signal,
    });
    if (!res.ok) throw new Error('Rate fetch error');
    const data = (await res.json()) as {
      rates?: Record<string, number>;
      time_last_update_utc?: string;
    };
    if (data.rates && typeof data.rates.EUR === 'number') {
      const filtered: Record<string, number> = { ...FALLBACK_RATES };
      Object.keys(CURRENCY_LABELS).forEach((code) => {
        if (typeof data.rates?.[code] === 'number') {
          filtered[code] = data.rates[code];
        }
      });
      return {
        rates: filtered,
        updatedAt: data.time_last_update_utc?.slice(0, 16) ?? 'Live',
      };
    }
    throw new Error('Unexpected payload');
  } finally {
    clearTimeout(timeout);
  }
}

export function CurrencyConverterTool() {
  const [amount, setAmount] = useState<string>('100');
  const [from, setFrom] = useState<string>('USD');
  const [to, setTo] = useState<string>('EUR');
  const [rates, setRates] = useState<Record<string, number>>(FALLBACK_RATES);
  const [sourceMode, setSourceMode] = useState<'loading' | 'live' | 'offline'>('loading');
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);

  const fetchRates = async () => {
    setSourceMode('loading');
    try {
      const result = await fetchUsdRates();
      setRates(result.rates);
      setUpdatedAt(result.updatedAt);
      setSourceMode('live');
    } catch {
      setRates(FALLBACK_RATES);
      setSourceMode('offline');
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchUsdRates(controller.signal)
      .then((result) => {
        setRates(result.rates);
        setUpdatedAt(result.updatedAt);
        setSourceMode('live');
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setRates(FALLBACK_RATES);
        setSourceMode('offline');
      });
    return () => controller.abort();
  }, []);

  const numericAmount = Number(amount);
  const safeAmount = Number.isFinite(numericAmount) ? numericAmount : 0;

  const convertedValue = useMemo(() => {
    const fromRate = rates[from] || 1;
    const toRate = rates[to] || 1;
    return (safeAmount / fromRate) * toRate;
  }, [from, rates, safeAmount, to]);

  const unitRate = (rates[to] || 1) / (rates[from] || 1);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
        <div className="md:col-span-4">
          <label htmlFor="curr-amount" className="block text-xs font-medium text-[#e1e4e6]">
            Amount
          </label>
          <input
            id="curr-amount"
            type="number"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="rz-input mt-1.5 text-lg font-semibold tabular-nums"
          />
        </div>

        <div className="md:col-span-3">
          <label htmlFor="curr-from" className="block text-xs font-medium text-[#e1e4e6]">
            From
          </label>
          <select
            id="curr-from"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="rz-input mt-1.5"
          >
            {Object.entries(CURRENCY_LABELS).map(([code, label]) => (
              <option key={code} value={code} className="bg-[#2b313b]">
                {code} — {label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-center md:col-span-2">
          <button
            type="button"
            onClick={() => {
              setFrom(to);
              setTo(from);
            }}
            aria-label="Swap currencies"
            className="btn-secondary w-full md:w-auto !px-4"
          >
            <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
            Swap
          </button>
        </div>

        <div className="md:col-span-3">
          <label htmlFor="curr-to" className="block text-xs font-medium text-[#e1e4e6]">
            To
          </label>
          <select
            id="curr-to"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="rz-input mt-1.5"
          >
            {Object.entries(CURRENCY_LABELS).map(([code, label]) => (
              <option key={code} value={code} className="bg-[#2b313b]">
                {code} — {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Primary Result Display */}
      <div className="rounded-2xl border border-white/15 bg-black/25 p-6">
        <p className="text-xs text-[#9da7b3] tabular-nums">
          {safeAmount.toLocaleString()} {from} ({CURRENCY_LABELS[from]}) equals
        </p>
        <p className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl tabular-nums">
          {convertedValue.toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 4,
          })}{' '}
          <span className="text-xl font-medium text-[#e1e4e6]">{to}</span>
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3.5 text-xs text-[#9da7b3]">
          <span className="tabular-nums">
            1 {from} = {unitRate.toFixed(4)} {to} · 1 {to} = {(1 / unitRate).toFixed(4)} {from}
          </span>
          <button
            type="button"
            onClick={() => void fetchRates()}
            className="inline-flex items-center gap-1.5 text-[#e1e4e6] hover:text-white cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            {sourceMode === 'live'
              ? `Live rates (${updatedAt})`
              : sourceMode === 'loading'
                ? 'Refreshing rates…'
                : 'Offline fallback rates · Retry'}
          </button>
        </div>
      </div>

      {/* Quick Presets */}
      <div className="flex flex-wrap items-center gap-2">
        {[50, 100, 500, 1000, 5000].map((val) => (
          <button
            key={val}
            type="button"
            onClick={() => setAmount(String(val))}
            className="rounded-full border border-white/15 bg-black/20 px-3.5 py-1.5 text-xs text-[#e1e4e6] tabular-nums hover:bg-white/10 hover:text-white cursor-pointer"
          >
            {val.toLocaleString()} {from}
          </button>
        ))}
      </div>

      {/* Multi-Currency Table */}
      <div className="overflow-x-auto rounded-2xl border border-white/12 bg-black/20">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 text-xs text-[#9da7b3]">
              <th className="px-4 py-3 font-medium">Currency</th>
              <th className="px-4 py-3 text-right font-medium">
                Equivalent for {safeAmount.toLocaleString()} {from}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/8">
            {POPULAR_CODES.filter((c) => c !== from).map((code) => {
              const val = (safeAmount / (rates[from] || 1)) * (rates[code] || 1);
              return (
                <tr key={code} className="hover:bg-white/[0.04]">
                  <td className="px-4 py-2.5 text-[#e1e4e6]">
                    <span className="font-semibold text-white">{code}</span> ·{' '}
                    <span className="text-[#9da7b3]">{CURRENCY_LABELS[code]}</span>
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-white tabular-nums">
                    {val.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="flex items-center gap-1.5 text-xs text-[#9da7b3]">
        <Lock className="h-3.5 w-3.5 text-[#e1e4e6]" aria-hidden="true" />
        Always free utility · Calculations execute locally with live rate updates and offline fallback.
      </p>
    </div>
  );
}
