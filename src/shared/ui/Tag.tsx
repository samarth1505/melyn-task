import { View } from 'react-native';

import type { ColorToken } from '@/shared/theme/tokens';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

type Tone = 'neutral' | 'accent' | 'danger' | 'muted';

const TONE_CLASS: Record<Tone, { container: string; text: string; icon: ColorToken }> = {
  neutral: { container: 'bg-surface border-edge', text: 'text-text', icon: 'text' },
  accent: {
    container: 'bg-surface border-priority-edge',
    text: 'text-priority-text',
    icon: 'priorityText',
  },
  danger: { container: 'bg-surface border-emergency-edge', text: 'text-danger', icon: 'danger' },
  muted: { container: 'bg-surface border-edge', text: 'text-muted', icon: 'muted' },
};

export interface TagProps {
  label: string;
  tone?: Tone;
  /** Optional leading icon (decorative; the label carries the meaning). */
  icon?: IconName;
  className?: string;
}

/**
 * Small pill label (e.g. "High priority", "Expired", a category): white with a 1 px edge in
 * the tone of the card it sits on, so it reads on every card tint. Conveys meaning via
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
