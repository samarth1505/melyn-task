import { Image } from 'expo-image';
import { useState } from 'react';
import { View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { motion } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';
import { Icon } from '@/shared/ui/Icon';

export interface NoticeImageProps {
  /** Remote image URL. Callers must omit this component entirely when it is null. */
  url: string;
  /** Accessible description; defaults to a generic label. */
  alt?: string;
}

/**
 * Notice hero image: full width at the top of the screen with rounded bottom corners, in a
 * reserved 2:1 box (HLD §9.2, §10).
 *
 * The box occupies the same space whether the image is loading, loaded, or failed, so
 * there is no layout jump. On error it shows a static "Image unavailable" fallback with
 * no retry (expo-image would otherwise loop on a permanently-broken URL like
 * `example.invalid`, e.g. `ntc_0016`).
 */
export function NoticeImage({ url, alt = 'Notice image' }: NoticeImageProps) {
  const [failed, setFailed] = useState(false);
  const reduceMotion = useReducedMotion();

  return (
    <View className="aspect-[2/1] w-full overflow-hidden rounded-b-card bg-surface-muted">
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
        // The reserved `bg-surface-muted` box is the soft loading placeholder; expo-image
        // fades in over it (skipped under Reduce Motion) once loaded.
        <Image
          style={{ flex: 1 }}
          source={{ uri: url }}
          contentFit="cover"
          transition={reduceMotion ? 0 : motion.entrance}
          onError={() => setFailed(true)}
          accessibilityLabel={alt}
          accessible
        />
      )}
    </View>
  );
}
