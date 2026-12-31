import { formatDate, formatRelativeTime } from '../formatDate';

describe('formatDate', () => {
  it('formats an ISO date, and returns "" for nullish/invalid input', () => {
    expect(formatDate('2026-12-23T00:00:00Z')).toMatch(/2026/);
    expect(formatDate(null)).toBe('');
    expect(formatDate('not-a-date')).toBe('');
  });
});

describe('formatRelativeTime', () => {
  const NOW = Date.parse('2026-12-31T00:00:00Z');

  it('uses Intl.RelativeTimeFormat when available', () => {
    expect(formatRelativeTime(NOW, NOW)).toBe('just now');
    expect(formatRelativeTime(NOW - 2 * 3600_000, NOW)).toMatch(/hour/);
  });

  describe('when Intl.RelativeTimeFormat is unavailable (Hermes, B-5)', () => {
    let original: typeof Intl.RelativeTimeFormat;
    beforeAll(() => {
      jest.resetModules();
      original = Intl.RelativeTimeFormat;
      // @ts-expect-error simulate a Hermes runtime without RelativeTimeFormat
      delete Intl.RelativeTimeFormat;
    });
    afterAll(() => {
      Object.defineProperty(Intl, 'RelativeTimeFormat', {
        value: original,
        configurable: true,
        writable: true,
      });
    });

    it('falls back to an absolute date instead of throwing', () => {
      // eslint-disable-next-line @typescript-eslint/no-require-imports -- fresh module after reset.
      const { formatRelativeTime: freshFormat, formatDate: freshDate } = require('../formatDate');
      const t = Date.parse('2026-12-20T00:00:00Z');
      expect(() => freshFormat(t, NOW)).not.toThrow();
      expect(freshFormat(t, NOW)).toBe(freshDate(new Date(t).toISOString()));
    });
  });
});
