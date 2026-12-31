import type { ErrorBoundaryProps } from 'expo-router';

import { Screen } from './Screen';
import { ErrorState } from './ErrorState';

/**
 * Placeholder error-boundary fallback. T4 owns this file and will refine the copy.
 *
 * Rendered by the `ErrorBoundary` exported from `app/_layout.tsx`. `retry` re-mounts the
 * route subtree (Expo Router).
 */
export function ErrorFallback({ error, retry }: ErrorBoundaryProps) {
  return (
    <Screen>
      <ErrorState
        title="Something went wrong"
        message={error.message || 'An unexpected error occurred.'}
        retryLabel="Try again"
        onRetry={retry}
      />
    </Screen>
  );
}
