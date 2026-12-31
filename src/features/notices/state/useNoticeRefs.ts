import { useQuery } from '@tanstack/react-query';

import { noticesApi } from '@/features/notices/api';
import { useUserId } from '@/features/auth/state/sessionStore';

import { noticeKeys } from './queryKeys';

/**
 * All visible notice refs for the signed-in user. Powers unread badges and mark-all.
 * `listNoticeRefs` never fails and is persisted, so this keeps working offline.
 */
export function useNoticeRefs() {
  const userId = useUserId();
  return useQuery({
    queryKey: userId ? noticeKeys.refs(userId) : ['notice-refs', 'anonymous'],
    queryFn: () => noticesApi.listNoticeRefs(),
    enabled: userId !== null,
  });
}
