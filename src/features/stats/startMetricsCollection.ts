import { apiEvents } from '@/shared/events/apiEvents';

import { useMetricsStore } from './state/metricsStore';

let unsubscribe: (() => void) | null = null;

/**
 * Subscribe the metrics store to the API event stream. Idempotent: repeated calls
 * (fast refresh, remounts) keep a single subscription. Returns an unsubscribe function
 * that also allows a later call to subscribe again.
 */
export function startMetricsCollection(): () => void {
  if (!unsubscribe) {
    const off = apiEvents.subscribe((event) => {
      useMetricsStore.getState().record(event.outcome, event.durationMs);
    });
    unsubscribe = () => {
      off();
      unsubscribe = null;
    };
  }
  return unsubscribe;
}
