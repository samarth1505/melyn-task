import { View } from 'react-native';

import { AppText } from '@/shared/ui/AppText';

import { formatBadgeCount } from '../lib/unread';

export interface UnreadBadgeProps {
  /** Total unread across all categories. */
  count: number;
}

/**
 * Teal circle with a white number, beside the "Notices" title (CR-002 §3.4). Hidden at 0,
 * "99+" above 99. The number is always visible, so it is never colour-only.
 */
export function UnreadBadge({ count }: UnreadBadgeProps) {
  const text = formatBadgeCount(count);
  if (!text) return null;
  return (
    <View
      accessible
      accessibilityLabel={`${count} unread ${count === 1 ? 'notice' : 'notices'}`}
      className="h-7 min-w-7 items-center justify-center rounded-full bg-primary px-2"
    >
      <AppText variant="caption" className="text-on-primary font-bold">
        {text}
      </AppText>
    </View>
  );
}
