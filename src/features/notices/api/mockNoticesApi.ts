import type { Notice, NoticePage, NoticeRef } from '@/features/notices/model/types';
import { NetworkError, NotFoundError } from '@/shared/errors/errors';

import { decodeCursor, encodeCursor } from './cursor';
import type { NoticeDto, NoticesFile } from './dto';
import { toNotice } from './mapper';
import type { NoticesApi } from './NoticesApi';

// The ONE place the raw JSON is imported (enforced by ESLint no-restricted-imports).
import noticesFile from '@/data/notices.json';

/** The bundled dataset, exported so the app singleton and tests can inject it. */
export const noticesData: NoticeDto[] = (noticesFile as NoticesFile).notices;

/** Dependencies injected into the mock, so tests can make it deterministic. */
export interface MockNoticesApiDeps {
  /** Source records. */
  data: NoticeDto[];
  /** Clock. Device clock in the app, a fixed date in tests. */
  now: () => Date;
  /** RNG in [0, 1). `Math.random` in the app, a stub in tests. */
  random: () => number;
  /** Delay primitive. Real `setTimeout` in the app, instant in tests. */
  sleep: (ms: number) => Promise<void>;
  /** Inclusive delay range `[min, max]` in ms. */
  delayMs: [min: number, max: number];
  /** Probability of an injected failure (e.g. 0.2). */
  failureRate: number;
  /** Read at call time — reflects the live dev setting. */
  failuresEnabled: () => boolean;
  /** Keyset page size. */
  pageSize: number;
}

/** Sortable subset of a notice: active-before-expired, then publishedAt desc, then id asc. */
interface OrderKey {
  isExpired: boolean;
  publishedAt: string;
  id: string;
}

function compareNotices(a: OrderKey, b: OrderKey): number {
  const groupA = a.isExpired ? 1 : 0;
  const groupB = b.isExpired ? 1 : 0;
  if (groupA !== groupB) return groupA - groupB; // active (0) before expired (1)
  if (a.publishedAt !== b.publishedAt) return a.publishedAt < b.publishedAt ? 1 : -1; // newest first
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0; // stable tie-break
}

/**
 * Create the in-memory mock notices API. Implements HLD §6.3.
 */
export function createMockNoticesApi(deps: MockNoticesApiDeps): NoticesApi {
  const { data, now, random, sleep, delayMs, failureRate, failuresEnabled, pageSize } = deps;

  async function delay(): Promise<void> {
    const [min, max] = delayMs;
    await sleep(min + random() * (max - min));
  }

  function maybeFail(): void {
    if (failuresEnabled() && random() < failureRate) {
      throw new NetworkError();
    }
  }

  /** Visible, mapped, fully sorted feed for a pinned `asOf`. */
  function sortedVisible(asOf: string): Notice[] {
    const asOfMs = Date.parse(asOf);
    return data
      .filter((dto) => Date.parse(dto.published_at) <= asOfMs) // excludes future notices
      .map((dto) => toNotice(dto, asOf))
      .sort(compareNotices);
  }

  return {
    async listNotices({ category, cursor }): Promise<NoticePage> {
      await delay();
      maybeFail();

      // asOf is pinned by the cursor so every page of a feed sees the same data.
      const decoded = cursor ? decodeCursor(cursor) : null;
      const asOf = decoded ? decoded.asOf : now().toISOString();

      const sorted = sortedVisible(asOf);
      const filtered =
        category === 'all' ? sorted : sorted.filter((n) => n.category === category);

      let startIndex = 0;
      if (decoded) {
        const cursorKey: OrderKey = {
          isExpired: decoded.g === 1,
          publishedAt: decoded.p,
          id: decoded.id,
        };
        const after = filtered.findIndex((n) => compareNotices(n, cursorKey) > 0);
        startIndex = after === -1 ? filtered.length : after;
      }

      const items = filtered.slice(startIndex, startIndex + pageSize);
      const hasMore = startIndex + items.length < filtered.length;
      const last = items[items.length - 1];
      const nextCursor =
        hasMore && last
          ? encodeCursor({
              v: 1,
              asOf,
              g: last.isExpired ? 1 : 0,
              p: last.publishedAt,
              id: last.id,
            })
          : null;

      return { items, nextCursor, total: filtered.length };
    },

    async getNotice(id): Promise<Notice> {
      await delay();
      maybeFail();

      const asOf = now().toISOString();
      const asOfMs = Date.parse(asOf);
      const dto = data.find((n) => n.id === id);
      // Unknown id, or published in the future (not yet visible) → not found.
      if (!dto || Date.parse(dto.published_at) > asOfMs) {
        throw new NotFoundError();
      }
      return toNotice(dto, asOf);
    },

    async listNoticeRefs(): Promise<NoticeRef[]> {
      await delay(); // delay only — refs never inject failures (badges stay reliable)
      const asOf = now().toISOString();
      return sortedVisible(asOf).map((n) => ({ id: n.id, category: n.category }));
    },
  };
}
