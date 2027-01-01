import { Text, type TextProps } from 'react-native';

type Variant = 'title' | 'subtitle' | 'body' | 'meta' | 'caption';

/** Size and weight per variant (the type scale in `tokens.ts`). */
const VARIANT_CLASS: Record<Variant, string> = {
  title: 'text-title font-bold tracking-[-0.2px]',
  // "subtitle" is the heading type (20/26).
  subtitle: 'text-heading font-bold',
  body: 'text-body',
  meta: 'text-meta',
  caption: 'text-caption',
};

/** Default colour per variant; dropped when the caller (or `muted`) sets a colour. */
const VARIANT_COLOR: Record<Variant, string> = {
  title: 'text-text',
  subtitle: 'text-text',
  body: 'text-text',
  meta: 'text-muted',
  caption: 'text-muted',
};

// Two classes that set the same property don't reliably override each other in NativeWind
// (it follows stylesheet order, not class order), so defaults are only added when absent.
const HAS_WEIGHT = /\bfont-(regular|normal|medium|semibold|bold)\b/;
const HAS_COLOR =
  /\btext-(text|muted|primary|on-primary|accent|danger|success|bg|surface|expired-text|primary-pressed)\b/;

export interface AppTextProps extends TextProps {
  variant?: Variant;
  /** Visually and semantically de-emphasise (read/expired rows). */
  muted?: boolean;
  className?: string;
}

/**
 * Themed text. Variants map to the type scale in `tokens.ts` (system font: SF Pro / Roboto).
 * No fixed heights, so dynamic type is respected. Pass `className` to extend or override
 * the weight and colour.
 */
export function AppText({ variant = 'body', muted, className, ...rest }: AppTextProps) {
  const custom = [muted ? 'text-muted' : '', className ?? ''].filter(Boolean).join(' ');
  const all = `${VARIANT_CLASS[variant]} ${custom}`;
  const classes = [
    VARIANT_CLASS[variant],
    // Default to the regular weight unless the variant or caller sets one.
    HAS_WEIGHT.test(all) ? '' : 'font-regular',
    HAS_COLOR.test(all) ? '' : VARIANT_COLOR[variant],
    custom,
  ]
    .filter(Boolean)
    .join(' ');
  return <Text className={classes} {...rest} />;
}
