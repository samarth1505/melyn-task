import { View, type PressableProps } from 'react-native';

import { AppText } from './AppText';
import { PressableScale } from './PressableScale';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

const CONTAINER_CLASS: Record<Variant, string> = {
  primary: 'bg-primary active:bg-primary-pressed',
  // White with a 1 px edge so it stands off the warm page (surface-muted nearly vanishes on it).
  secondary: 'border border-edge bg-surface active:bg-surface-muted',
  ghost: 'bg-transparent active:bg-primary-soft',
  danger: 'bg-danger active:bg-danger-pressed',
};

const TEXT_CLASS: Record<Variant, string> = {
  primary: 'text-on-primary',
  secondary: 'text-text',
  ghost: 'text-primary',
  danger: 'text-on-primary',
};

export interface ButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  title: string;
  variant?: Variant;
  /** Accessible label; defaults to `title`. */
  accessibilityLabel?: string;
  className?: string;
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
  ...rest
}: ButtonProps) {
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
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
