import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { CATEGORY_LABELS } from '@/features/notices/model/categories';
import type { CategoryFilter } from '@/features/notices/model/types';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Screen } from '@/shared/ui/Screen';

import { CategoryChips } from './components/CategoryChips';
import { ListFooter } from './components/ListFooter';
import { ListSkeleton } from './components/ListSkeleton';
import { MarkAllReadButton } from './components/MarkAllReadButton';
import { NoticeRow } from './components/NoticeRow';
import { StaleBanner } from './components/StaleBanner';
import { useMarkAllRead } from './hooks/useMarkAllRead';
import { useNoticesFeed } from './hooks/useNoticesFeed';
import { useUnreadCounts } from './hooks/useUnreadCounts';

/** Notices list (PRD F1, F4, F8). Every state in HLD §9.1 is handled here. */
export function NoticesListScreen() {
  const router = useRouter();
  const [category, setCategory] = useState<CategoryFilter>('all');
  const feed = useNoticesFeed(category);
  const counts = useUnreadCounts();
  const { unreadCount, markAllRead } = useMarkAllRead(category);

  const openNotice = (id: string) => router.push(`/notice/${id}`);

  let body;
  if (feed.isInitialLoading) {
    body = <ListSkeleton />;
  } else if (feed.isInitialError) {
    body = (
      <ErrorState
        title="Couldn't load notices"
        message="Check your connection and try again."
        onRetry={feed.retryInitial}
      />
    );
  } else if (feed.isEmpty) {
    body =
      category === 'all' ? (
        <EmptyState title="No notices yet" message="New notices will appear here." />
      ) : (
        <EmptyState
          title={`No ${CATEGORY_LABELS[category].toLowerCase()} notices`}
          actionLabel="Show all"
          onAction={() => setCategory('all')}
        />
      );
  } else {
    body = (
      <FlashList
        data={feed.items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <NoticeRow notice={item} onPress={openNotice} />}
        onEndReached={feed.loadMore}
        onEndReachedThreshold={0.5}
        refreshing={feed.isRefreshing}
        onRefresh={feed.refresh}
        ListFooterComponent={
          <ListFooter
            isFetchingNextPage={feed.isFetchingNextPage}
            isLoadMoreError={feed.isLoadMoreError}
            hasNextPage={feed.hasNextPage}
            total={feed.total}
            onRetry={feed.retryLoadMore}
          />
        }
      />
    );
  }

  return (
    <Screen padded={false}>
      <View className="gap-1 pt-3">
        <CategoryChips selected={category} counts={counts} onSelect={setCategory} />
        <View className="px-4">
          <MarkAllReadButton category={category} unreadCount={unreadCount} onPress={markAllRead} />
        </View>
      </View>
      {feed.isStale ? (
        <StaleBanner lastUpdatedAt={feed.lastUpdatedAt} onRetry={feed.refresh} />
      ) : null}
      <View className="flex-1">{body}</View>
    </Screen>
  );
}
