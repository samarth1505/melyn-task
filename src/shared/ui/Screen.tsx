import type { ReactNode } from 'react';
import { View } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

export interface ScreenProps {
  children: ReactNode;
  /** Add default gutters (20) and vertical padding. Default true. */
  padded?: boolean;
  /** Safe-area edges to inset. Default bottom (the stack header handles the top). */
  edges?: readonly Edge[];
  className?: string;
}

/**
 * Standard screen container: fills the viewport, applies the warm background colour and
 * safe-area insets, and optional padding.
 */
export function Screen({ children, padded = true, edges = ['bottom'], className }: ScreenProps) {
  return (
    <SafeAreaView edges={edges} className="flex-1 bg-bg">
      <View
        className={['flex-1', padded ? 'px-gutter py-4' : '', className ?? '']
          .filter(Boolean)
          .join(' ')}
      >
        {children}
      </View>
    </SafeAreaView>
  );
}
