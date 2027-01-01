import { Image } from 'expo-image';
import { useState } from 'react';
import { View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { motion } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';
import { Icon } from '@/shared/ui/Icon';
import { Skeleton } from '@/shared/ui/Skeleton';

export interface NoticeImageProps {
  /** Remote image URL. Callers must omit this component entirely when it is null. */
  url: string;
  /** Accessible description; defaults to a generic label. */
  alt?: string;
}

/**
 * Notice hero image: an inset card under the header (20 pt gutters, all four corners at 16,
 * the same radius as the list cards), in a reserved 2:1 box (HLD §9.2, §10).
 *
 * The box occupies the same space whether the image is loading, loaded, or failed, so
 * there is no layout jump. While it loads the box shimmers (the shared skeleton pulse, which
 * stops on load or failure and stays still under Reduce Motion). On error it shows a static "Image unavailable" fallback with
 * no retry (expo-image would otherwise loop on a permanently-broken URL like
 * `example.invalid`, e.g. `ntc_0016`).
 */
export function NoticeImage({ url, alt = 'Notice image' }: NoticeImageProps) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const reduceMotion = useReducedMotion();

  return (
    <View className="px-gutter pt-2">
      <View className="aspect-[2/1] w-full overflow-hidden rounded-card bg-surface-muted">
        {failed ? (
          <View
            className="flex-1 items-center justify-center gap-1"
            accessibilityRole="image"
            accessibilityLabel="Image unavailable"
          >
            <Icon name="image-outline" size={28} color="muted" />
            <AppText variant="meta">Image unavailable</AppText>
          </View>
        ) : (
          <>
            <Image
              style={{ flex: 1 }}
              source={{ uri: url }}
              contentFit="cover"
              transition={reduceMotion ? 0 : motion.entrance}
              onLoad={() => setLoaded(true)}
              onError={() => setFailed(true)}
              accessibilityLabel={alt}
              accessible
            />
            {/* Shimmer over the reserved box until the image has loaded. expo-image fades in
              beneath it, so it is removed on load rather than cross-faded. */}
            {loaded ? null : (
              <Skeleton
                testID="image-shimmer"
                pointerEvents="none"
                className="absolute inset-0 rounded-none"
              />
            )}
          </>
        )}
      </View>
    </View>
  );
}
