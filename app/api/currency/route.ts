import { NextResponse } from 'next/server';
import { FALLBACK_RATES_USD, WORLD_CURRENCY_MAP } from '@/lib/worldCurrencies';

const CODE_RE = /^[A-Z]{3}$/;

interface PairCacheEntry {
  rate: number;
  fetchedAt: number;
}

interface TableCacheEntry {
  rates: Record<string, number>;
  updatedAtIso: string;
  fetchedAt: number;
}

const PAIR_TTL_MS = 5 * 60 * 1000; // 5 minutes
const TABLE_TTL_MS = 15 * 60 * 1000; // 15 minutes

const googlePairCache = new Map<string, PairCacheEntry>();
let globalTableCache: TableCacheEntry | null = null;

/**
 * Fetches the live exchange rate for a specific currency pair directly from Google Finance.
 * Strict 3-letter ISO code validation prevents any SSRF injection.
 */
async function fetchGoogleFinancePair(from: string, to: string): Promise<number | null> {
  if (from === to) return 1;
  const key = `${from}-${to}`;
  const cached = googlePairCache.get(key);
  if (cached && Date.now() - cached.fetchedAt < PAIR_TTL_MS) {
    return cached.rate;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4500);
  try {
    const res = await fetch(`https://www.google.com/finance/quote/${from}-${to}`, {
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const html = await res.text();
    const match = html.match(/data-last-price="([0-9]+(?:\.[0-9]+)?)"/);
    if (!match) return null;
    const rate = Number(match[1]);
    if (!Number.isFinite(rate) || rate <= 0) return null;

    googlePairCache.set(key, { rate, fetchedAt: Date.now() });
    return rate;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Fetches the full ~160+ world currencies table (base USD) and merges with our
 * complete ISO 4217 world fallback dictionary so every country is always available.
 */
async function fetchGlobalRatesTable(): Promise<{
  rates: Record<string, number>;
  updatedAtIso: string;
  live: boolean;
}> {
  if (globalTableCache && Date.now() - globalTableCache.fetchedAt < TABLE_TTL_MS) {
    return {
      rates: globalTableCache.rates,
      updatedAtIso: globalTableCache.updatedAtIso,
      live: true,
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch('https://open.er-api.com/v6/latest/USD', {
      signal: controller.signal,
      cache: 'no-store',
    });
    if (!res.ok) throw new Error('Global feed unavailable');
    const data = (await res.json()) as {
      rates?: Record<string, number>;
      time_last_update_utc?: string;
    };
    if (!data.rates || typeof data.rates.EUR !== 'number') {
      throw new Error('Malformed feed');
    }

    const merged: Record<string, number> = { ...FALLBACK_RATES_USD };
    for (const [code, val] of Object.entries(data.rates)) {
      if (CODE_RE.test(code) && typeof val === 'number' && Number.isFinite(val) && val > 0) {
        merged[code] = val;
      }
    }

    const updatedAtIso = data.time_last_update_utc
      ? new Date(data.time_last_update_utc).toISOString()
      : new Date().toISOString();

    globalTableCache = {
      rates: merged,
      updatedAtIso,
      fetchedAt: Date.now(),
    };

    return { rates: merged, updatedAtIso, live: true };
  } catch {
    return {
      rates: { ...FALLBACK_RATES_USD },
      updatedAtIso: new Date().toISOString(),
      live: false,
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawFrom = (searchParams.get('from') || 'USD').toUpperCase().trim();
  const rawTo = (searchParams.get('to') || 'PKR').toUpperCase().trim();

  const from = CODE_RE.test(rawFrom) && WORLD_CURRENCY_MAP[rawFrom] ? rawFrom : 'USD';
  const to = CODE_RE.test(rawTo) && WORLD_CURRENCY_MAP[rawTo] ? rawTo : 'EUR';

  const [googlePairRate, tableResult] = await Promise.all([
    fetchGoogleFinancePair(from, to),
    fetchGlobalRatesTable(),
  ]);

  const rates = { ...tableResult.rates };

  // Synchronize the active pair rate inside the table with Google Finance when available
  if (googlePairRate !== null && from !== to) {
    const fromUsdRate = rates[from] || 1;
    rates[to] = fromUsdRate * googlePairRate;
  }

  const pairRate =
    googlePairRate ??
    ((rates[to] || 1) / (rates[from] || 1));

  const provider =
    googlePairRate !== null
      ? 'Google Finance (Live)'
      : tableResult.live
        ? 'Global Exchange Feed (Live)'
        : 'Offline Baseline';

  return NextResponse.json(
    {
      provider,
      googleSynced: googlePairRate !== null,
      live: googlePairRate !== null || tableResult.live,
      from,
      to,
      pairRate,
      base: 'USD',
      rates,
      currencyCount: Object.keys(rates).length,
      updatedAtIso: new Date().toISOString(),
    },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    }
  );
}
