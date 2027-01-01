import { View } from 'react-native';

import { AppText } from '@/shared/ui/AppText';
import { Button } from '@/shared/ui/Button';
import { Icon } from '@/shared/ui/Icon';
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
      <View
        className="mx-gutter mb-card-gap flex-row items-center gap-3 rounded-card bg-danger-soft py-2 pl-4 pr-2"
        accessibilityRole="alert"
      >
        <Icon name="alert-circle-outline" size={20} color="danger" />
        <AppText variant="meta" className="flex-1 text-text">
          Couldn&apos;t load more
        </AppText>
        <Button title="Retry" variant="ghost" onPress={onRetry} className="px-3" />
      </View>
    );
  }
  if (!hasNextPage) {
    return (
      <View className="items-center px-gutter py-6">
        <AppText variant="meta">{`You're all caught up · ${total} notices`}</AppText>
      </View>
    );
  }
  return null;
}
