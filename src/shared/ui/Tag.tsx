import { View } from 'react-native';

import { AppText } from './AppText';

type Tone = 'neutral' | 'accent' | 'danger' | 'muted';

const TONE_CLASS: Record<Tone, { container: string; text: string }> = {
  neutral: { container: 'bg-surface', text: 'text-text' },
  accent: { container: 'bg-accent/15', text: 'text-accent' },
  danger: { container: 'bg-danger/15', text: 'text-danger' },
  muted: { container: 'bg-surface', text: 'text-muted' },
};

export interface TagProps {
  label: string;
  tone?: Tone;
  className?: string;
}

/**
 * Small pill label (e.g. "High priority", "Expired", a category). Conveys meaning via
 * text, not colour alone (a11y).
 */
export function Tag({ label, tone = 'neutral', className }: TagProps) {
  const styles = TONE_CLASS[tone];
  return (
    <View
      className={['self-start rounded-full px-2 py-0.5', styles.container, className ?? '']
        .filter(Boolean)
        .join(' ')}
    >
      <AppText variant="caption" className={`font-semibold ${styles.text}`}>
        {label}
      </AppText>
    </View>
  );
}
