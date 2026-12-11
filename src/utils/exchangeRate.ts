import type { CurrencyCode } from '../types/invoice';

export const CUSTOM_RATES_STORAGE_KEY = 'sastra_custom_exchange_rates_v1';

export type CustomExchangeRatesMap = Record<string, number>;

export const ALL_CURRENCIES: CurrencyCode[] = ['USD', 'KHR', 'EUR'];

export const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  USD: '$',
  KHR: '៛',
  EUR: '€',
};

export function sanitizeCurrencyCode(
  value: unknown,
  fallback: CurrencyCode = 'USD'
): CurrencyCode {
  if (typeof value === 'string' && ALL_CURRENCIES.includes(value as CurrencyCode)) {
    return value as CurrencyCode;
  }
  return fallback;
}

/**
 * Standard baseline exchange rates keyed by canonical pair.
 * For any pair involving KHR, the canonical key is always `<NON_KHR>_KHR`
 * so both USD->KHR and KHR->USD share the natural Khmer convention: `1 USD = 4,100 ៛`.
 */
export const DEFAULT_EXCHANGE_RATES: Record<string, number> = {
  USD_KHR: 4100,
  EUR_KHR: 4450,
  USD_EUR: 0.92,
  EUR_USD: 1.08,
};

export const EXCHANGE_RATE_PRESETS: Record<string, number[]> = {
  USD_KHR: [4000, 4050, 4100, 4150],
  EUR_KHR: [4350, 4450, 4550],
  USD_EUR: [0.9, 0.92, 0.95],
  EUR_USD: [1.05, 1.08, 1.12],
};

export function resolveSecondaryCurrency(
  primary: CurrencyCode,
  requested?: CurrencyCode
): CurrencyCode {
  if (requested && requested !== primary && ALL_CURRENCIES.includes(requested)) {
    return requested;
  }
  return primary === 'KHR' ? 'USD' : 'KHR';
}

export function getRatePairKey(primary: CurrencyCode, secondary: CurrencyCode): string {
  if (primary === 'KHR' && secondary !== 'KHR') {
    return `${secondary}_KHR`;
  }
  return `${primary}_${secondary}`;
}

export function getExchangeDirection(
  primary: CurrencyCode,
  secondary: CurrencyCode
): 'multiply' | 'divide' {
  return primary === 'KHR' && secondary !== 'KHR' ? 'divide' : 'multiply';
}

export function getRateUnitLabels(primary: CurrencyCode, secondary: CurrencyCode): {
  baseCode: CurrencyCode;
  quoteCode: CurrencyCode;
  quoteSymbol: string;
} {
  if (getExchangeDirection(primary, secondary) === 'divide') {
    return {
      baseCode: secondary,
      quoteCode: 'KHR',
      quoteSymbol: CURRENCY_SYMBOLS.KHR,
    };
  }
  return {
    baseCode: primary,
    quoteCode: secondary,
    quoteSymbol: CURRENCY_SYMBOLS[secondary],
  };
}

export function getPresetsForPair(primary: CurrencyCode, secondary: CurrencyCode): number[] {
  const key = getRatePairKey(primary, secondary);
  return EXCHANGE_RATE_PRESETS[key] ?? [];
}

export function getStandardRateForPair(primary: CurrencyCode, secondary: CurrencyCode): number {
  const key = getRatePairKey(primary, secondary);
  return DEFAULT_EXCHANGE_RATES[key] ?? 4100;
}

export function getDefaultRateForPair(
  primary: CurrencyCode,
  secondary: CurrencyCode,
  customRates?: CustomExchangeRatesMap
): number {
  const key = getRatePairKey(primary, secondary);
  const custom = customRates?.[key];
  if (typeof custom === 'number' && Number.isFinite(custom) && custom > 0) {
    return custom;
  }
  return getStandardRateForPair(primary, secondary);
}

export function isValidExchangeRate(rate: number): boolean {
  return typeof rate === 'number' && Number.isFinite(rate) && rate > 0;
}

export function parseExchangeRateInput(raw: string): number | null {
  const cleaned = raw.replace(/,/g, '').trim();
  if (!cleaned) return null;
  if (!/^\d*\.?\d*$/.test(cleaned) || cleaned === '.') return null;
  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  return parsed;
}

export function convertCurrencyAmount(
  amount: number,
  primary: CurrencyCode,
  secondary: CurrencyCode,
  rate: number
): number {
  if (!Number.isFinite(amount) || !isValidExchangeRate(rate)) return 0;
  if (primary === secondary) return amount;

  const raw =
    getExchangeDirection(primary, secondary) === 'divide' ? amount / rate : amount * rate;

  if (secondary === 'KHR') {
    return Math.round(raw);
  }
  return Math.round((raw + Number.EPSILON) * 100) / 100;
}

export function formatExchangeRateNumber(rate: number): string {
  if (!isValidExchangeRate(rate)) return '—';
  return rate.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 4,
  });
}

export function formatExchangeRateFormula(
  primary: CurrencyCode,
  secondary: CurrencyCode,
  rate: number
): string {
  const { baseCode, quoteSymbol } = getRateUnitLabels(primary, secondary);
  return `1 ${baseCode} = ${formatExchangeRateNumber(rate)} ${quoteSymbol}`;
}

export function loadCustomExchangeRates(
  storage?: Pick<Storage, 'getItem'>
): CustomExchangeRatesMap {
  try {
    const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    if (!store) return {};
    const raw = store.getItem(CUSTOM_RATES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const sanitized: CustomExchangeRatesMap = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (
        Object.prototype.hasOwnProperty.call(DEFAULT_EXCHANGE_RATES, k) &&
        typeof v === 'number' &&
        Number.isFinite(v) &&
        v > 0
      ) {
        sanitized[k] = v;
      }
    }
    return sanitized;
  } catch {
    return {};
  }
}

export function persistCustomExchangeRates(
  rates: CustomExchangeRatesMap,
  storage?: Pick<Storage, 'setItem'>
): void {
  try {
    const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    if (!store) return;
    store.setItem(CUSTOM_RATES_STORAGE_KEY, JSON.stringify(rates));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function setCustomDefaultRate(
  current: CustomExchangeRatesMap,
  primary: CurrencyCode,
  secondary: CurrencyCode,
  rate: number
): CustomExchangeRatesMap {
  if (!isValidExchangeRate(rate)) return current;
  const key = getRatePairKey(primary, secondary);
  return {
    ...current,
    [key]: rate,
  };
}
