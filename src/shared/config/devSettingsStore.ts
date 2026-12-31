import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { env } from '@/shared/config/env';
import { asyncJSONStorage } from '@/shared/storage/asyncStorage';
import { STORAGE_KEYS } from '@/shared/storage/keys';

interface DevSettingsState {
  /** When true, the mock API injects ~1-in-5 failures on list/detail requests. */
  failuresEnabled: boolean;
  /** True once the persisted value has rehydrated (part of the launch gate). */
  hydrated: boolean;
  setFailuresEnabled: (enabled: boolean) => void;
}

/**
 * Developer settings, persisted to AsyncStorage. The mock API reads `failuresEnabled`
 * at call time via `getState()`, and the Stats screen toggles it.
 */
export const useDevSettingsStore = create<DevSettingsState>()(
  persist(
    (set) => ({
      failuresEnabled: env.mockFailuresEnabled,
      hydrated: false,
      setFailuresEnabled: (enabled) => set({ failuresEnabled: enabled }),
    }),
    {
      name: STORAGE_KEYS.dev,
      storage: asyncJSONStorage(),
      // Only persist the setting itself, not the transient `hydrated` flag.
      partialize: (state) => ({ failuresEnabled: state.failuresEnabled }),
      onRehydrateStorage: () => () => {
        useDevSettingsStore.setState({ hydrated: true });
      },
    },
  ),
);

/** Reactive hook for the failures switch. */
export const useFailuresEnabled = () => useDevSettingsStore((s) => s.failuresEnabled);
