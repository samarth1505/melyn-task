import Constants from 'expo-constants';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Switch, View } from 'react-native';

import { useSessionStore } from '@/features/auth/state/sessionStore';
import { useDevSettingsStore, useFailuresEnabled } from '@/shared/config/devSettingsStore';
import { colors, shadows } from '@/shared/theme/tokens';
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
      className="min-h-touch flex-row items-center justify-between gap-4 py-3"
    >
      <AppText variant="body" className="flex-1">
        {label}
      </AppText>
      <AppText variant="subtitle">{value}</AppText>
    </View>
  );
}

/** Tonal divider between stat rows (no hairline border next to the card shadow). */
function Divider() {
  return <View className="h-px bg-surface-muted" />;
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
      <ScrollView contentContainerClassName="gap-8 pb-8" showsVerticalScrollIndicator={false}>
        <View className="gap-3">
          <View
            style={shadows.card}
            className="rounded-card border border-unread-edge bg-surface px-card-pad"
          >
            <Metric label="Requests" value={String(requestCount)} />
            <Divider />
            <Metric label="Failure rate" value={`${Math.round(failureRate * 100)}%`} />
            <Divider />
            <Metric label="Average latency" value={`${Math.round(avgLatency)} ms`} />
            <Divider />
            <Metric label="Last successful sync" value={lastSync} />
          </View>
          <Button
            title="Reset metrics"
            variant="primary"
            shadow
            onPress={() => useMetricsStore.getState().reset()}
            accessibilityHint="Clears the request, failure and latency counts"
          />
        </View>

        <View className="gap-3">
          <View className="gap-1">
            <AppText variant="subtitle" accessibilityRole="header">
              Developer
            </AppText>
            <AppText variant="meta">Tools for testing the error and offline states.</AppText>
          </View>

          <Pressable
            accessibilityRole="switch"
            accessibilityLabel="Simulate failures"
            accessibilityHint="About 1 in 5 list and detail requests will fail"
            accessibilityState={{ checked: failuresEnabled }}
            onPress={() => useDevSettingsStore.getState().setFailuresEnabled(!failuresEnabled)}
            style={shadows.card}
            className="min-h-touch flex-row items-center justify-between gap-4 rounded-card border border-unread-edge bg-surface p-card-pad"
          >
            <View className="flex-1">
              <AppText variant="body" className="font-semibold">
                Simulate failures
              </AppText>
              <AppText variant="meta">
                When on, ~1 in 5 list/detail requests fail, to exercise the error and offline
                states.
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
              <Switch
                value={failuresEnabled}
                trackColor={{ false: colors.muted, true: colors.primary }}
                thumbColor={colors.surface}
              />
            </View>
          </Pressable>

          <Pressable
            onLongPress={() => setThrowTestError(true)}
            accessibilityLabel={`App version ${APP_VERSION}`}
            style={shadows.card}
            className="min-h-touch justify-center gap-1 rounded-card border border-unread-edge bg-surface p-card-pad"
          >
            <AppText variant="body" className="font-semibold">
              Version {APP_VERSION}
            </AppText>
            <AppText variant="meta">Long-press to trigger a test error.</AppText>
          </Pressable>
        </View>

        {/* Last on the page, apart from everything else so it can't be hit by accident while
            scrolling. Same as before: `signOut` only; read state and the cache are kept. */}
        <View className="border-t border-border pt-6">
          <Button
            title="Log out"
            variant="dangerSoft"
            shadow
            onPress={() => useSessionStore.getState().signOut()}
          />
        </View>
      </ScrollView>
    </Screen>
  );
}
