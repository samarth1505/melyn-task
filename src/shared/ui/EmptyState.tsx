import { View } from 'react-native';

import { AppText } from './AppText';
import { Button } from './Button';

export interface EmptyStateProps {
  title: string;
  message?: string;
  /** Optional call-to-action (e.g. "Show all"). */
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

/** Centred empty-state message with an optional action. */
export function EmptyState({ title, message, actionLabel, onAction, className }: EmptyStateProps) {
  return (
    <View
      className={['flex-1 items-center justify-center gap-2 p-8', className ?? '']
        .filter(Boolean)
        .join(' ')}
    >
      <AppText variant="subtitle" className="text-center">
        {title}
      </AppText>
      {message ? (
        <AppText variant="meta" className="text-center">
          {message}
        </AppText>
      ) : null}
      {actionLabel && onAction ? (
        <Button title={actionLabel} variant="secondary" onPress={onAction} className="mt-2" />
      ) : null}
    </View>
  );
}
