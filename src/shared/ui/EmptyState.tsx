import { View } from 'react-native';

import { AppText } from './AppText';
import { Button } from './Button';
import { Icon, type IconName } from './Icon';

export interface EmptyStateProps {
  title: string;
  message?: string;
  /** Optional call-to-action (e.g. "Show all"). */
  actionLabel?: string;
  onAction?: () => void;
  /** Calm icon above the message. Defaults to an empty tray. */
  icon?: IconName;
  className?: string;
}

/** Centred empty state: a calm icon, one line, one action. No illustrations. */
export function EmptyState({
  title,
  message,
  actionLabel,
  onAction,
  icon = 'file-tray-outline',
  className,
}: EmptyStateProps) {
  return (
    <View
      className={['flex-1 items-center justify-center gap-2 p-8', className ?? '']
        .filter(Boolean)
        .join(' ')}
    >
      <View className="mb-2 h-16 w-16 items-center justify-center rounded-full bg-surface-muted">
        <Icon name={icon} size={28} color="muted" />
      </View>
      <AppText variant="subtitle" className="text-center">
        {title}
      </AppText>
      {message ? (
        <AppText variant="meta" className="text-center">
          {message}
        </AppText>
      ) : null}
      {actionLabel && onAction ? (
        <Button title={actionLabel} variant="secondary" onPress={onAction} className="mt-3" />
      ) : null}
    </View>
  );
}
