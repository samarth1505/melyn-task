import { create } from 'zustand';

interface MetricsState {
  requestCount: number;
  failureCount: number;
  totalLatencyMs: number;
  /** Epoch ms of the last successful API call, or null if none yet this session. */
  lastSuccessAt: number | null;
  record: (outcome: 'success' | 'failure', durationMs: number, at?: number) => void;
  reset: () => void;
}

const INITIAL = {
  requestCount: 0,
  failureCount: 0,
  totalLatencyMs: 0,
  lastSuccessAt: null,
} as const;

/** Session metrics. In memory only (not persisted); fed by `startMetricsCollection`. */
export const useMetricsStore = create<MetricsState>()((set) => ({
  ...INITIAL,
  record: (outcome, durationMs, at = Date.now()) =>
    set((s) => ({
      requestCount: s.requestCount + 1,
      failureCount: s.failureCount + (outcome === 'failure' ? 1 : 0),
      totalLatencyMs: s.totalLatencyMs + durationMs,
      lastSuccessAt: outcome === 'success' ? at : s.lastSuccessAt,
    })),
  reset: () => set({ ...INITIAL }),
}));

/** Failed / total, 0..1. Returns 0 when there are no requests yet. */
export function failureRate(m: Pick<MetricsState, 'requestCount' | 'failureCount'>): number {
  return m.requestCount === 0 ? 0 : m.failureCount / m.requestCount;
}

/** Mean latency in ms. Returns 0 when there are no requests yet. */
export function avgLatencyMs(m: Pick<MetricsState, 'requestCount' | 'totalLatencyMs'>): number {
  return m.requestCount === 0 ? 0 : m.totalLatencyMs / m.requestCount;
}

/** Reactive derived values. Select primitives only, so the screen re-renders minimally. */
export const useFailureRate = () => useMetricsStore((s) => failureRate(s));
export const useAvgLatencyMs = () => useMetricsStore((s) => avgLatencyMs(s));
