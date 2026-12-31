import type {
  CategoryFilter,
  Notice,
  NoticePage,
  NoticeRef,
} from '@/features/notices/model/types';

/**
 * The notices data contract. The app uses the mock implementation; swapping in a real
 * backend means writing `createHttpNoticesApi(): NoticesApi` and changing one line in
 * `api/index.ts`.
 */
export interface NoticesApi {
  /** One keyset page of a (optionally category-filtered) feed. */
  listNotices(params: { category: CategoryFilter; cursor: string | null }): Promise<NoticePage>;
  /** A single notice by id. Throws `NotFoundError` if missing or future-dated. */
  getNotice(id: string): Promise<Notice>;
  /** All visible notices as lightweight refs. Powers badges + mark-all; never fails. */
  listNoticeRefs(): Promise<NoticeRef[]>;
}
