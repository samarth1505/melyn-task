import { apiEvents, type ApiEvent } from '@/shared/events/apiEvents';

import { startMetricsCollection } from '../startMetricsCollection';
import { avgLatencyMs, failureRate, useMetricsStore } from '../state/metricsStore';

const ok = (durationMs: number): ApiEvent => ({
  op: 'listNotices',
  durationMs,
  outcome: 'success',
});
const fail = (durationMs: number): ApiEvent => ({
  op: 'getNotice',
  durationMs,
  outcome: 'failure',
  errorKind: 'network',
});

describe('metrics collection', () => {
  let stop: () => void;

  beforeEach(() => {
    apiEvents.clear();
    useMetricsStore.getState().reset();
    stop = startMetricsCollection();
  });

  afterEach(() => stop());

  it('starts empty with zero derived values', () => {
    const s = useMetricsStore.getState();
    expect(s).toMatchObject({
      requestCount: 0,
      failureCount: 0,
      totalLatencyMs: 0,
      lastSuccessAt: null,
    });
    expect(failureRate(s)).toBe(0);
    expect(avgLatencyMs(s)).toBe(0);
  });

  it('aggregates counts, latency and failure rate from events', () => {
    apiEvents.emit(ok(400));
    apiEvents.emit(fail(600));
    apiEvents.emit(ok(500));
    apiEvents.emit(ok(500));
    const s = useMetricsStore.getState();
    expect(s.requestCount).toBe(4);
    expect(s.failureCount).toBe(1);
    expect(s.totalLatencyMs).toBe(2000);
    expect(failureRate(s)).toBe(0.25);
    expect(avgLatencyMs(s)).toBe(500);
  });

  it('sets lastSuccessAt on success only', () => {
    jest.useFakeTimers().setSystemTime(1_000);
    apiEvents.emit(ok(10));
    jest.setSystemTime(2_000);
    apiEvents.emit(fail(10));
    expect(useMetricsStore.getState().lastSuccessAt).toBe(1_000);
    jest.useRealTimers();
  });

  it('reset clears everything', () => {
    apiEvents.emit(ok(10));
    apiEvents.emit(fail(10));
    useMetricsStore.getState().reset();
    expect(useMetricsStore.getState()).toMatchObject({
      requestCount: 0,
      failureCount: 0,
      totalLatencyMs: 0,
      lastSuccessAt: null,
    });
  });

  it('is idempotent: repeated starts count each event once', () => {
    const again = startMetricsCollection();
    expect(again).toBe(stop);
    apiEvents.emit(ok(10));
    expect(useMetricsStore.getState().requestCount).toBe(1);
  });

  it('stops counting after unsubscribe and can start again', () => {
    stop();
    apiEvents.emit(ok(10));
    expect(useMetricsStore.getState().requestCount).toBe(0);
    stop = startMetricsCollection();
    apiEvents.emit(ok(10));
    expect(useMetricsStore.getState().requestCount).toBe(1);
  });
});
