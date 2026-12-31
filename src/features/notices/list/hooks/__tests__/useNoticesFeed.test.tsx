import { act, renderHook, waitFor } from '@testing-library/react-native';

import { noticeKeys } from '@/features/notices/state/queryKeys';

import {
  createTestQueryClient,
  createWrapper,
  fakeApi,
  makeNotices,
  signInTestUser,
  TEST_USER,
  useTickingClock,
} from '../../testing/fakeNoticesApi';
import { useFeedHealthStore } from '../../state/feedHealthStore';
import { useNoticesFeed } from '../useNoticesFeed';

jest.mock('@/features/notices/api', () => ({
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- jest.mock factory is hoisted; must use require.
  noticesApi: require('../../testing/fakeNoticesApi').fakeApi,
}));
const mockToastError = jest.fn();
jest.mock('@/shared/ui/toast', () => ({
  toast: { error: (...args: unknown[]) => mockToastError(...args), success: jest.fn() },
}));

async function setup(category: 'all' | 'event' = 'all') {
  const client = createTestQueryClient();
  const hook = await renderHook(() => useNoticesFeed(category), { wrapper: createWrapper(client) });
  return { client, ...hook };
}

describe('useNoticesFeed', () => {
  beforeEach(() => {
    fakeApi.reset(makeNotices(25));
    useFeedHealthStore.setState({ byFeed: {} });
    mockToastError.mockClear();
    signInTestUser();
    useTickingClock();
  });
  afterEach(() => jest.restoreAllMocks());

  it('loads page 1 and then appends the next page', async () => {
    const { result } = await setup();
    await waitFor(() => expect(result.current.items).toHaveLength(10));
    expect(result.current.total).toBe(25);
    expect(result.current.hasNextPage).toBe(true);

    await act(() => result.current.loadMore());
    await waitFor(() => expect(result.current.items).toHaveLength(20));
    expect(new Set(result.current.items.map((n) => n.id)).size).toBe(20);
  });

  it('dedupes ids repeated across pages', async () => {
    const { result, client } = await setup();
    await waitFor(() => expect(result.current.items).toHaveLength(10));
    const page = client.getQueryData<{ pages: { items: unknown[] }[] }>(
      noticeKeys.feed(TEST_USER, 'all'),
    )!.pages[0]!;
    client.setQueryData(noticeKeys.feed(TEST_USER, 'all'), {
      pages: [page, page],
      pageParams: [null, '10'],
    });
    await waitFor(() => expect(result.current.items).toHaveLength(10));
  });

  describe('stale rule', () => {
    it('is not stale after a clean load', async () => {
      const { result } = await setup();
      await waitFor(() => expect(result.current.items).toHaveLength(10));
      expect(result.current.isStale).toBe(false);
    });

    it('goes stale when a refresh fails, keeps the list, and toasts a Retry', async () => {
      const { result } = await setup();
      await waitFor(() => expect(result.current.items).toHaveLength(10));

      fakeApi.failMode = 'all';
      await act(() => result.current.refresh());

      expect(result.current.isStale).toBe(true);
      expect(result.current.items).toHaveLength(10);
      expect(mockToastError).toHaveBeenCalledWith(
        "Couldn't refresh",
        expect.objectContaining({ action: expect.objectContaining({ label: 'Retry' }) }),
      );
    });

    it('clears on the next success and resets paging to page 1', async () => {
      const { result } = await setup();
      await waitFor(() => expect(result.current.items).toHaveLength(10));
      await act(() => result.current.loadMore());
      await waitFor(() => expect(result.current.items).toHaveLength(20));

      fakeApi.failMode = 'all';
      await act(() => result.current.refresh());
      expect(result.current.isStale).toBe(true);

      fakeApi.failMode = 'off';
      await act(() => result.current.refresh());
      expect(result.current.isStale).toBe(false);
      expect(result.current.items).toHaveLength(10);
    });

    it('a load-more failure alone does not raise the banner and keeps items', async () => {
      const { result } = await setup();
      await waitFor(() => expect(result.current.items).toHaveLength(10));

      fakeApi.failMode = 'after-first-page';
      await act(() => result.current.loadMore());
      await waitFor(() => expect(result.current.isLoadMoreError).toBe(true));

      expect(result.current.isStale).toBe(false);
      expect(result.current.items).toHaveLength(10);
    });

    it('does not auto-load more while the load-more error is showing, but Retry does', async () => {
      const { result } = await setup();
      await waitFor(() => expect(result.current.items).toHaveLength(10));
      fakeApi.failMode = 'after-first-page';
      await act(() => result.current.loadMore());
      await waitFor(() => expect(result.current.isLoadMoreError).toBe(true));

      const callsBefore = fakeApi.calls.length;
      await act(() => result.current.loadMore());
      expect(fakeApi.calls).toHaveLength(callsBefore);

      fakeApi.failMode = 'off';
      await act(() => result.current.retryLoadMore());
      await waitFor(() => expect(result.current.items).toHaveLength(20));
      expect(result.current.isLoadMoreError).toBe(false);
    });

    it('with no data and a failure shows the initial error, not the banner', async () => {
      fakeApi.failMode = 'all';
      const { result } = await setup();
      await waitFor(() => expect(result.current.isInitialError).toBe(true));
      expect(result.current.isStale).toBe(false);
      expect(result.current.items).toHaveLength(0);
    });

    it('a persisted feed that fails its launch refetch goes stale', async () => {
      const client = createTestQueryClient();
      const first = await fakeApi.listNotices({ category: 'all', cursor: null });
      client.setQueryData(
        noticeKeys.feed(TEST_USER, 'all'),
        { pages: [first], pageParams: [null] },
        { updatedAt: 1_000 }, // old enough to trigger a refetch on mount
      );
      fakeApi.failMode = 'all';

      const { result } = await renderHook(() => useNoticesFeed('all'), {
        wrapper: createWrapper(client),
      });

      expect(result.current.items).toHaveLength(10); // renders the cache immediately
      await waitFor(() => expect(result.current.isStale).toBe(true));
      expect(result.current.items).toHaveLength(10);
    });
  });
});
