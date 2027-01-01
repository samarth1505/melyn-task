import type { Category } from '@/features/notices/model/types';

import { Tag } from './Tag';

/**
 * The "High priority" badge (alert icon + label). It wears its category's badge colours
 * (event green, service teal, general neutral); emergency is red, and **on an expired notice
 * it turns red** like the emergency badge. The label and icon carry the meaning, not colour.
 */
export function PriorityBadge({ category, expired }: { category: Category; expired: boolean }) {
  let tone: 'danger' | 'event' | 'service' | 'neutral' = 'neutral';
  if (expired || category === 'emergency') tone = 'danger';
  else if (category === 'event') tone = 'event';
  else if (category === 'service') tone = 'service';
  return <Tag label="High priority" tone={tone} icon="alert-circle-outline" />;
}
