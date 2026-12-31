import type { CategoryFilter, Notice } from '@/features/notices/model/types';
import { InvalidCursorError, NetworkError, NotFoundError } from '@/shared/errors/errors';

import { decodeCursor } from '../cursor';
import type { NoticesApi } from '../NoticesApi';
import { createMockNoticesApi, noticesData } from '../mockNoticesApi';

const NOW_ISO = '2026-12-31T00:00:00.000Z';

function makeApi(opts?: {
  random?: () => number;
  failuresEnabled?: boolean;
  now?: () => Date;
}): NoticesApi {
  return createMockNoticesApi({
    data: noticesData,
    now: opts?.now ?? (() => new Date('2026-12-31T00:00:00Z')),
    random: opts?.random ?? (() => 0.5),
    sleep: async () => {},
    delayMs: [400, 900],
    failureRate: 0.2,
    failuresEnabled: () => opts?.failuresEnabled ?? false,
    pageSize: 10,
  });
}

async function collectAll(api: NoticesApi, category: CategoryFilter): Promise<Notice[]> {
  const items: Notice[] = [];
  let cursor: string | null = null;
  for (let guard = 0; guard < 100; guard++) {
    const page = await api.listNotices({ category, cursor });
    items.push(...page.items);
    cursor = page.nextCursor;
    if (!cursor) return items;
  }
  throw new Error('pagination did not terminate');
}

describe('mockNoticesApi — paging', () => {
  it('pages through all 44 visible notices with no repeats or gaps', async () => {
    const api = makeApi();
    const items = await collectAll(api, 'all');
    expect(items).toHaveLength(44);
    const ids = items.map((n) => n.id);
    expect(new Set(ids).size).toBe(44); // no repeats
    expect(ids).not.toContain('ntc_0020'); // future excluded
  });

  it('respects the page size of 10', async () => {
    const api = makeApi();
    const page1 = await api.listNotices({ category: 'all', cursor: null });
    expect(page1.items).toHaveLength(10);
    expect(page1.total).toBe(44);
    expect(page1.nextCursor).not.toBeNull();
  });

  it('reports per-category totals of 14/12/11/7', async () => {
    const api = makeApi();
    const expected: Record<string, number> = {
      general: 14,
      service: 12,
      event: 11,
      emergency: 7,
    };
    for (const [category, total] of Object.entries(expected)) {
      const items = await collectAll(api, category as CategoryFilter);
      expect(items).toHaveLength(total);
      const page = await api.listNotices({ category: category as CategoryFilter, cursor: null });
      expect(page.total).toBe(total);
      expect(items.every((n) => n.category === category)).toBe(true);
    }
  });
});

describe('mockNoticesApi — ordering', () => {
  it('sorts active notices before expired ones', async () => {
    const api = makeApi();
    const items = await collectAll(api, 'all');
    const firstExpired = items.findIndex((n) => n.isExpired);
    const expiredCount = items.filter((n) => n.isExpired).length;
    expect(expiredCount).toBe(15);
    // every item before the first expired is active, every item after is expired
    expect(items.slice(0, firstExpired).every((n) => !n.isExpired)).toBe(true);
    expect(items.slice(firstExpired).every((n) => n.isExpired)).toBe(true);
  });

  it('breaks the published_at tie deterministically (ntc_0004 before ntc_0019)', async () => {
    const api = makeApi();
    const items = await collectAll(api, 'all');
    const i4 = items.findIndex((n) => n.id === 'ntc_0004');
    const i19 = items.findIndex((n) => n.id === 'ntc_0019');
    expect(i4).toBeGreaterThanOrEqual(0);
    expect(i4).toBeLessThan(i19);
    expect(i19 - i4).toBe(1); // same timestamp → adjacent
  });
});

describe('mockNoticesApi — asOf pinning', () => {
  it('pins asOf across pages even if the clock moves mid-scroll', async () => {
    let now = new Date('2026-12-31T00:00:00Z');
    const api = makeApi({ now: () => now });

    const page1 = await api.listNotices({ category: 'all', cursor: null });
    expect(page1.nextCursor).not.toBeNull();
    const asOf1 = decodeCursor(page1.nextCursor!).asOf;
    expect(asOf1).toBe(NOW_ISO);

    now = new Date('2030-01-01T00:00:00Z'); // clock jumps forward
    const page2 = await api.listNotices({ category: 'all', cursor: page1.nextCursor });
    expect(decodeCursor(page2.nextCursor!).asOf).toBe(asOf1);
    expect(page2.total).toBe(44); // still the page-1 snapshot
  });
});

describe('mockNoticesApi — failure injection', () => {
  it('throws NetworkError when enabled and random is below the failure rate', async () => {
    const api = makeApi({ failuresEnabled: true, random: () => 0.1 });
    await expect(api.listNotices({ category: 'all', cursor: null })).rejects.toBeInstanceOf(
      NetworkError,
    );
    await expect(api.getNotice('ntc_0001')).rejects.toBeInstanceOf(NetworkError);
  });

  it('succeeds when random is above the failure rate', async () => {
    const api = makeApi({ failuresEnabled: true, random: () => 0.5 });
    await expect(api.listNotices({ category: 'all', cursor: null })).resolves.toBeDefined();
  });

  it('never fails when failures are disabled', async () => {
    const api = makeApi({ failuresEnabled: false, random: () => 0.0 });
    await expect(api.listNotices({ category: 'all', cursor: null })).resolves.toBeDefined();
  });

  it('never injects failures into listNoticeRefs', async () => {
    const api = makeApi({ failuresEnabled: true, random: () => 0.0 });
    const refs = await api.listNoticeRefs();
    expect(refs).toHaveLength(44);
    expect(refs.find((r) => r.id === 'ntc_0020')).toBeUndefined();
  });
});

describe('mockNoticesApi — cursor validation', () => {
  it('throws InvalidCursorError on a malformed cursor', async () => {
    const api = makeApi();
    await expect(
      api.listNotices({ category: 'all', cursor: 'not-a-valid-cursor' }),
    ).rejects.toBeInstanceOf(InvalidCursorError);
  });
});

describe('mockNoticesApi — getNotice', () => {
  it('returns a known, visible notice', async () => {
    const api = makeApi();
    const notice = await api.getNotice('ntc_0004');
    expect(notice.id).toBe('ntc_0004');
    expect(notice.isExpired).toBe(false);
  });

  it('throws NotFoundError for an unknown id', async () => {
    const api = makeApi();
    await expect(api.getNotice('ntc_9999')).rejects.toBeInstanceOf(NotFoundError);
  });

  it('throws NotFoundError for a future-dated id (ntc_0020)', async () => {
    const api = makeApi();
    await expect(api.getNotice('ntc_0020')).rejects.toBeInstanceOf(NotFoundError);
  });
});
