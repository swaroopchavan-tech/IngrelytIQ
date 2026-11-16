export const MISSING_DASH = '—';
export const MISSING_LABEL = 'Not reported in available product data';
export const NOT_PRESENT_LABEL = 'Not present';

export function formatValue(value: number | null | undefined, unit: string): string {
  if (value === null || value === undefined) return MISSING_DASH;
  return `${value} ${unit}`;
}

export function formatPercent(value: number | null | undefined, reference: number): string {
  if (value === null || value === undefined) return MISSING_DASH;
  return `${Math.round((value / reference) * 100)}%`;
}

export function formatPerServing(
  value: number | null | undefined,
  factor: number | null | undefined,
  decimals: number,
  unit: string,
): string {
  if (value === null || value === undefined || factor === null || factor === undefined) return MISSING_DASH;
  return `${(value * factor).toFixed(decimals)} ${unit}`;
}
