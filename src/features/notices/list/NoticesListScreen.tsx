import { useInfiniteQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { FlatList, Pressable } from 'react-native';

import { useUserId } from '@/features/auth/state/sessionStore';
// eslint-disable-next-line no-restricted-imports -- T1 placeholder; T2 replaces this with the useNoticesFeed hook.
import { noticesApi } from '@/features/notices/api';
import { noticeKeys } from '@/features/notices/state/queryKeys';
import { AppText } from '@/shared/ui/AppText';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Screen } from '@/shared/ui/Screen';
import { Spinner } from '@/shared/ui/Spinner';

/**
 * Placeholder notices list. T2 replaces this with the full FlashList feed (filters,
 * badges, stale banner, pagination). For now it shows the titles and taps through to
 * detail, which is enough for T3/T4 to navigate the app.
 *
 * Uses `useInfiniteQuery` so the cache under `feed(userId, 'all')` is `InfiniteData`,
 * matching both the real T2 hook and `findCachedNotice` (which scans `data.pages`).
 */
export function NoticesListScreen() {
  const router = useRouter();
  const userId = useUserId();
  const query = useInfiniteQuery({
    queryKey: userId ? noticeKeys.feed(userId, 'all') : ['notices', 'anonymous', 'all'],
    queryFn: ({ pageParam }) => noticesApi.listNotices({ category: 'all', cursor: pageParam }),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    enabled: userId !== null,
  });

  if (query.isPending) {
    return (
      <Screen>
        <Spinner label="Loading notices" />
      </Screen>
    );
  }

  if (query.isError) {
    return (
      <Screen>
        <ErrorState message="Couldn't load notices." onRetry={() => query.refetch()} />
      </Screen>
    );
  }

  const items = query.data.pages.flatMap((page) => page.items);

  return (
    <Screen padded={false}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        onEndReached={() => {
          if (query.hasNextPage && !query.isFetchingNextPage) query.fetchNextPage();
        }}
        onEndReachedThreshold={0.5}
        contentContainerClassName="p-4 gap-2"
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Notice: ${item.title}`}
            onPress={() => router.push(`/notice/${item.id}`)}
            className="min-h-touch justify-center rounded-md border border-border bg-surface px-4 py-3"
          >
            <AppText variant="subtitle" numberOfLines={2}>
              {item.title}
            </AppText>
          </Pressable>
        )}
      />
    </Screen>
  );
}
