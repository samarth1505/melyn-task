import { View, type ViewProps } from 'react-native';

export interface SkeletonProps extends ViewProps {
  className?: string;
}

/**
 * A neutral placeholder block for loading states. Hidden from screen readers (the
 * container should expose a single "Loading" label instead).
 */
export function Skeleton({ className, ...rest }: SkeletonProps) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className={['rounded-md bg-surface-muted', className ?? ''].filter(Boolean).join(' ')}
      {...rest}
    />
  );
}
