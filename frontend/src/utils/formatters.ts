import { formatJalaliDate, formatJalaliDateTime } from './date';

const localeMap: Record<string, string> = {
  en: 'en-AF',
  fa: 'fa-AF',
  ps: 'ps-AF'
};

export function getAppLocale(language?: string) {
  const normalized = (language || 'en').split('-')[0];
  return localeMap[normalized] ?? 'en-AF';
}

export function formatNumber(value: number | string | null | undefined, language?: string) {
  const numericValue = Number(value ?? 0);
  return new Intl.NumberFormat(getAppLocale(language), {
    maximumFractionDigits: Number.isInteger(numericValue) ? 0 : 2
  }).format(Number.isFinite(numericValue) ? numericValue : 0);
}

export function formatCurrency(value: number | string | null | undefined, language?: string) {
  const numericValue = Number(value ?? 0);
  const safeValue = Number.isFinite(numericValue) ? numericValue : 0;

  try {
    return new Intl.NumberFormat(getAppLocale(language), {
      style: 'currency',
      currency: 'AFN',
      currencyDisplay: 'code',
      maximumFractionDigits: Number.isInteger(safeValue) ? 0 : 2
    }).format(safeValue);
  } catch {
    return `${formatNumber(safeValue, language)} AFN`;
  }
}

export function formatDate(value: string | Date | null | undefined, language?: string) {
  return formatJalaliDate(value, language);
}

export function formatDateTime(value: string | Date | null | undefined, language?: string) {
  return formatJalaliDateTime(value, language);
}
