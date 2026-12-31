import { type InfiniteData, useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';

import { useUserId } from '@/features/auth/state/sessionStore';
import { noticesApi } from '@/features/notices/api';
import type { CategoryFilter, NoticePage } from '@/features/notices/model/types';
import { noticeKeys } from '@/features/notices/state/queryKeys';
import { toast } from '@/shared/ui/toast';

import { flattenPages } from '../lib/feed';
import { EMPTY_FEED_HEALTH, isFeedStale } from '../lib/staleRule';
import { feedHealthKey, useFeedHealthStore } from '../state/feedHealthStore';

const ANONYMOUS = 'anonymous';

/**
 * The notices feed for one category (HLD §7.3–7.4): paging, dedupe, guarded load-more,
 * out-of-band pull-to-refresh, and the stale rule.
 */
export function useNoticesFeed(category: CategoryFilter) {
  const userId = useUserId();
  const queryClient = useQueryClient();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const queryKey = noticeKeys.feed(userId ?? ANONYMOUS, category);
  const healthKey = feedHealthKey(userId ?? ANONYMOUS, category);

  const query = useInfiniteQuery({
    queryKey,
    queryFn: async ({ pageParam }) => {
      try {
        const page = await noticesApi.listNotices({ category, cursor: pageParam });
        useFeedHealthStore.getState().recordSuccess(healthKey);
        return page;
      } catch (error) {
        // A load-more failure alone must not raise the stale banner (it has its own footer).
        const isLoadMore = queryClient.getQueryState(queryKey)?.fetchMeta?.fetchMore != null;
        if (!isLoadMore) useFeedHealthStore.getState().recordFailure(healthKey);
        throw error;
      }
    },
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    enabled: userId !== null,
  });

  const health = useFeedHealthStore((s) => s.byFeed[healthKey] ?? EMPTY_FEED_HEALTH);
  const pages = query.data?.pages;
  const items = useMemo(() => (pages ? flattenPages(pages) : []), [pages]);
  const hasData = pages !== undefined;

  function loadMore() {
    if (query.hasNextPage && !query.isFetchingNextPage && !query.isFetchNextPageError) {
      void query.fetchNextPage();
    }
  }

  /** Footer Retry: bypasses the error guard on purpose. */
  function retryLoadMore() {
    if (!query.isFetchingNextPage) void query.fetchNextPage();
  }

  /** Reload page 1 directly (not `refetch()`, which would re-request every loaded page). */
  async function refresh() {
    if (isRefreshing) return;
    setIsRefreshing(true);
    try {
      const page = await noticesApi.listNotices({ category, cursor: null });
      queryClient.setQueryData<InfiniteData<NoticePage, string | null>>(queryKey, {
        pages: [page],
        pageParams: [null],
      });
      useFeedHealthStore.getState().recordSuccess(healthKey);
    } catch {
      useFeedHealthStore.getState().recordFailure(healthKey);
      toast.error("Couldn't refresh", {
        action: { label: 'Retry', onPress: () => void refresh() },
      });
    } finally {
      setIsRefreshing(false);
    }
  }

  return {
    items,
    total: pages?.[0]?.total ?? 0,
    isInitialLoading: !hasData && query.isFetching,
    isInitialError: !hasData && query.isError,
    isEmpty: hasData && (pages[0]?.total ?? 0) === 0,
    isStale: isFeedStale(hasData, health, query.dataUpdatedAt),
    lastUpdatedAt: query.dataUpdatedAt,
    isRefreshing,
    hasNextPage: query.hasNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
    isLoadMoreError: query.isFetchNextPageError,
    loadMore,
    retryLoadMore,
    retryInitial: () => void query.refetch(),
    refresh,
  };
}
