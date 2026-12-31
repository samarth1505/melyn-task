import { EMPTY_FEED_HEALTH, isFeedStale } from '../staleRule';

describe('isFeedStale', () => {
  it('is false with no data, even after a failure (full-screen error instead)', () => {
    expect(isFeedStale(false, { lastSuccessAt: 0, lastFailureAt: 5 }, 0)).toBe(false);
  });

  it('is false for fresh data with no failures', () => {
    expect(isFeedStale(true, EMPTY_FEED_HEALTH, 10)).toBe(false);
  });

  it('is true when a failure follows the last success', () => {
    expect(isFeedStale(true, { lastSuccessAt: 10, lastFailureAt: 20 }, 10)).toBe(true);
  });

  it('clears when a success follows the failure', () => {
    expect(isFeedStale(true, { lastSuccessAt: 30, lastFailureAt: 20 }, 30)).toBe(false);
  });

  it('counts the persisted dataUpdatedAt as a success (launch with cached feed)', () => {
    // Failure this session, nothing succeeded this session, cache is older → stale.
    expect(isFeedStale(true, { lastSuccessAt: 0, lastFailureAt: 50 }, 10)).toBe(true);
    // A cache update after the failure (e.g. setQueryData) clears it.
    expect(isFeedStale(true, { lastSuccessAt: 0, lastFailureAt: 50 }, 60)).toBe(false);
  });
});
