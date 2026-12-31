/**
 * Domain model for notices. This is the camelCase, UI-facing shape.
 *
 * Dates are kept as ISO-8601 **strings**, not `Date` objects, on purpose: the TanStack
 * Query cache is persisted to AsyncStorage as JSON, and a `Date` would deserialise back
 * to a string after an app restart. Formatting happens in the UI via
 * `@/shared/utils/formatDate`.
 */

/** Concrete notice categories, as stored in the data. */
export type Category = 'emergency' | 'event' | 'service' | 'general';

/** Category filter for the list, including the synthetic "all". */
export type CategoryFilter = 'all' | Category;

/** Notice priority. */
export type Priority = 'high' | 'normal';

/** A single notice, mapped from the DTO and ready for the UI. */
export interface Notice {
  id: string;
  title: string;
  /** May be an empty string (see edge case `ntc_0008`). */
  body: string;
  category: Category;
  priority: Priority;
  department: string;
  /** ISO-8601 instant the notice was published. */
  publishedAt: string;
  /** ISO-8601 expiry instant, or `null` when the notice never expires. */
  expiresAt: string | null;
  /** Remote image URL, or `null` when there is no image. */
  imageUrl: string | null;
  /** Computed by the API against the request's pinned `asOf`. */
  isExpired: boolean;
}

/** One page of a notices feed returned by `listNotices`. */
export interface NoticePage {
  items: Notice[];
  /** Opaque cursor for the next page, or `null` when the feed is exhausted. */
  nextCursor: string | null;
  /** Total number of notices in the (category-filtered) feed. */
  total: number;
}

/** Lightweight reference used for unread badges and mark-all-as-read. */
export interface NoticeRef {
  id: string;
  category: Category;
}
