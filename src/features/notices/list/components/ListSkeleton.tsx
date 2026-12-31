import { View } from 'react-native';

import { Skeleton } from '@/shared/ui/Skeleton';

const ROWS = Array.from({ length: 6 }, (_, i) => i);

/** Six placeholder rows for the initial load, exposed as one "Loading" element. */
export function ListSkeleton() {
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel="Loading notices">
      {ROWS.map((i) => (
        <View key={i} className="mx-4 mb-2 gap-2 rounded-md border border-border p-3">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-1/2" />
        </View>
      ))}
    </View>
  );
}
