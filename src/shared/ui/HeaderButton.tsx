import type { Ref } from 'react';
import type { View } from 'react-native';

import { Icon, type IconName } from './Icon';
import { PressableScale } from './PressableScale';

export interface HeaderButtonProps {
  icon: IconName;
  /** Spoken label; the glyph itself is decorative. */
  label: string;
  onPress: () => void;
  ref?: Ref<View>;
}

/** Icon-only header action: a 44 pt target with the shared press scale. */
export function HeaderButton({ icon, label, onPress, ref }: HeaderButtonProps) {
  return (
    <PressableScale
      ref={ref}
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="min-h-touch min-w-touch items-center justify-center rounded-full active:bg-primary-soft"
    >
      <Icon name={icon} size={24} color="text" />
    </PressableScale>
  );
}
