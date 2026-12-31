/**
 * Typed access to `EXPO_PUBLIC_*` environment variables. These are inlined by Metro at
 * build time, so they must be referenced by their full static name.
 */

function parseBool(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined || value === '') return fallback;
  return value.toLowerCase() === 'true' || value === '1';
}

export const env = {
  /** Initial value for `useDevSettingsStore.failuresEnabled`. Defaults to `true`. */
  mockFailuresEnabled: parseBool(process.env.EXPO_PUBLIC_MOCK_FAILURES_ENABLED, true),
} as const;
