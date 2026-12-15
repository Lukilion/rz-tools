'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, Globe, Lock, RefreshCw, Search } from 'lucide-react';
import {
  FALLBACK_RATES_USD,
  POPULAR_CURRENCY_CODES,
  WORLD_CURRENCIES,
  WORLD_CURRENCY_MAP,
} from '@/lib/worldCurrencies';

interface CurrencyApiResponse {
  provider: string;
  googleSynced: boolean;
  live: boolean;
  from: string;
  to: string;
  pairRate: number;
  rates: Record<string, number>;
  currencyCount: number;
  updatedAtIso: string;
}

async function fetchCurrencyApi(
  fromCode: string,
  toCode: string,
  signal?: AbortSignal
): Promise<CurrencyApiResponse> {
  const res = await fetch(
    `/api/currency?from=${encodeURIComponent(fromCode)}&to=${encodeURIComponent(toCode)}`,
    { signal }
  );
  if (!res.ok) throw new Error('Rate endpoint error');
  return (await res.json()) as CurrencyApiResponse;
}

export function CurrencyConverterTool() {
  const [amount, setAmount] = useState<string>('100');
  const [from, setFrom] = useState<string>('USD');
  const [to, setTo] = useState<string>('PKR');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [rates, setRates] = useState<Record<string, number>>(FALLBACK_RATES_USD);
  const [pairRateOverride, setPairRateOverride] = useState<number | null>(null);
  const [providerLabel, setProviderLabel] = useState<string>('Loading Google Finance rates…');
  const [loading, setLoading] = useState<boolean>(true);
  const [updatedTime, setUpdatedTime] = useState<string>('');

  const applyCurrencyData = useCallback((data: CurrencyApiResponse) => {
    setRates({ ...FALLBACK_RATES_USD, ...data.rates });
    setPairRateOverride(
      typeof data.pairRate === 'number' && Number.isFinite(data.pairRate)
        ? data.pairRate
        : null
    );
    setProviderLabel(data.provider || 'Google Finance (Live)');
    setUpdatedTime(
      new Date(data.updatedAtIso).toLocaleTimeString(undefined, {
        hour: '2-digit',
        minute: '2-digit',
      })
    );
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchCurrencyApi(from, to, controller.signal)
      .then((data) => {
        applyCurrencyData(data);
        setLoading(false);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setProviderLabel('Offline fallback rates');
        setPairRateOverride(null);
        setLoading(false);
      });
    return () => controller.abort();
  }, [from, to, applyCurrencyData]);

  const handleManualRefresh = () => {
    setLoading(true);
    fetchCurrencyApi(from, to)
      .then((data) => {
        applyCurrencyData(data);
        setLoading(false);
      })
      .catch(() => {
        setProviderLabel('Offline fallback rates');
        setPairRateOverride(null);
        setLoading(false);
      });
  };

  const filteredCurrencies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return WORLD_CURRENCIES;
    return WORLD_CURRENCIES.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  // Ensure currently selected currencies are always selectable in the <select> even while filtering
  const fromOptions = useMemo(() => {
    if (filteredCurrencies.some((c) => c.code === from)) return filteredCurrencies;
    const current = WORLD_CURRENCY_MAP[from];
    return current ? [current, ...filteredCurrencies] : filteredCurrencies;
  }, [filteredCurrencies, from]);

  const toOptions = useMemo(() => {
    if (filteredCurrencies.some((c) => c.code === to)) return filteredCurrencies;
    const current = WORLD_CURRENCY_MAP[to];
    return current ? [current, ...filteredCurrencies] : filteredCurrencies;
  }, [filteredCurrencies, to]);

  const numericAmount = Number(amount);
  const safeAmount = Number.isFinite(numericAmount) ? numericAmount : 0;

  const unitRate = useMemo(() => {
    if (from === to) return 1;
    if (pairRateOverride !== null) return pairRateOverride;
    const fromRate = rates[from] || 1;
    const toRate = rates[to] || 1;
    return toRate / fromRate;
  }, [from, to, pairRateOverride, rates]);

  const convertedValue = safeAmount * unitRate;

  const tableCurrencies = useMemo(() => {
    const q = searchQuery.trim();
    if (q) {
      return filteredCurrencies.filter((c) => c.code !== from).slice(0, 40);
    }
    return POPULAR_CURRENCY_CODES.filter((code) => code !== from)
      .map((code) => WORLD_CURRENCY_MAP[code])
      .filter((c): c is NonNullable<typeof c> => Boolean(c));
  }, [filteredCurrencies, from, searchQuery]);

  const fromInfo = WORLD_CURRENCY_MAP[from];
  const toInfo = WORLD_CURRENCY_MAP[to];

  return (
    <div className="space-y-6">
      {/* Global Country / Currency Quick Filter */}
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5F6268] dark:text-[#95979D]"
          aria-hidden="true"
        />
        <input
          type="search"
          aria-label="Filter currencies by country or currency code"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={`Search all ${WORLD_CURRENCIES.length} world currencies by country or code — e.g. Pakistan, PKR, Euro, Japan, Dirham…`}
          className="rz-input !pl-10"
        />
      </div>

      {/* Converter Inputs */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
        <div className="md:col-span-3">
          <label htmlFor="curr-amount" className="block text-xs font-medium text-[#2E3035] dark:text-[#E5E7EB]">
            Amount
          </label>
          <input
            id="curr-amount"
            type="number"
            inputMode="decimal"
            step="any"
            placeholder="e.g. 100"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="rz-input mt-1.5 text-lg font-semibold tabular-nums"
          />
        </div>

        <div className="md:col-span-4">
          <label htmlFor="curr-from" className="block text-xs font-medium text-[#2E3035] dark:text-[#E5E7EB]">
            From ({fromOptions.length} listed)
          </label>
          <select
            id="curr-from"
            value={from}
            onChange={(e) => {
              setLoading(true);
              setFrom(e.target.value);
            }}
            className="rz-input mt-1.5"
          >
            {fromOptions.map((c) => (
              <option key={c.code} value={c.code} className="bg-white dark:bg-[#1A1B1E]">
                {c.code} — {c.name} ({c.country})
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-center md:col-span-1">
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setFrom(to);
              setTo(from);
            }}
            aria-label="Swap currencies"
            className="btn-secondary w-full md:w-auto !px-3.5"
            title="Swap currencies"
          >
            <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
            <span className="md:sr-only">Swap</span>
          </button>
        </div>

        <div className="md:col-span-4">
          <label htmlFor="curr-to" className="block text-xs font-medium text-[#2E3035] dark:text-[#E5E7EB]">
            To ({toOptions.length} listed)
          </label>
          <select
            id="curr-to"
            value={to}
            onChange={(e) => {
              setLoading(true);
              setTo(e.target.value);
            }}
            className="rz-input mt-1.5"
          >
            {toOptions.map((c) => (
              <option key={c.code} value={c.code} className="bg-white dark:bg-[#1A1B1E]">
                {c.code} — {c.name} ({c.country})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Primary Result Display */}
      <div className="rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#121317] p-6">
        <p className="text-xs text-[#5F6268] dark:text-[#95979D] tabular-nums">
          {safeAmount.toLocaleString()} {from} ({fromInfo?.name ?? from} · {fromInfo?.country}) equals
        </p>
        <p className="mt-2 text-3xl font-bold tracking-tight text-[#18191B] dark:text-white sm:text-4xl tabular-nums">
          {convertedValue.toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 4,
          })}{' '}
          <span className="text-xl font-medium text-[#2E3035] dark:text-[#E5E7EB]">{to}</span>
        </p>
        <p className="mt-1 text-xs text-[#5F6268] dark:text-[#95979D]">
          {toInfo?.name} · {toInfo?.country}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E5E7] dark:border-[#2A2C30] pt-3.5 text-xs text-[#5F6268] dark:text-[#95979D]">
          <span className="font-mono tabular-nums">
            1 {from} = {unitRate.toFixed(4)} {to} · 1 {to} ={' '}
            {unitRate > 0 ? (1 / unitRate).toFixed(4) : '0.0000'} {from}
          </span>
          <button
            type="button"
            onClick={handleManualRefresh}
            className="inline-flex items-center gap-1.5 text-[#18191B] dark:text-white hover:underline cursor-pointer"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            {loading
              ? 'Syncing Google rates…'
              : `${providerLabel}${updatedTime ? ` · ${updatedTime}` : ''}`}
          </button>
        </div>
      </div>

      {/* Quick Presets */}
      <div className="flex flex-wrap items-center gap-2">
        {[10, 50, 100, 500, 1000, 5000].map((val) => (
          <button
            key={val}
            type="button"
            onClick={() => setAmount(String(val))}
            className="rounded-full border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#121317] px-3.5 py-1.5 text-xs text-[#2E3035] dark:text-[#E5E7EB] tabular-nums hover:border-[#18191B]/30 dark:hover:border-white/30 hover:text-[#18191B] dark:hover:text-white cursor-pointer"
          >
            {val.toLocaleString()} {from}
          </button>
        ))}
      </div>

      {/* World Currencies Comparison Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#121317]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E5E7] dark:border-[#2A2C30] px-4 py-3 text-xs text-[#5F6268] dark:text-[#95979D]">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#18191B] dark:text-white">
            <Globe className="h-3.5 w-3.5 text-[#5F6268] dark:text-[#95979D]" aria-hidden="true" />
            {searchQuery.trim()
              ? `Matching Countries (${tableCurrencies.length})`
              : `Popular World Currencies (Search above for all ${WORLD_CURRENCIES.length} countries)`}
          </span>
          <span>Click any row to convert</span>
        </div>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#E4E5E7] dark:border-[#2A2C30] text-xs text-[#5F6268] dark:text-[#95979D]">
              <th className="px-4 py-2.5 font-medium">Currency &amp; Country</th>
              <th className="px-4 py-2.5 text-right font-medium">
                Equivalent ({safeAmount.toLocaleString()} {from})
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4E5E7] dark:divide-[#2A2C30]/60">
            {tableCurrencies.map((c) => {
              const val = (safeAmount / (rates[from] || 1)) * (rates[c.code] || 1);
              return (
                <tr
                  key={c.code}
                  onClick={() => {
                    setLoading(true);
                    setTo(c.code);
                  }}
                  className="cursor-pointer hover:bg-black/[0.03] dark:hover:bg-white/[0.04]"
                >
                  <td className="px-4 py-2.5 text-[#2E3035] dark:text-[#E5E7EB]">
                    <span className="font-mono font-semibold text-[#18191B] dark:text-white">{c.code}</span> ·{' '}
                    <span>{c.name}</span>
                    <span className="ml-1.5 text-xs text-[#5F6268] dark:text-[#95979D]">({c.country})</span>
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-[#18191B] dark:text-white tabular-nums">
                    {val.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </td>
                </tr>
              );
            })}
            {tableCurrencies.length === 0 && (
              <tr>
                <td colSpan={2} className="px-4 py-6 text-center text-xs text-[#5F6268] dark:text-[#95979D]">
                  No countries match &ldquo;{searchQuery}&rdquo;. Try searching a country name like &ldquo;Pakistan&rdquo;, &ldquo;Japan&rdquo;, or &ldquo;UK&rdquo;.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="flex items-center gap-1.5 text-xs text-[#5F6268] dark:text-[#95979D]">
        <Lock className="h-3.5 w-3.5 text-[#2E3035] dark:text-[#E5E7EB]" aria-hidden="true" />
        Live Google Finance backend feed with all {WORLD_CURRENCIES.length} official ISO 4217 world currencies and instant offline fallback.
      </p>
    </div>
  );
}
