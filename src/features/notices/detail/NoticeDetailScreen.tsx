import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { View } from 'react-native';

import { useUserId } from '@/features/auth/state/sessionStore';
// eslint-disable-next-line no-restricted-imports -- T1 placeholder; T3 replaces this with the useNotice hook.
import { noticesApi } from '@/features/notices/api';
import { findCachedNotice } from '@/features/notices/state/findCachedNotice';
import { noticeKeys } from '@/features/notices/state/queryKeys';
import { useReadStore } from '@/features/notices/state/readStore';
import { AppText } from '@/shared/ui/AppText';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Screen } from '@/shared/ui/Screen';
import { Spinner } from '@/shared/ui/Spinner';

/**
 * Placeholder notice detail. T3 replaces this with the full detail layout (tags, image,
 * body, NotFound vs error states). For now it shows the title and marks the notice read,
 * which proves the read-state round-trip between screens.
 */
export function NoticeDetailScreen({ id }: { id: string }) {
  const userId = useUserId();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: userId ? noticeKeys.byId(userId, id) : ['notice', 'anonymous', id],
    queryFn: () => noticesApi.getNotice(id),
    enabled: userId !== null,
    initialData: () => (userId ? findCachedNotice(queryClient, userId, id) : undefined),
  });

  const notice = query.data;

  useEffect(() => {
    if (notice && userId) {
      useReadStore.getState().markRead(userId, notice.id);
    }
  }, [notice, userId]);

  if (query.isPending) {
    return (
      <Screen>
        <Spinner label="Loading notice" />
      </Screen>
    );
  }

  if (query.isError || !notice) {
    return (
      <Screen>
        <ErrorState message="Couldn't load this notice." onRetry={() => query.refetch()} />
      </Screen>
    );
  }

  return (
    <Screen>
      <View className="gap-3">
        <AppText variant="title">{notice.title}</AppText>
        <AppText variant="meta">Placeholder detail (T3 adds the full layout).</AppText>
      </View>
    </Screen>
  );
}
