import { Text, type TextProps } from 'react-native';

type Variant = 'title' | 'subtitle' | 'body' | 'meta' | 'caption';

const VARIANT_CLASS: Record<Variant, string> = {
  title: 'text-2xl font-bold text-text',
  subtitle: 'text-lg font-semibold text-text',
  body: 'text-base text-text',
  meta: 'text-sm text-muted',
  caption: 'text-xs text-muted',
};

export interface AppTextProps extends TextProps {
  variant?: Variant;
  /** Visually and semantically de-emphasise (read/expired rows). */
  muted?: boolean;
  className?: string;
}

/**
 * Themed text. Variants map to the type scale in `tokens.ts`. No fixed heights, so
 * dynamic type is respected. Pass `className` to extend.
 */
export function AppText({ variant = 'body', muted, className, ...rest }: AppTextProps) {
  return (
    <Text
      className={[VARIANT_CLASS[variant], muted ? 'text-muted' : '', className ?? '']
        .filter(Boolean)
        .join(' ')}
      {...rest}
    />
  );
}
