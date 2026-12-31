import type { ApiErrorKind } from '@/shared/errors/errors';

import { Emitter } from './emitter';

/** The three instrumented API operations. */
export type ApiOp = 'listNotices' | 'getNotice' | 'listNoticeRefs';

/**
 * One instrumented API call. Emitted by `withInstrumentation` after every call,
 * success or failure. Deliberately carries no PII — only the category and whether a
 * cursor was present.
 */
export interface ApiEvent {
  op: ApiOp;
  durationMs: number;
  outcome: 'success' | 'failure';
  /** Present only when `outcome === 'failure'`. */
  errorKind?: ApiErrorKind;
  meta?: {
    category?: string;
    hasCursor?: boolean;
  };
}

/**
 * App-wide stream of API events. The logger (T1) and metricsStore (T4) subscribe.
 * New consumers subscribe here, so the API code never changes for them.
 */
export const apiEvents = new Emitter<ApiEvent>();
