import type { Notice } from '@/features/notices/model/types';

import type { NoticeDto } from './dto';

/**
 * Map a raw DTO to a domain {@link Notice}.
 *
 * `isExpired` is computed against the request's pinned `asOf` (an ISO string), not the
 * live clock, so a feed's expiry state is stable across its pages. A notice with no
 * `expires_at` never expires.
 *
 * Comparison is numeric (epoch ms), because the data uses second precision (`...:00Z`)
 * while `Date#toISOString` adds milliseconds (`...:00.000Z`); lexical comparison would
 * mis-handle exact boundaries.
 */
export function toNotice(dto: NoticeDto, asOf: string): Notice {
  const asOfMs = Date.parse(asOf);
  return {
    id: dto.id,
    title: dto.title,
    body: dto.body,
    category: dto.category,
    priority: dto.priority,
    department: dto.department,
    publishedAt: dto.published_at,
    expiresAt: dto.expires_at,
    imageUrl: dto.image_url,
    isExpired: dto.expires_at !== null && Date.parse(dto.expires_at) < asOfMs,
  };
}
