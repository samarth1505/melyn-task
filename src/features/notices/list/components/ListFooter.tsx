import { View } from 'react-native';

import { AppText } from '@/shared/ui/AppText';
import { Button } from '@/shared/ui/Button';
import { Spinner } from '@/shared/ui/Spinner';

export interface ListFooterProps {
  isFetchingNextPage: boolean;
  isLoadMoreError: boolean;
  hasNextPage: boolean;
  total: number;
  onRetry: () => void;
}

/** Spinner while loading more, an inline error + Retry, or the end-of-list message. */
export function ListFooter({
  isFetchingNextPage,
  isLoadMoreError,
  hasNextPage,
  total,
  onRetry,
}: ListFooterProps) {
  if (isFetchingNextPage) return <Spinner size="small" label="Loading more notices" />;
  if (isLoadMoreError) {
    return (
      <View className="items-center gap-2 p-4" accessibilityRole="alert">
        <AppText variant="meta">Couldn&apos;t load more</AppText>
        <Button title="Retry" variant="secondary" onPress={onRetry} />
      </View>
    );
  }
  if (!hasNextPage) {
    return (
      <View className="items-center p-4">
        <AppText variant="meta">{`You're all caught up · ${total} notices`}</AppText>
      </View>
    );
  }
  return null;
}
