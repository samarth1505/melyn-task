import { formatDate, formatNoticeDate, formatRelativeTime } from '../formatDate';

describe('formatDate', () => {
  it('formats an ISO date, and returns "" for nullish/invalid input', () => {
    expect(formatDate('2026-12-23T00:00:00Z')).toMatch(/2026/);
    expect(formatDate(null)).toBe('');
    expect(formatDate('not-a-date')).toBe('');
  });
});

describe('formatDate without Intl.DateTimeFormat (F-4)', () => {
  it('constructs lazily and falls back to a plain-JS date when unavailable', () => {
    const original = Intl.DateTimeFormat;
    jest.resetModules();
    Object.defineProperty(Intl, 'DateTimeFormat', {
      value: () => {
        throw new Error('unsupported');
      },
      configurable: true,
      writable: true,
    });
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports -- fresh module after reset.
      const { formatDate: fresh } = require('../formatDate');
      expect(fresh('2026-12-23T12:00:00Z')).toBe('Dec 23, 2026');
    } finally {
      Object.defineProperty(Intl, 'DateTimeFormat', {
        value: original,
        configurable: true,
        writable: true,
      });
    }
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

    it('hand-rolls English relative strings instead of throwing', () => {
      // eslint-disable-next-line @typescript-eslint/no-require-imports -- fresh module after reset.
      const { formatRelativeTime: fmt } = require('../formatDate');
      expect(fmt(NOW - 10_000, NOW)).toBe('just now');
      expect(fmt(NOW - 45_000, NOW)).toBe('1 min ago');
      expect(fmt(NOW - 2 * 60_000, NOW)).toBe('2 min ago');
      expect(fmt(NOW - 59 * 60_000, NOW)).toBe('59 min ago');
      expect(fmt(NOW - 3 * 3600_000, NOW)).toBe('3 h ago');
      expect(fmt(NOW - 2 * 86400_000, NOW)).toBe('2 d ago');
    });

    it('falls back to an absolute date after a week, or for a future time', () => {
      // eslint-disable-next-line @typescript-eslint/no-require-imports -- fresh module after reset.
      const { formatRelativeTime: fmt, formatDate: fd } = require('../formatDate');
      const old = Date.parse('2026-12-20T00:00:00Z');
      expect(fmt(old, NOW)).toBe(fd(new Date(old).toISOString()));
      const future = NOW + 3 * 86400_000;
      expect(fmt(future, NOW)).toBe(fd(new Date(future).toISOString()));
    });
  });
});

describe('formatNoticeDate (list rows and banner)', () => {
  const NOW = Date.parse('2026-12-31T12:00:00Z');
  const ago = (ms: number) => new Date(NOW - ms).toISOString();
  const MIN = 60_000;
  const HOUR = 60 * MIN;
  const DAY = 24 * HOUR;

  it('is relative under a minute, in minutes, hours and days', () => {
    expect(formatNoticeDate(ago(10_000), NOW)).toBe('just now');
    expect(formatNoticeDate(ago(5 * MIN), NOW)).toBe('5 min ago');
    expect(formatNoticeDate(ago(2 * HOUR + 10 * MIN), NOW)).toBe('2 h ago');
    expect(formatNoticeDate(ago(3 * DAY + HOUR), NOW)).toBe('3 d ago');
    expect(formatNoticeDate(ago(6 * DAY + 23 * HOUR), NOW)).toBe('6 d ago');
  });

  it('switches to an absolute date at 7 days', () => {
    expect(formatNoticeDate(ago(7 * DAY), NOW)).toBe(formatDate(ago(7 * DAY)));
    expect(formatNoticeDate('2026-12-18T09:00:00Z', NOW)).toMatch(/Dec 1[78], 2026/);
  });

  it('accepts epoch milliseconds and returns "" for nullish/invalid input', () => {
    expect(formatNoticeDate(NOW - 2 * HOUR, NOW)).toBe('2 h ago');
    expect(formatNoticeDate(null, NOW)).toBe('');
    expect(formatNoticeDate('nope', NOW)).toBe('');
  });

  it('never goes relative for a future date', () => {
    expect(formatNoticeDate(NOW + 3 * DAY, NOW)).toBe(
      formatDate(new Date(NOW + 3 * DAY).toISOString()),
    );
  });
});
