import { View } from 'react-native';

import { AppText } from '@/shared/ui/AppText';
import { Button } from '@/shared/ui/Button';
import { Icon } from '@/shared/ui/Icon';
import { formatNoticeDate } from '@/shared/utils/formatDate';

export interface StaleBannerProps {
  lastUpdatedAt: number;
  onRetry: () => void;
}

/** Shown above the list while the feed's last request failed (PRD F4). */
export function StaleBanner({ lastUpdatedAt, onRetry }: StaleBannerProps) {
  return (
    <View
      accessibilityRole="alert"
      className="mx-gutter mb-card-gap flex-row items-center gap-3 rounded-card bg-expired py-2 pl-4 pr-2"
    >
      <Icon name="cloud-offline-outline" size={20} color="expiredText" />
      <AppText variant="meta" className="flex-1 text-expired-text">
        {`Showing saved notices · Updated ${formatNoticeDate(lastUpdatedAt)}. May be out of date.`}
      </AppText>
      <Button title="Retry" variant="ghost" onPress={onRetry} className="px-3" />
    </View>
  );
}
