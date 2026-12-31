import { ActivityIndicator, View } from 'react-native';

import { colors } from '@/shared/theme/tokens';

export interface SpinnerProps {
  /** Accessible label announced while loading. */
  label?: string;
  size?: 'small' | 'large';
  className?: string;
}

/** Centred activity indicator with an a11y label. */
export function Spinner({ label = 'Loading', size = 'large', className }: SpinnerProps) {
  return (
    <View
      className={['items-center justify-center p-4', className ?? ''].filter(Boolean).join(' ')}
      accessibilityRole="progressbar"
      accessibilityLabel={label}
    >
      <ActivityIndicator size={size} color={colors.primary} />
    </View>
  );
}
