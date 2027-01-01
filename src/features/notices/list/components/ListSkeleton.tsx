import { View } from 'react-native';

import { shadows } from '@/shared/theme/tokens';
import { Skeleton } from '@/shared/ui/Skeleton';

const ROWS = Array.from({ length: 6 }, (_, i) => i);

/** Six card-shaped placeholders for the initial load, exposed as one "Loading" element. */
export function ListSkeleton() {
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel="Loading notices">
      {ROWS.map((i) => (
        <View
          key={i}
          style={shadows.card}
          className="mx-gutter mb-card-gap gap-2 rounded-card border border-read-edge bg-surface p-card-pad"
        >
          <Skeleton className="h-3 w-1/4" />
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-1/2" />
        </View>
      ))}
    </View>
  );
}
