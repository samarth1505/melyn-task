import type { ErrorBoundaryProps } from 'expo-router';
import { useEffect } from 'react';

import { logger } from '@/shared/logger/logger';

import { ErrorState } from './ErrorState';
import { Screen } from './Screen';

/**
 * Rendered by the `ErrorBoundary` exported from `app/_layout.tsx` for any uncaught render
 * error. Shows friendly copy (never the raw error message) and logs the error. `retry`
 * re-mounts the route subtree (Expo Router).
 */
export function ErrorFallback({ error, retry }: ErrorBoundaryProps) {
  useEffect(() => {
    logger.error('Render error caught by boundary', { name: error.name, message: error.message });
  }, [error]);

  return (
    <Screen>
      <ErrorState
        title="Something went wrong"
        message="The app hit an unexpected problem. Your saved notices are safe. Please try again."
        retryLabel="Try again"
        onRetry={retry}
      />
    </Screen>
  );
}
