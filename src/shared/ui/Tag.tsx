import { View } from 'react-native';

import type { ColorToken } from '@/shared/theme/tokens';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

type Tone = 'neutral' | 'accent' | 'danger' | 'muted';

const TONE_CLASS: Record<Tone, { container: string; text: string; icon: ColorToken }> = {
  neutral: { container: 'bg-surface-muted', text: 'text-text', icon: 'text' },
  accent: { container: 'bg-accent-soft', text: 'text-accent', icon: 'accent' },
  danger: { container: 'bg-danger-soft', text: 'text-danger', icon: 'danger' },
  muted: { container: 'bg-surface-muted', text: 'text-muted', icon: 'muted' },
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
        'flex-row items-center gap-1 self-start rounded-full px-2.5 py-1',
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
