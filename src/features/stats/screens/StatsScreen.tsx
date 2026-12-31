import { Switch, View } from 'react-native';

import { useDevSettingsStore, useFailuresEnabled } from '@/shared/config/devSettingsStore';
import { AppText } from '@/shared/ui/AppText';
import { Screen } from '@/shared/ui/Screen';

/**
 * Placeholder stats screen. T4 replaces this with live metrics, a reset action and the
 * hidden trigger-test-error affordance. For now it exposes only the "Simulate failures"
 * switch so failure behaviour can be toggled while building the other tasks.
 */
export function StatsScreen() {
  const failuresEnabled = useFailuresEnabled();
  return (
    <Screen>
      <View className="gap-4">
        <AppText variant="title">Stats</AppText>
        <View className="flex-row items-center justify-between rounded-md border border-border bg-surface p-4">
          <View className="flex-1 pr-4">
            <AppText variant="subtitle">Simulate failures</AppText>
            <AppText variant="meta">Injects ~1-in-5 failures on list and detail requests.</AppText>
          </View>
          <Switch
            value={failuresEnabled}
            onValueChange={(v) => useDevSettingsStore.getState().setFailuresEnabled(v)}
            accessibilityLabel="Simulate failures"
          />
        </View>
        <AppText variant="meta">Placeholder stats (T4 adds live metrics).</AppText>
      </View>
    </Screen>
  );
}
