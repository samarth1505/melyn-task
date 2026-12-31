import { useMemo } from 'react';

import { useUserId } from '@/features/auth/state/sessionStore';
import { useNoticeRefs } from '@/features/notices/state/useNoticeRefs';
import { useReadStore } from '@/features/notices/state/readStore';

import { computeUnreadCounts, type UnreadCounts, ZERO_UNREAD } from '../lib/unread';

/** Unread count per category (and `all`), from the full ref list, not just loaded pages. */
export function useUnreadCounts(): UnreadCounts {
  const userId = useUserId();
  const { data: refs } = useNoticeRefs();
  const readMap = useReadStore((s) => (userId ? s.byUser[userId] : undefined));
  return useMemo(() => (refs ? computeUnreadCounts(refs, readMap) : ZERO_UNREAD), [refs, readMap]);
}
