import * as SecureStore from 'expo-secure-store';
import { createJSONStorage, type StateStorage } from 'zustand/middleware';

/**
 * Zustand `StateStorage` backed by expo-secure-store. SecureStore uses *Async methods
 * and only stores strings, which matches the `StateStorage` contract once adapted.
 *
 * Note: SecureStore keys must be alphanumeric plus `.`, `-`, `_`. Our keys comply.
 */
export const secureStateStorage: StateStorage = {
  getItem: (name) => SecureStore.getItemAsync(name),
  setItem: (name, value) => SecureStore.setItemAsync(name, value),
  removeItem: (name) => SecureStore.deleteItemAsync(name),
};

/** `createJSONStorage` factory for zustand `persist` on top of SecureStore. */
export function secureJSONStorage() {
  return createJSONStorage(() => secureStateStorage);
}
