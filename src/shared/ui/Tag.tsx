import { View } from 'react-native';

import type { ColorToken } from '@/shared/theme/tokens';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

type Tone = 'neutral' | 'accent' | 'danger' | 'muted';

const TONE_CLASS: Record<Tone, { container: string; text: string; icon: ColorToken }> = {
  neutral: { container: 'border-transparent bg-tag-muted', text: 'text-text', icon: 'text' },
  accent: {
    container: 'border-transparent bg-accent-soft',
    text: 'text-priority-text',
    icon: 'priorityText',
  },
  // A shade darker than the red tile, with a slight-red edge, so it reads as a badge.
  danger: { container: 'border-emergency-edge bg-tag-danger', text: 'text-danger', icon: 'danger' },
  muted: { container: 'border-transparent bg-tag-muted', text: 'text-text', icon: 'text' },
};

export interface TagProps {
  label: string;
  tone?: Tone;
  /** Optional leading icon (decorative; the label carries the meaning). */
  icon?: IconName;
  className?: string;
}

/**
 * Small pill label (e.g. "High priority", "Expired", a category). Conveys meaning via
 * text (and optionally an icon), not colour alone (a11y).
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
      <AppText variant="caption" className={`font-semibold ${styles.text}`}>
        {label}
      </AppText>
    </View>
  );
}
