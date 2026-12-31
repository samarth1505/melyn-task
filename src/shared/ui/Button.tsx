import { Pressable, type PressableProps, View } from 'react-native';

import { AppText } from './AppText';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

const CONTAINER_CLASS: Record<Variant, string> = {
  primary: 'bg-primary',
  secondary: 'bg-surface border border-border',
  ghost: 'bg-transparent',
  danger: 'bg-danger',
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
 * `accessibilityRole="button"`, and dims when disabled/pressed.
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
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      className={[
        'min-h-touch items-center justify-center rounded-md px-4 py-2.5 active:opacity-70',
        CONTAINER_CLASS[variant],
        disabled ? 'opacity-40' : '',
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      <View className="flex-row items-center justify-center">
        <AppText className={`text-base font-semibold ${TEXT_CLASS[variant]}`}>{title}</AppText>
      </View>
    </Pressable>
  );
}
