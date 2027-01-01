import { View } from 'react-native';

import { AppText } from './AppText';
import { Button } from './Button';
import { Icon } from './Icon';

export interface ErrorStateProps {
  title?: string;
  message?: string;
  retryLabel?: string;
  onRetry?: () => void;
  className?: string;
}

/** Full-screen error: a calm icon, one line and a Retry action. */
export function ErrorState({
  title = 'Something went wrong',
  message = 'Please try again.',
  retryLabel = 'Try again',
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <View
      className={['flex-1 items-center justify-center gap-2 p-8', className ?? '']
        .filter(Boolean)
        .join(' ')}
      accessibilityRole="alert"
    >
      <View className="mb-2 h-16 w-16 items-center justify-center rounded-full bg-danger-soft">
        <Icon name="alert-circle-outline" size={28} color="danger" />
      </View>
      <AppText variant="subtitle" className="text-center">
        {title}
      </AppText>
      <AppText variant="meta" className="text-center">
        {message}
      </AppText>
      {onRetry ? <Button title={retryLabel} onPress={onRetry} className="mt-3 px-6" /> : null}
    </View>
  );
}
