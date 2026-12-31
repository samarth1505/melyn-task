import type { Category, Priority } from '@/features/notices/model/types';

/**
 * Raw notice shape as it appears in `notices.json`. Snake_case lives *only* here and in
 * the mapper; everything above the data layer is camelCase (HLD layer rule 3).
 */
export interface NoticeDto {
  id: string;
  title: string;
  body: string;
  category: Category;
  priority: Priority;
  department: string;
  published_at: string;
  expires_at: string | null;
  image_url: string | null;
}

/** Top-level shape of the data file. */
export interface NoticesFile {
  notices: NoticeDto[];
}
