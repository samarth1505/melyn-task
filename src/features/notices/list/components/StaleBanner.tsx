import { View } from 'react-native';

import { AppText } from '@/shared/ui/AppText';
import { Button } from '@/shared/ui/Button';

import { formatUpdatedAt } from '../lib/formatUpdatedAt';

export interface StaleBannerProps {
  lastUpdatedAt: number;
  onRetry: () => void;
}

/** Shown above the list while the feed's last request failed (PRD F4). */
export function StaleBanner({ lastUpdatedAt, onRetry }: StaleBannerProps) {
  return (
    <View
      accessibilityRole="alert"
      className="mx-4 mb-2 flex-row items-center gap-3 rounded-md border border-accent bg-accent/15 p-3"
    >
      <AppText variant="meta" className="flex-1 text-text">
        {`Showing saved notices. Last updated ${formatUpdatedAt(lastUpdatedAt)}. May be out of date.`}
      </AppText>
      <Button title="Retry" variant="secondary" onPress={onRetry} />
    </View>
  );
}
