import { View } from 'react-native';

import { AppText } from './AppText';
import { Button } from './Button';

export interface ErrorStateProps {
  title?: string;
  message?: string;
  retryLabel?: string;
  onRetry?: () => void;
  className?: string;
}

/** Full-screen error with an optional Retry action. */
export function ErrorState({
  title = 'Something went wrong',
  message = 'Please try again.',
  retryLabel = 'Try again',
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <View
      className={['flex-1 items-center justify-center gap-3 p-8', className ?? '']
        .filter(Boolean)
        .join(' ')}
      accessibilityRole="alert"
    >
      <AppText variant="subtitle" className="text-center">
        {title}
      </AppText>
      <AppText variant="meta" className="text-center">
        {message}
      </AppText>
      {onRetry ? <Button title={retryLabel} onPress={onRetry} className="mt-2 px-6" /> : null}
    </View>
  );
}
