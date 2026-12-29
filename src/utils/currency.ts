import type { CurrencyCode } from '../types';

export function formatMoney(
  amountInr: number,
  currency: CurrencyCode,
  usdRate: number,
  compact = false
): string {
  const value = currency === 'INR' ? amountInr : amountInr / Math.max(usdRate, 1);

  if (compact) {
    if (currency === 'INR') {
      if (value >= 10000000) return `INR ${(value / 10000000).toFixed(2)}Cr`;
      if (value >= 100000) return `₹${(value / 100000).toFixed(2)}L`;
      if (value >= 1000) return `₹${(value / 1000).toFixed(1)}k`;
      return `₹${Math.round(value)}`;
    }
    if (value >= 1000000) return `$${(value / 1000000).toFixed(2)}M`;
    if (value >= 1000) return `$${(value / 1000).toFixed(1)}k`;
    return `$${Math.round(value)}`;
  }

  if (currency === 'INR') {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(Math.round(value));
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

export function formatUc(uc: number): string {
  return `${Math.round(uc).toLocaleString('en-US')} UC`;
}

export function formatCompactUc(uc: number): string {
  if (uc >= 1000000) return `${(uc / 1000000).toFixed(2)}M UC`;
  if (uc >= 1000) return `${(uc / 1000).toFixed(1)}k UC`;
  return `${Math.round(uc)} UC`;
}

/** Compute percentile rank & tier label from estimated INR value */
export function getValuationTier(valueInr: number): {
  tier: string;
  percentile: string;
  code: string;
} {
  if (valueInr >= 350000) {
    return { tier: 'SOVEREIGN WHALE', percentile: 'TOP 0.1%', code: 'TIER S+' };
  }
  if (valueInr >= 180000) {
    return { tier: 'OBSIDIAN ELITE', percentile: 'TOP 0.5%', code: 'TIER S' };
  }
  if (valueInr >= 90000) {
    return { tier: 'GLACIER COLLECTOR', percentile: 'TOP 2.0%', code: 'TIER A+' };
  }
  if (valueInr >= 45000) {
    return { tier: 'CONQUEROR VAULT', percentile: 'TOP 6.0%', code: 'TIER A' };
  }
  if (valueInr >= 18000) {
    return { tier: 'PRIME SCRIMMER', percentile: 'TOP 15%', code: 'TIER B' };
  }
  if (valueInr >= 5000) {
    return { tier: 'RISING LOCKER', percentile: 'TOP 35%', code: 'TIER C' };
  }
  return { tier: 'STANDARD ID', percentile: 'BASE TIER', code: 'TIER D' };
}
