import type { CategoryFilter } from '@/features/notices/model/types';

/**
 * Query key factory. `userId` is part of every key so cached notices are isolated per
 * user (PRD F6) without separate storage files.
 *
 * The persister only keeps queries whose first key segment starts with `notice`
 * (covers `notices`, `notice`, `notice-refs`).
 */
export const noticeKeys = {
  /** Infinite feed for a user + category filter. */
  feed: (userId: string, category: CategoryFilter) => ['notices', userId, category] as const,
  /** A single notice by id for a user. */
  byId: (userId: string, id: string) => ['notice', userId, id] as const,
  /** The refs list (badges + mark-all) for a user. */
  refs: (userId: string) => ['notice-refs', userId] as const,
};

/** Whether a query key belongs to the notices domain (used by the persister). */
export function isPersistableNoticeKey(queryKey: readonly unknown[]): boolean {
  const head = queryKey[0];
  return typeof head === 'string' && head.startsWith('notice');
}
