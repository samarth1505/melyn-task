import type { CategoryFilter, NoticeRef } from '@/features/notices/model/types';

export type UnreadCounts = Record<CategoryFilter, number>;

export const ZERO_UNREAD: UnreadCounts = { all: 0, emergency: 0, event: 0, service: 0, general: 0 };

/** Unread = refs minus the user's read map, grouped by category (`all` = total). */
export function computeUnreadCounts(
  refs: readonly NoticeRef[],
  readMap: Readonly<Record<string, number>> | undefined,
): UnreadCounts {
  const counts: UnreadCounts = { ...ZERO_UNREAD };
  for (const ref of refs) {
    if (readMap?.[ref.id] !== undefined) continue;
    counts.all += 1;
    counts[ref.category] += 1;
  }
  return counts;
}

/** Ids of every notice in a category filter (`all` = every ref), loaded or not. */
export function idsInCategory(refs: readonly NoticeRef[], category: CategoryFilter): string[] {
  return refs.filter((ref) => category === 'all' || ref.category === category).map((r) => r.id);
}

const BADGE_CAP = 99;

/** Badge text: hidden (`null`) at 0, capped at "99+". */
export function formatBadgeCount(count: number): string | null {
  if (count <= 0) return null;
  return count > BADGE_CAP ? `${BADGE_CAP}+` : String(count);
}
