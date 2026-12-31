import type { Category, CategoryFilter } from './types';

/**
 * Display order for category filter chips. "all" leads, then categories by urgency.
 */
export const CATEGORY_FILTER_ORDER: readonly CategoryFilter[] = [
  'all',
  'emergency',
  'event',
  'service',
  'general',
] as const;

/** The concrete categories (no "all"), in the same order. */
export const CATEGORY_ORDER: readonly Category[] = [
  'emergency',
  'event',
  'service',
  'general',
] as const;

/** Human-readable labels for each filter value. */
export const CATEGORY_LABELS: Record<CategoryFilter, string> = {
  all: 'All',
  emergency: 'Emergency',
  event: 'Event',
  service: 'Service',
  general: 'General',
};

/** Label for a single concrete category (used in row a11y labels, detail header). */
export function categoryLabel(category: Category): string {
  return CATEGORY_LABELS[category];
}
