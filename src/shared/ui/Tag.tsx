import { View } from 'react-native';

import type { ColorToken } from '@/shared/theme/tokens';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

type Tone = 'neutral' | 'danger' | 'expired' | 'event' | 'service';

const TONE_CLASS: Record<Tone, { container: string; text: string; icon: ColorToken }> = {
  neutral: { container: 'border-transparent bg-surface-muted', text: 'text-text', icon: 'text' },
  // Category badge tones: the "High priority" badge takes its category's pill colours.
  event: {
    container: 'border-transparent bg-event-pill',
    text: 'text-primary-pressed',
    icon: 'primaryPressed',
  },
  service: {
    container: 'border-transparent bg-service-pill',
    text: 'text-primary-pressed',
    icon: 'primaryPressed',
  },
  // The red badge (emergency, and any expired priority notice): `danger` on a light red fill with a red edge (4.8:1).
  danger: {
    container: 'border-emergency-edge bg-danger-badge',
    text: 'text-danger',
    icon: 'danger',
  },
  // The compact "Expired" label: `expiredText` on `expiredLabel` (4.9:1). No teal on it.
  expired: {
    container: 'border-transparent bg-expired-label',
    text: 'text-expired-text',
    icon: 'expiredText',
  },
};

export interface TagProps {
  label: string;
  tone?: Tone;
  /** Optional leading icon (decorative; the label carries the meaning). */
  icon?: IconName;
  className?: string;
}

/**
 * Small pill label ("High priority", "Expired", a category). The label carries the meaning;
 * the icon is decoration, so state is never colour alone (a11y). It wraps rather than
 * truncating at large text sizes.
 */
export function Tag({ label, tone = 'neutral', icon, className }: TagProps) {
  const styles = TONE_CLASS[tone];
  return (
    <View
      className={[
        'flex-row items-center gap-1 self-start rounded-full border px-2.5 py-1',
        styles.container,
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {icon ? <Icon name={icon} size={14} color={styles.icon} /> : null}
      <AppText variant="caption" className={`shrink font-semibold ${styles.text}`}>
        {label}
      </AppText>
    </View>
  );
}
