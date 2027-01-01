import { CATEGORY_LABELS } from '@/features/notices/model/categories';
import type { CategoryFilter } from '@/features/notices/model/types';
import { Button } from '@/shared/ui/Button';

export interface MarkAllReadButtonProps {
  category: CategoryFilter;
  unreadCount: number;
  onPress: () => void;
}

/** Quiet text action beside the summary; disabled when the category has nothing unread. */
export function MarkAllReadButton({ category, unreadCount, onPress }: MarkAllReadButtonProps) {
  const scope = category === 'all' ? 'all' : CATEGORY_LABELS[category];
  return (
    <Button
      title="Mark all as read"
      accessibilityLabel={`Mark ${scope} notices as read`}
      variant="ghost"
      disabled={unreadCount === 0}
      onPress={onPress}
      className="-mr-2 px-2"
    />
  );
}
