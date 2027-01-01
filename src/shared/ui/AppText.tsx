import { Text, type TextProps } from 'react-native';

type Variant = 'title' | 'subtitle' | 'body' | 'meta' | 'caption';

const VARIANT_CLASS: Record<Variant, string> = {
  title: 'text-title font-bold tracking-[-0.2px] text-text',
  // "subtitle" is the heading type (20/26).
  subtitle: 'text-heading font-bold text-text',
  body: 'font-regular text-body text-text',
  meta: 'font-regular text-meta text-muted',
  caption: 'font-regular text-caption text-muted',
};

/** Any weight class already picks a font family (see the plugin in tailwind.config.ts). */
const HAS_WEIGHT = /\bfont-(regular|normal|medium|semibold|bold)\b/;

export interface AppTextProps extends TextProps {
  variant?: Variant;
  /** Visually and semantically de-emphasise (read/expired rows). */
  muted?: boolean;
  className?: string;
}

/**
 * Themed text. Variants map to the type scale in `tokens.ts` (Atkinson Hyperlegible).
 * No fixed heights, so dynamic type is respected. Pass `className` to extend.
 */
export function AppText({ variant = 'body', muted, className, ...rest }: AppTextProps) {
  const classes = [VARIANT_CLASS[variant], muted ? 'text-muted' : '', className ?? '']
    .filter(Boolean)
    .join(' ');
  // Custom fonts have one family per weight: default to Regular unless a weight is set.
  return (
    <Text className={HAS_WEIGHT.test(classes) ? classes : `font-regular ${classes}`} {...rest} />
  );
}
