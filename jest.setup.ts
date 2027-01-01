/* Global test setup: in-memory mocks for the native storage modules so stores that use
 * `persist` can be imported under Jest without a real device. */

jest.mock('@react-native-async-storage/async-storage', () =>
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- jest.mock factory must use require.
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('expo-secure-store', () => {
  const store = new Map<string, string>();
  return {
    getItemAsync: jest.fn(async (key: string) => (store.has(key) ? store.get(key)! : null)),
    setItemAsync: jest.fn(async (key: string, value: string) => {
      store.set(key, value);
    }),
    deleteItemAsync: jest.fn(async (key: string) => {
      store.delete(key);
    }),
  };
});

// Reanimated's worklets runtime isn't available under Jest: use a small stub (see the file).
jest.mock('react-native-reanimated', () =>
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- jest.mock factory must use require.
  require('./jest.reanimated-mock'),
);

// Bottom sheet: a small stand-in that can be presented and dismissed (see the file).
jest.mock('@gorhom/bottom-sheet', () =>
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- jest.mock factory must use require.
  require('./jest.bottom-sheet-mock'),
);

// Safe-area hooks need a provider; the library ships a stub with zero insets.
jest.mock(
  'react-native-safe-area-context',
  () =>
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- jest.mock factory must use require.
    require('react-native-safe-area-context/jest/mock').default,
);
