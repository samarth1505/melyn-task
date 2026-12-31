import { QueryClient } from '@tanstack/react-query';

import type { Notice } from '@/features/notices/model/types';

import { findCachedNotice } from '../findCachedNotice';
import { noticeKeys } from '../queryKeys';

const USER = 'user-a';

// gcTime: 0 so inactive queries don't leave a GC timer open and hang Jest's exit.
const newClient = () => new QueryClient({ defaultOptions: { queries: { gcTime: 0 } } });

function notice(id: string): Notice {
  return {
    id,
    title: `Notice ${id}`,
    body: '',
    category: 'general',
    priority: 'normal',
    department: 'Band Office',
    publishedAt: '2026-12-01T00:00:00Z',
    expiresAt: null,
    imageUrl: null,
    isExpired: false,
  };
}

describe('findCachedNotice', () => {
  it('finds a notice inside an infinite-query feed cache', () => {
    const qc = newClient();
    qc.setQueryData(noticeKeys.feed(USER, 'all'), {
      pages: [{ items: [notice('ntc_0001'), notice('ntc_0002')], nextCursor: null, total: 2 }],
      pageParams: [null],
    });
    expect(findCachedNotice(qc, USER, 'ntc_0002')?.id).toBe('ntc_0002');
  });

  it('returns undefined when the notice is not cached', () => {
    const qc = newClient();
    qc.setQueryData(noticeKeys.feed(USER, 'all'), {
      pages: [{ items: [notice('ntc_0001')], nextCursor: null, total: 1 }],
      pageParams: [null],
    });
    expect(findCachedNotice(qc, USER, 'ntc_9999')).toBeUndefined();
  });

  it('does not throw when a cache entry under the feed key is NOT infinite data (B-4)', () => {
    // A non-paginated query cached under the same key prefix (e.g. an older placeholder)
    // has no `pages`; the scan must skip it, not crash with "Cannot convert undefined
    // value to object".
    const qc = newClient();
    qc.setQueryData(noticeKeys.feed(USER, 'all'), {
      items: [notice('ntc_0001')],
      nextCursor: null,
      total: 1,
    });
    expect(() => findCachedNotice(qc, USER, 'ntc_0001')).not.toThrow();
    expect(findCachedNotice(qc, USER, 'ntc_0001')).toBeUndefined();
  });
});
