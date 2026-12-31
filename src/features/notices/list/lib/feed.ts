import type { Notice, NoticePage } from '@/features/notices/model/types';

/** Flatten pages into one list, dropping repeated ids (defensive guard). */
export function flattenPages(pages: readonly NoticePage[]): Notice[] {
  const seen = new Set<string>();
  const items: Notice[] = [];
  for (const page of pages) {
    for (const item of page.items) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      items.push(item);
    }
  }
  return items;
}
