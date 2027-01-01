import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

import { colors, type ColorToken } from '@/shared/theme/tokens';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export interface IconProps {
  name: IconName;
  size?: number;
  /** A colour token, never a literal. */
  color?: ColorToken;
}

/**
 * Decorative icon (Ionicons). Hidden from screen readers: the meaning is always carried
 * by adjacent text or the parent's accessibility label, never by the glyph alone.
 */
export function Icon({ name, size = 20, color = 'text' }: IconProps) {
  return (
    <Ionicons
      name={name}
      size={size}
      color={colors[color]}
      accessibilityElementsHidden
      importantForAccessibility="no"
    />
  );
}
