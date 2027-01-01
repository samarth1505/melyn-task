import { FlashList } from '@shopify/flash-list';
import { useIsFocused, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, findNodeHandle, RefreshControl, View } from 'react-native';

import { CATEGORY_LABELS } from '@/features/notices/model/categories';
import type { CategoryFilter } from '@/features/notices/model/types';
import { colors } from '@/shared/theme/tokens';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Screen } from '@/shared/ui/Screen';

import { CategoryChips } from './components/CategoryChips';
import { ListFooter } from './components/ListFooter';
import { ListHeader } from './components/ListHeader';
import { ListSkeleton } from './components/ListSkeleton';
import { MoreActionsSheet, type MoreActionsSheetHandle } from './components/MoreActionsSheet';
import { NoticeRow } from './components/NoticeRow';
import { StaleBanner } from './components/StaleBanner';
import { useMarkAllRead } from './hooks/useMarkAllRead';
import { useNoticesFeed } from './hooks/useNoticesFeed';
import { useUnreadCounts } from './hooks/useUnreadCounts';

/** Rows in the first screenful that get the staggered first-load entrance. */
const ENTRANCE_ROWS = 6;
/** How long after the first rows appear the entrance stays armed (covers mount + stagger). */
const ENTRANCE_WINDOW_MS = 1200;

const LIST_CONTENT = { paddingTop: 4, paddingBottom: 16 } as const;

/** Notices list (PRD F1, F4, F8). Every state in HLD §9.1 is handled here. */
export function NoticesListScreen() {
  const router = useRouter();
  const [category, setCategory] = useState<CategoryFilter>('all');
  const feed = useNoticesFeed(category);
  const counts = useUnreadCounts();
  const { unreadCount, markAllRead } = useMarkAllRead(category);
  const isFocused = useIsFocused();
  const sheetRef = useRef<MoreActionsSheetHandle>(null);
  const moreButtonRef = useRef<View>(null);

  // When the sheet closes, screen-reader focus goes back to the three-dot button (CR-002 §4).
  const returnFocusToMoreButton = () => {
    const node = findNodeHandle(moreButtonRef.current);
    if (node) AccessibilityInfo.setAccessibilityFocus(node);
  };
  const markAllAndClose = () => {
    markAllRead();
    sheetRef.current?.dismiss();
  };

  // The entrance plays for the first screenful only (never on pagination, refresh or
  // returning to the list): armed at mount, closed shortly after rows first appear.
  const [entranceArmed, setEntranceArmed] = useState(true);
  const hasItems = feed.items.length > 0;
  useEffect(() => {
    if (!hasItems) return;
    const id = setTimeout(() => setEntranceArmed(false), ENTRANCE_WINDOW_MS);
    return () => clearTimeout(id);
  }, [hasItems]);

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
        renderItem={({ item, index }) => (
          <NoticeRow
            notice={item}
            onPress={openNotice}
            entranceIndex={entranceArmed && index < ENTRANCE_ROWS ? index : undefined}
            holdReadStyle={!isFocused}
          />
        )}
        onEndReached={feed.loadMore}
        onEndReachedThreshold={0.5}
        refreshControl={
          // Teal pull-to-refresh spinner (iOS `tintColor`, Android `colors`).
          <RefreshControl
            refreshing={feed.isRefreshing}
            onRefresh={feed.refresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        contentContainerStyle={LIST_CONTENT}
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
    <Screen padded={false} edges={['top', 'bottom']}>
      <ListHeader
        unreadCount={unreadCount}
        onMoreActions={() => sheetRef.current?.present()}
        moreButtonRef={moreButtonRef}
      />
      <CategoryChips selected={category} counts={counts} onSelect={setCategory} />
      <View className="h-1" />
      {feed.isStale ? (
        <StaleBanner lastUpdatedAt={feed.lastUpdatedAt} onRetry={feed.refresh} />
      ) : null}
      <View className="flex-1">{body}</View>
      <MoreActionsSheet
        ref={sheetRef}
        category={category}
        unreadCount={unreadCount}
        onMarkAllRead={markAllAndClose}
        onDismiss={returnFocusToMoreButton}
      />
    </Screen>
  );
}
