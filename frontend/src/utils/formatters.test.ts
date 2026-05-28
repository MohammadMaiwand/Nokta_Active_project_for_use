import { describe, expect, it } from 'vitest';
import { formatCurrency, formatNumber, getAppLocale } from './formatters';

describe('formatters', () => {
  it('maps app locales for Afghanistan', () => {
    expect(getAppLocale('fa')).toBe('fa-AF');
    expect(getAppLocale('ps')).toBe('ps-AF');
    expect(getAppLocale('en')).toBe('en-AF');
  });

  it('formats numbers safely', () => {
    expect(formatNumber(1200, 'en')).toContain('1');
    expect(formatNumber(null, 'en')).toBe('0');
  });

  it('formats AFN currency', () => {
    const value = formatCurrency(1500, 'fa');
    expect(value).toMatch(/AFN|؋|1/);
  });
});
