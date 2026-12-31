import { apiEvents, type ApiOp } from '@/shared/events/apiEvents';
import { isApiError } from '@/shared/errors/errors';

import type { NoticesApi } from './NoticesApi';

/**
 * Wrap a {@link NoticesApi} so every call emits an {@link ApiEvent} on `apiEvents`
 * (duration, outcome, error kind, and non-PII meta). The logger and metricsStore
 * subscribe; the wrapped implementation never changes for new consumers.
 */
export function withInstrumentation(api: NoticesApi): NoticesApi {
  async function run<T>(
    op: ApiOp,
    meta: { category?: string; hasCursor?: boolean } | undefined,
    fn: () => Promise<T>,
  ): Promise<T> {
    const start = Date.now();
    try {
      const result = await fn();
      apiEvents.emit({ op, durationMs: Date.now() - start, outcome: 'success', meta });
      return result;
    } catch (error) {
      apiEvents.emit({
        op,
        durationMs: Date.now() - start,
        outcome: 'failure',
        errorKind: isApiError(error) ? error.kind : undefined,
        meta,
      });
      throw error;
    }
  }

  return {
    listNotices: (params) =>
      run('listNotices', { category: params.category, hasCursor: params.cursor !== null }, () =>
        api.listNotices(params),
      ),
    getNotice: (id) => run('getNotice', undefined, () => api.getNotice(id)),
    listNoticeRefs: () => run('listNoticeRefs', undefined, () => api.listNoticeRefs()),
  };
}
