import { LiveGoldPriceResult } from '../types';
import { getCurrentTimestamp } from '../utils/formatters';

export const TROY_OUNCE_IN_GRAMS = 31.1034768;

interface XausSpotResponse {
  xau?: {
    price?: number;
    currency?: string;
    unit?: string;
  };
}

interface GoldApiXauResponse {
  price?: number;
}

interface ExchangeRateUsdResponse {
  rates?: {
    IDR?: number;
  };
}

interface CurrencyApiXauResponse {
  xau?: {
    idr?: number;
  };
}

type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

async function fetchJsonWithTimeout<T>(
  url: string,
  fetcher: FetchLike,
  timeoutMs = 5500
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetcher(url, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchLiveGoldPrice(
  fallbackPrice: number,
  fetcher: FetchLike = fetch
): Promise<LiveGoldPriceResult> {
  const timestamp = getCurrentTimestamp();

  // 1. Primary: xaus.com (direct IDR per gram, CORS enabled, no API key)
  try {
    const data = await fetchJsonWithTimeout<XausSpotResponse>(
      'https://xaus.com/api/v1/spot?currency=IDR&unit=gram&compact=1',
      fetcher
    );
    const price = Number(data?.xau?.price);
    if (Number.isFinite(price) && price > 100000) {
      return {
        pricePerGramIdr: Math.round(price),
        source: 'XAUS Spot Market (Real-Time IDR/gr)',
        updatedAt: timestamp,
        isLive: true,
      };
    }
  } catch {
    // Continue to fallback source
  }

  // 2. Fallback 1: gold-api.com (XAU/USD) + open.er-api.com (USD/IDR)
  try {
    const [xauData, fxData] = await Promise.all([
      fetchJsonWithTimeout<GoldApiXauResponse>('https://api.gold-api.com/price/XAU', fetcher),
      fetchJsonWithTimeout<ExchangeRateUsdResponse>('https://open.er-api.com/v6/latest/USD', fetcher),
    ]);
    const xauUsd = Number(xauData?.price);
    const usdIdr = Number(fxData?.rates?.IDR);
    if (Number.isFinite(xauUsd) && xauUsd > 0 && Number.isFinite(usdIdr) && usdIdr > 0) {
      return {
        pricePerGramIdr: Math.round((xauUsd * usdIdr) / TROY_OUNCE_IN_GRAMS),
        source: 'Gold-API × ExchangeRate (Real-Time IDR/gr)',
        updatedAt: timestamp,
        isLive: true,
      };
    }
  } catch {
    // Continue to fallback source
  }

  // 3. Fallback 2: jsDelivr currency-api (XAU -> IDR per troy oz)
  try {
    const data = await fetchJsonWithTimeout<CurrencyApiXauResponse>(
      'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/xau.json',
      fetcher
    );
    const idrPerOz = Number(data?.xau?.idr);
    if (Number.isFinite(idrPerOz) && idrPerOz > 0) {
      return {
        pricePerGramIdr: Math.round(idrPerOz / TROY_OUNCE_IN_GRAMS),
        source: 'Currency-API XAU/IDR (Market Feed)',
        updatedAt: timestamp,
        isLive: true,
      };
    }
  } catch {
    // Fall through to offline fallback
  }

  return {
    pricePerGramIdr: Math.round(fallbackPrice),
    source: 'Patokan Offline Koperasi (Fallback)',
    updatedAt: timestamp,
    isLive: false,
  };
}
