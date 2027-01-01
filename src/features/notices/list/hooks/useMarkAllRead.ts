import { useUserId } from '@/features/auth/state/sessionStore';
import type { CategoryFilter } from '@/features/notices/model/types';
import { useReadStore } from '@/features/notices/state/readStore';
import { useNoticeRefs } from '@/features/notices/state/useNoticeRefs';
import { toast } from '@/shared/ui/toast';

import { idsInCategory } from '../lib/unread';

import { useUnreadCounts } from './useUnreadCounts';

/**
 * Mark every notice in `category` read (including pages not loaded yet), with an Undo
 * that restores only what this action changed (HLD §7.7).
 */
export function useMarkAllRead(category: CategoryFilter) {
  const userId = useUserId();
  const { data: refs } = useNoticeRefs();
  const unreadCount = useUnreadCounts()[category];

  function markAllRead() {
    if (!userId || !refs) return;
    const { markManyRead, unmarkMany } = useReadStore.getState();
    const newlyMarked = markManyRead(userId, idsInCategory(refs, category));
    if (newlyMarked.length === 0) return;
    toast.success(`${newlyMarked.length} marked as read`, {
      action: { label: 'Undo', onPress: () => unmarkMany(userId, newlyMarked) },
    });
  }

  return { unreadCount, markAllRead };
}
