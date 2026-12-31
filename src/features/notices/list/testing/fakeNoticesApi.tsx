import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';

import type { NoticesApi } from '@/features/notices/api/NoticesApi';
import type {
  Category,
  CategoryFilter,
  Notice,
  NoticePage,
  NoticeRef,
} from '@/features/notices/model/types';
import { useSessionStore } from '@/features/auth/state/sessionStore';
import { NetworkError } from '@/shared/errors/errors';

export const TEST_USER = 'user-a';

const CATEGORIES: Category[] = ['emergency', 'event', 'service', 'general'];

/** `count` notices ids `ntc_0001…`, categories cycling emergency → general. */
export function makeNotices(count: number, overrides: Partial<Notice> = {}): Notice[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `ntc_${String(i + 1).padStart(4, '0')}`,
    title: `Notice ${i + 1}`,
    body: 'Body text',
    category: CATEGORIES[i % CATEGORIES.length]!,
    priority: 'normal' as const,
    department: 'Band Office',
    publishedAt: '2026-12-01T00:00:00Z',
    expiresAt: null,
    imageUrl: null,
    isExpired: false,
    ...overrides,
  }));
}

/** When a request should throw: never, always, or only for pages after the first. */
export type FailMode = 'off' | 'all' | 'after-first-page';

export interface FakeNoticesApi extends NoticesApi {
  failMode: FailMode;
  notices: Notice[];
  /** Every `listNotices` call, in order. */
  calls: { category: CategoryFilter; cursor: string | null }[];
  reset: (notices: Notice[]) => void;
  /** Hold the next `listNotices` resolutions until `release()` (to observe the loading state). */
  hold: () => void;
  release: () => void;
}

/** In-memory `NoticesApi`: 10 per page, cursor = offset, switchable failures. */
export function createFakeNoticesApi(notices: Notice[] = [], pageSize = 10): FakeNoticesApi {
  let gate: Promise<void> | null = null;
  let openGate: () => void = () => {};
  const api: FakeNoticesApi = {
    failMode: 'off',
    notices,
    calls: [],
    reset(next) {
      api.notices = next;
      api.failMode = 'off';
      api.calls = [];
      gate = null;
    },
    hold() {
      gate = new Promise((resolve) => {
        openGate = () => {
          gate = null;
          resolve();
        };
      });
    },
    release() {
      openGate();
    },
    async listNotices({ category, cursor }) {
      api.calls.push({ category, cursor });
      if (gate) await gate;
      if (api.failMode === 'all' || (api.failMode === 'after-first-page' && cursor !== null)) {
        throw new NetworkError();
      }
      const matching = api.notices.filter((n) => category === 'all' || n.category === category);
      const offset = cursor === null ? 0 : Number(cursor);
      const items = matching.slice(offset, offset + pageSize);
      const next = offset + pageSize;
      const page: NoticePage = {
        items,
        nextCursor: next < matching.length ? String(next) : null,
        total: matching.length,
      };
      return page;
    },
    async getNotice(id) {
      const found = api.notices.find((n) => n.id === id);
      if (!found) throw new NetworkError();
      return found;
    },
    async listNoticeRefs(): Promise<NoticeRef[]> {
      return api.notices.map((n) => ({ id: n.id, category: n.category }));
    },
  };
  return api;
}

/** Shared instance that tests wire in with `jest.mock('@/features/notices/api', …)`. */
export const fakeApi = createFakeNoticesApi();

export function signInTestUser() {
  useSessionStore.setState({
    session: { userId: TEST_USER, phoneLast4: '0123', signedInAt: '2026-12-31T00:00:00Z' },
  });
}

export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { networkMode: 'always', retry: false, staleTime: 30_000, gcTime: Infinity },
    },
  });
}

export function createWrapper(client: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  };
}

/** Make `Date.now()` strictly increasing so success/failure ordering is deterministic. */
export function useTickingClock(spy: typeof jest.spyOn = jest.spyOn) {
  let now = 1_800_000_000_000;
  return spy(Date, 'now').mockImplementation(() => (now += 1_000));
}
