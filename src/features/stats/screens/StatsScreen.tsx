import Constants from 'expo-constants';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Switch, View } from 'react-native';

import { useDevSettingsStore, useFailuresEnabled } from '@/shared/config/devSettingsStore';
import { AppText } from '@/shared/ui/AppText';
import { Button } from '@/shared/ui/Button';
import { Screen } from '@/shared/ui/Screen';
import { formatRelativeTime } from '@/shared/utils/formatDate';

import { useAvgLatencyMs, useFailureRate, useMetricsStore } from '../state/metricsStore';

const APP_VERSION = Constants.expoConfig?.version ?? 'unknown';

/** Re-renders every `intervalMs` so relative times stay current. */
function useNow(intervalMs: number): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

/** Throws during render once `armed`, to prove the error boundary (hidden dev action). */
function TestErrorThrower({ armed }: { armed: boolean }) {
  if (armed) throw new Error('Test error triggered from the Stats screen');
  return null;
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <View
      accessible
      accessibilityLabel={`${label}: ${value}`}
      className="min-h-touch flex-row items-center justify-between gap-4 border-b border-border py-3"
    >
      <AppText variant="body" className="flex-1">
        {label}
      </AppText>
      <AppText variant="subtitle">{value}</AppText>
    </View>
  );
}

/**
 * Session metrics (request count, failure rate, average latency, last successful sync),
 * the "Simulate failures" switch, a reset action and a hidden test-error trigger
 * (long-press the version label).
 */
export function StatsScreen() {
  const requestCount = useMetricsStore((s) => s.requestCount);
  const lastSuccessAt = useMetricsStore((s) => s.lastSuccessAt);
  const failureRate = useFailureRate();
  const avgLatency = useAvgLatencyMs();
  const failuresEnabled = useFailuresEnabled();
  const now = useNow(1000);
  const [throwTestError, setThrowTestError] = useState(false);

  const lastSync = lastSuccessAt === null ? 'Never' : formatRelativeTime(lastSuccessAt, now);

  return (
    <Screen>
      <TestErrorThrower armed={throwTestError} />
      <ScrollView contentContainerClassName="gap-4 pb-6">
        <View>
          <Metric label="Requests" value={String(requestCount)} />
          <Metric label="Failure rate" value={`${Math.round(failureRate * 100)}%`} />
          <Metric label="Average latency" value={`${Math.round(avgLatency)} ms`} />
          <Metric label="Last successful sync" value={lastSync} />
        </View>

        <Pressable
          accessibilityRole="switch"
          accessibilityLabel="Simulate failures"
          accessibilityHint="About 1 in 5 list and detail requests will fail"
          accessibilityState={{ checked: failuresEnabled }}
          onPress={() => useDevSettingsStore.getState().setFailuresEnabled(!failuresEnabled)}
          className="min-h-touch flex-row items-center justify-between gap-4 rounded-md border border-border bg-surface p-4"
        >
          <View className="flex-1">
            <AppText variant="subtitle">Simulate failures</AppText>
            <AppText variant="meta">
              When on, ~1 in 5 list/detail requests fail, to exercise the error and offline states.
            </AppText>
          </View>
          {/* The Pressable above is the accessible "switch"; hide the decorative native
              Switch from screen readers on both platforms (importantForAccessibility is
              Android-only, accessibilityElementsHidden is iOS-only) so it isn't read twice. */}
          <View
            pointerEvents="none"
            importantForAccessibility="no-hide-descendants"
            accessibilityElementsHidden
          >
            <Switch value={failuresEnabled} />
          </View>
        </Pressable>

        <Button
          title="Reset metrics"
          variant="secondary"
          onPress={() => useMetricsStore.getState().reset()}
          accessibilityHint="Clears the request, failure and latency counts"
        />

        <Pressable
          onLongPress={() => setThrowTestError(true)}
          accessibilityLabel={`App version ${APP_VERSION}`}
          className="min-h-touch items-center justify-center"
        >
          <AppText variant="caption">Version {APP_VERSION}</AppText>
        </Pressable>
      </ScrollView>
    </Screen>
  );
}
