import type { NoticeRef } from '@/features/notices/model/types';

import { computeUnreadCounts, formatBadgeCount, idsInCategory } from '../unread';

const refs: NoticeRef[] = [
  { id: 'a', category: 'emergency' },
  { id: 'b', category: 'event' },
  { id: 'c', category: 'event' },
  { id: 'd', category: 'general' },
];

describe('computeUnreadCounts', () => {
  it('groups unread by category and totals them under all', () => {
    expect(computeUnreadCounts(refs, undefined)).toEqual({
      all: 4,
      emergency: 1,
      event: 2,
      service: 0,
      general: 1,
    });
  });

  it('subtracts the read map', () => {
    expect(computeUnreadCounts(refs, { b: 1, d: 2 })).toEqual({
      all: 2,
      emergency: 1,
      event: 1,
      service: 0,
      general: 0,
    });
  });
});

describe('formatBadgeCount', () => {
  it.each([
    [0, null],
    [1, '1'],
    [99, '99'],
    [100, '99+'],
    [250, '99+'],
  ])('%i → %p', (count, expected) => {
    expect(formatBadgeCount(count)).toBe(expected);
  });
});

describe('idsInCategory', () => {
  it('returns every id for all, and only that category otherwise', () => {
    expect(idsInCategory(refs, 'all')).toEqual(['a', 'b', 'c', 'd']);
    expect(idsInCategory(refs, 'event')).toEqual(['b', 'c']);
    expect(idsInCategory(refs, 'service')).toEqual([]);
  });
});
