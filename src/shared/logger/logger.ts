import { apiEvents } from '@/shared/events/apiEvents';

import { redact } from './redact';

type Level = 'debug' | 'info' | 'warn' | 'error';

const LEVEL_WEIGHT: Record<Level, number> = { debug: 10, info: 20, warn: 30, error: 40 };

/** Running under Jest — stay silent so test output isn't polluted. */
const isTest = typeof process !== 'undefined' && process.env?.JEST_WORKER_ID !== undefined;

/** `__DEV__` is injected by Metro; default to false outside the RN runtime. */
declare const __DEV__: boolean | undefined;
const isDev = typeof __DEV__ !== 'undefined' && __DEV__ === true;

/** debug in dev, warn in production, nothing under Jest. */
const minWeight = isTest ? Number.POSITIVE_INFINITY : isDev ? LEVEL_WEIGHT.debug : LEVEL_WEIGHT.warn;

function emit(level: Level, message: string, fields?: Record<string, unknown>): void {
  if (LEVEL_WEIGHT[level] < minWeight) return;
  const payload = fields ? redact(fields) : undefined;
  const line = `[${level}] ${message}`;
  const sink = level === 'error' ? console.error : level === 'warn' ? console.warn : console.log;
  if (payload) sink(line, payload);
  else sink(line);
}

/** Structured, levelled logger. Fields are redacted before output. */
export const logger = {
  debug: (message: string, fields?: Record<string, unknown>) => emit('debug', message, fields),
  info: (message: string, fields?: Record<string, unknown>) => emit('info', message, fields),
  warn: (message: string, fields?: Record<string, unknown>) => emit('warn', message, fields),
  error: (message: string, fields?: Record<string, unknown>) => emit('error', message, fields),
};

let unsubscribe: (() => void) | null = null;

/**
 * Subscribe the logger to the API event stream. Idempotent — safe to call from
 * `_layout` on every mount / fast-refresh. Each API call is logged with its op,
 * duration and outcome (never PII).
 */
export function initApiLogging(): void {
  if (unsubscribe) return;
  unsubscribe = apiEvents.subscribe((event) => {
    const fields = {
      op: event.op,
      durationMs: event.durationMs,
      outcome: event.outcome,
      ...(event.errorKind ? { errorKind: event.errorKind } : {}),
      ...event.meta,
    };
    if (event.outcome === 'failure') logger.warn('api.call', fields);
    else logger.debug('api.call', fields);
  });
}
