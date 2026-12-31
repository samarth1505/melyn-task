import type { Query } from '@tanstack/react-query';

import { persistOptions } from '../persister';

/** Build the minimal query shape that `shouldDehydrateQuery` reads. */
function fakeQuery(queryKey: readonly unknown[], data: unknown, status: string): Query {
  return { queryKey, state: { data, status } } as unknown as Query;
}

const shouldDehydrate = persistOptions.dehydrateOptions!.shouldDehydrateQuery!;

describe('persister shouldDehydrateQuery (blocker B-2)', () => {
  const feedKey = ['notices', 'user-a', 'all'];

  it('keeps a notices query whose refetch FAILED but still has data', () => {
    // The regression case: status flips to `error`, data is retained → must persist.
    expect(shouldDehydrate(fakeQuery(feedKey, { pages: [] }, 'error'))).toBe(true);
  });

  it('keeps a successful notices query with data', () => {
    expect(shouldDehydrate(fakeQuery(feedKey, { pages: [] }, 'success'))).toBe(true);
  });

  it('drops a notices query with no data yet', () => {
    expect(shouldDehydrate(fakeQuery(feedKey, undefined, 'pending'))).toBe(false);
  });

  it('drops a non-notices query even when it has data', () => {
    expect(shouldDehydrate(fakeQuery(['something-else'], { x: 1 }, 'success'))).toBe(false);
  });

  it('persists notice-by-id and notice-refs keys with data', () => {
    expect(shouldDehydrate(fakeQuery(['notice', 'user-a', 'ntc_0001'], {}, 'error'))).toBe(true);
    expect(shouldDehydrate(fakeQuery(['notice-refs', 'user-a'], [], 'success'))).toBe(true);
  });
});
