import { View, type PressableProps } from 'react-native';

import { shadows } from '@/shared/theme/tokens';

import { AppText } from './AppText';
import { PressableScale } from './PressableScale';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'dangerSoft';

const CONTAINER_CLASS: Record<Variant, string> = {
  primary: 'bg-primary active:bg-primary-pressed',
  secondary: 'bg-surface-muted active:bg-surface-muted-pressed',
  ghost: 'bg-transparent active:bg-primary-soft',
  danger: 'bg-danger active:bg-danger-pressed',
  // A very light red with red text: a quiet warning (Log out), not an alarm.
  dangerSoft: 'border border-emergency-edge bg-danger-soft active:bg-danger-soft-pressed',
};

const TEXT_CLASS: Record<Variant, string> = {
  primary: 'text-on-primary',
  secondary: 'text-text',
  ghost: 'text-primary',
  danger: 'text-on-primary',
  dangerSoft: 'text-danger',
};

export interface ButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  title: string;
  variant?: Variant;
  /** Accessible label; defaults to `title`. */
  accessibilityLabel?: string;
  className?: string;
  /** Lift the button with the card shadow (Settings actions). */
  shadow?: boolean;
}

/**
 * Primary action button. Meets the 44pt minimum touch target, exposes
 * `accessibilityRole="button"`, and gives press feedback with a slight scale and a tone
 * change (not opacity alone).
 */
export function Button({
  title,
  variant = 'primary',
  disabled,
  accessibilityLabel,
  className,
  shadow,
  ...rest
}: ButtonProps) {
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      style={shadow ? shadows.card : undefined}
      className={[
        'min-h-touch items-center justify-center rounded-input px-5 py-2.5',
        CONTAINER_CLASS[variant],
        disabled ? 'opacity-40' : '',
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      <View className="flex-row items-center justify-center">
        <AppText className={`font-semibold ${TEXT_CLASS[variant]}`}>{title}</AppText>
      </View>
    </PressableScale>
  );
}
