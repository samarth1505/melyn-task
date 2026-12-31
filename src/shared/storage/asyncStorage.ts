import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage, type StateStorage } from 'zustand/middleware';

/** Raw AsyncStorage instance (also used directly by the TanStack persister). */
export { AsyncStorage };

/**
 * Zustand `StateStorage` backed by AsyncStorage. AsyncStorage already matches the
 * async get/set/remove contract, so this is a straight re-export typed for zustand.
 */
export const asyncStateStorage: StateStorage = AsyncStorage;

/** `createJSONStorage` factory for zustand `persist` on top of AsyncStorage. */
export function asyncJSONStorage() {
  return createJSONStorage(() => asyncStateStorage);
}
