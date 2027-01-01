import type { Category } from '@/features/notices/model/types';

import { Tag } from './Tag';

/**
 * The "High priority" badge (alert icon + label). Emergency notices get the red badge;
 * every other category wears the neutral (general) badge colours; **on an expired notice
 * it looks like the Expired label**. The label and icon carry the meaning, not colour.
 */
export function PriorityBadge({ category, expired }: { category: Category; expired: boolean }) {
  let tone: 'danger' | 'neutral' | 'expired' = 'neutral';
  if (expired) tone = 'expired';
  else if (category === 'emergency') tone = 'danger';
  return <Tag label="High priority" tone={tone} icon="alert-circle-outline" />;
}
