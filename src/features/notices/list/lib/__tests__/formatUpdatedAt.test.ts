import { formatUpdatedAt } from '../formatUpdatedAt';

describe('formatUpdatedAt', () => {
  const T = Date.parse('2026-12-15T12:00:00Z');

  it('formats date and time', () => {
    expect(formatUpdatedAt(T)).toMatch(/2026/);
  });

  it('falls back to toLocaleString when Intl.DateTimeFormat is unavailable', () => {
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
      const { formatUpdatedAt: fresh } = require('../formatUpdatedAt');
      expect(fresh(T)).toBe(new Date(T).toLocaleString());
    } finally {
      Object.defineProperty(Intl, 'DateTimeFormat', {
        value: original,
        configurable: true,
        writable: true,
      });
    }
  });
});
