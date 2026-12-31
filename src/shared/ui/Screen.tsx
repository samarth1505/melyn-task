import type { ReactNode } from 'react';
import { View } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

export interface ScreenProps {
  children: ReactNode;
  /** Add default horizontal/vertical padding. Default true. */
  padded?: boolean;
  /** Safe-area edges to inset. Default top/bottom (header handles the top on stacks). */
  edges?: readonly Edge[];
  className?: string;
}

/**
 * Standard screen container: fills the viewport, applies the background colour and
 * safe-area insets, and optional padding.
 */
export function Screen({
  children,
  padded = true,
  edges = ['bottom'],
  className,
}: ScreenProps) {
  return (
    <SafeAreaView edges={edges} className="flex-1 bg-bg">
      <View className={['flex-1', padded ? 'px-4 py-3' : '', className ?? ''].filter(Boolean).join(' ')}>
        {children}
      </View>
    </SafeAreaView>
  );
}
