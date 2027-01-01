import { View } from 'react-native';

import type { Category } from '@/features/notices/model/types';
import { categoryLabel } from '@/features/notices/model/categories';
import type { ColorToken } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';
import { Icon, type IconName } from '@/shared/ui/Icon';

interface PillStyle {
  icon: IconName;
  container: string;
  text: string;
  iconColor: ColorToken;
}

/** Category icon (Ionicons outline) and pill colours. Label + icon, never colour alone. */
const CATEGORY_PILL: Record<Category, PillStyle> = {
  event: {
    icon: 'calendar-outline',
    container: 'border-transparent bg-service-pill',
    text: 'text-primary-pressed',
    iconColor: 'primaryPressed',
  },
  service: {
    icon: 'build-outline',
    container: 'border-transparent bg-service-pill',
    text: 'text-primary-pressed',
    iconColor: 'primaryPressed',
  },
  emergency: {
    icon: 'warning-outline',
    container: 'border-transparent bg-danger-badge',
    text: 'text-danger',
    iconColor: 'danger',
  },
  general: {
    icon: 'archive-outline',
    container: 'border-border bg-surface',
    text: 'text-muted',
    iconColor: 'muted',
  },
};

/** On an expired card every category is a neutral outline pill (no teal on that surface). */
const EXPIRED_PILL: Pick<PillStyle, 'container' | 'text' | 'iconColor'> = {
  container: 'border-border bg-surface',
  text: 'text-expired-text',
  iconColor: 'expiredText',
};

export interface CategoryPillProps {
  category: Category;
  expired?: boolean;
}

/** The category icon + label at the top-left of a card. Decorative icon; the label speaks. */
export function CategoryPill({ category, expired = false }: CategoryPillProps) {
  const base = CATEGORY_PILL[category];
  const style = expired ? { ...base, ...EXPIRED_PILL } : base;
  return (
    <View
      className={`flex-row items-center gap-1.5 self-start rounded-full border px-2.5 py-1 ${style.container}`}
    >
      <Icon name={base.icon} size={16} color={style.iconColor} />
      <AppText variant="caption" className={`shrink font-semibold ${style.text}`}>
        {categoryLabel(category)}
      </AppText>
    </View>
  );
}
