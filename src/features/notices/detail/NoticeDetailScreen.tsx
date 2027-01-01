import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { ScrollView, View } from 'react-native';

import { useUserId } from '@/features/auth/state/sessionStore';
import { categoryLabel } from '@/features/notices/model/categories';
import { useReadStore } from '@/features/notices/state/readStore';
import { isApiError } from '@/shared/errors/errors';
import { AppText } from '@/shared/ui/AppText';
import { Button } from '@/shared/ui/Button';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Screen } from '@/shared/ui/Screen';
import { Skeleton } from '@/shared/ui/Skeleton';
import { Tag } from '@/shared/ui/Tag';
import { formatDate } from '@/shared/utils/formatDate';

import { NoticeImage } from './components/NoticeImage';
import { useNotice } from './hooks/useNotice';

/** Loading skeleton that mirrors the loaded layout (reserved image box + text lines). */
function DetailSkeleton() {
  return (
    <View accessibilityLabel="Loading notice" accessibilityRole="progressbar">
      <View className="px-gutter pt-2">
        <Skeleton className="aspect-[2/1] w-full rounded-card" />
      </View>
      <View className="gap-3 px-gutter pt-5">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="mt-2 h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </View>
    </View>
  );
}

/**
 * Notice detail (HLD §9.2, §10). Replaces the T1 placeholder.
 *
 * Seeded from the list cache via {@link useNotice}, so opening from the list is instant;
 * a cold deep link gets real loading / NotFound / error states. Marks the notice read
 * once data is available, so the list shows it read immediately on Back.
 */
export function NoticeDetailScreen({ id }: { id: string }) {
  const router = useRouter();
  const userId = useUserId();
  // Destructured so the fields keep stable types across the state branches below
  // (the raw query is a discriminated union that narrows awkwardly with `initialData`).
  const { data: notice, isPending, isError, error, refetch } = useNotice(userId ?? '', id);

  useEffect(() => {
    if (notice && userId) {
      useReadStore.getState().markRead(userId, notice.id);
    }
  }, [notice, userId]);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  // Cache miss, still fetching: skeleton.
  if (isPending) {
    return (
      <Screen padded={false}>
        <DetailSkeleton />
      </Screen>
    );
  }

  if (isError && !notice) {
    const notFound = isApiError(error) && error.kind === 'not-found';
    if (notFound) {
      return (
        <Screen>
          <View className="flex-1 items-center justify-center gap-4 p-8">
            <AppText variant="subtitle" className="text-center">
              This notice isn&apos;t available
            </AppText>
            <Button title="Back" onPress={goBack} className="px-6" />
          </View>
        </Screen>
      );
    }
    return (
      <Screen>
        <ErrorState
          title="Couldn't load this notice"
          message="Check your connection and try again."
          onRetry={() => refetch()}
        />
      </Screen>
    );
  }

  // Past the guards above, the query has resolved with data (a cached hit that failed a
  // background refetch still renders here, keeping the stale copy visible).
  const hasBody = notice.body.trim().length > 0;
  const isHigh = notice.priority === 'high';

  return (
    <Screen padded={false}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerClassName="pb-10">
        {notice.imageUrl ? <NoticeImage url={notice.imageUrl} alt={notice.title} /> : null}

        <View className="gap-3 px-gutter pt-5">
          <AppText variant="subtitle" accessibilityRole="header">
            {notice.title}
          </AppText>

          <View className="flex-row flex-wrap items-center gap-x-3 gap-y-2">
            <AppText variant="meta">
              {notice.department} · {formatDate(notice.publishedAt)}
            </AppText>
            {isHigh ? (
              <Tag
                label="High priority"
                tone={notice.category === 'emergency' ? 'danger' : 'accent'}
                icon="alert-circle"
              />
            ) : null}
            {notice.isExpired ? <Tag label="Expired" tone="muted" /> : null}
            <Tag label={categoryLabel(notice.category)} tone="neutral" />
          </View>

          <View className="mt-2 max-w-measure">
            {hasBody ? (
              <AppText variant="body">{notice.body}</AppText>
            ) : (
              <AppText variant="meta" muted>
                No further details provided.
              </AppText>
            )}
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}
