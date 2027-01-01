/**
 * Design tokens — the single source of truth for colour, type, spacing, radius, depth and
 * motion. `DESIGN.md` (repo root) describes the intent; this file is the implementation
 * (CR-001 §4, palette CR-003).
 *
 * Consumed in two places:
 *  - `tailwind.config.ts` maps these into Tailwind's theme (so `className` utilities
 *    like `text-muted` or `bg-danger` resolve to these values).
 *  - Runtime code that can't use `className` (icon colours, shadows, Reanimated timing,
 *    the status bar) imports the raw values from here.
 *
 * This is the only file allowed to contain colour literals (ESLint enforces it). Keep it
 * free of React Native imports so `tailwind.config.ts` can load it.
 */

/**
 * Colour palette (CR-003). One teal, one text colour, one page colour on every screen.
 * State and category are never conveyed by colour alone: each also has an icon, a label, a
 * dot or a weight (a11y). Text pairs are at least 4.5:1 (list in `DESIGN.md`).
 */
export const colors = {
  /** Page background. */
  bg: '#F7F8F6',
  /** Cards, inputs, stat rows, the sheet. */
  surface: '#FFFFFF',
  /** Skeletons, secondary buttons, chips' neutral fills, image placeholders. */
  surfaceMuted: '#EDF0EC',
  surfaceMutedPressed: '#E2E7E3',
  /** Subtle border: general cards, dividers, inputs. */
  border: '#E2E7E3',
  /** Main text. */
  text: '#202522',
  /** Secondary text (5.2:1 on the page, at least 4.9:1 on every surface). */
  muted: '#626A66',
  /** Primary teal: selected chip, unread dot, actions. White on it is 5.1:1. */
  primary: '#087C75',
  /** Dark teal: pressed states and stronger accent text (7.2:1 on the page). */
  primaryPressed: '#075E59',
  /** Foreground on top of `primary` / `danger` fills. */
  onPrimary: '#FFFFFF',
  /** A light teal wash: pressed unselected chip, pressed ghost button. */
  primarySoft: '#E3F1EF',
  /** Emergency text and icon, errors, destructive actions (5.5:1 on the emergency tint). */
  danger: '#A93E35',
  dangerPressed: '#8A322A',
  /** Very light red: error banners, the Log out button. Same value as the emergency tint. */
  dangerSoft: '#FFF0EE',
  dangerSoftPressed: '#F3C7C1',
  /** Fill of the "High priority" badge and the Emergency category pill (`danger` on it 4.8:1). */
  dangerBadge: '#FADCD8',
  /** Positive confirmation. */
  success: '#2F7D4F',

  /**
   * Notice cards are coloured by category (general is a plain white `surface` card with the
   * `border`). Each card also shows the category icon and label. Expired wins over the tint.
   */
  event: '#EFF8F2',
  eventEdge: '#C8E5D0',
  /** Category pill fill on an event card (`primaryPressed` text on it 6.4:1). */
  eventPill: '#DDF0E3',
  service: '#EDF6F5',
  serviceEdge: '#D2E7E4',
  servicePill: '#D9EDEA',
  emergency: '#FFF0EE',
  emergencyEdge: '#F3C7C1',
  /** Expired notices: a muted surface, a compact label and readable text. No teal text on it. */
  expired: '#F2F0EC',
  expiredLabel: '#E5E0D8',
  expiredText: '#625E57',
} as const;

/** Spacing (pt) on a 4-pt grid. Tailwind's default scale (1 = 4pt) covers the rest. */
export const spacing = {
  /** Minimum interactive target per WCAG / platform HIG. */
  touch: 44,
  /** Screen gutters. */
  gutter: 20,
  /** Gap between cards. */
  cardGap: 12,
  /** Padding inside a card. */
  cardPad: 16,
  /** Readable line length for long text (~65 characters of body type). */
  measure: 520,
} as const;

/** Type scale (pt): size / line height. Body stays ≥ 16; everything respects dynamic type. */
export const fontSize = {
  caption: { size: 12, lineHeight: 16 },
  meta: { size: 14, lineHeight: 20 },
  body: { size: 16, lineHeight: 24 },
  heading: { size: 20, lineHeight: 26 },
  title: { size: 28, lineHeight: 34 },
} as const;

/**
 * Typeface: the platform system font (SF Pro on iOS, Roboto on Android). No `fontFamily`
 * is set anywhere, so text uses the native face, needs no font loading and follows the
 * OS Dynamic Type / font-size settings. Hierarchy comes from these weights.
 */
export const fontWeight = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
} as const;

/** Corner radii (pt). */
export const radius = {
  sm: 6,
  md: 10,
  /** Inputs. */
  input: 12,
  /** Cards, banners and the detail image. */
  card: 14,
  /** Top corners of the bottom sheet. */
  sheet: 24,
  /** Chips and tags. */
  full: 9999,
} as const;

/** A very light lift for cards and buttons: barely there, never heavy or blurry. */
export const shadows = {
  card: {
    shadowColor: colors.text,
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
} as const;

/** Motion (ms) and easing. Ease-out only — no bounce or elastic (CR §5.5). */
export const motion = {
  /** Press feedback. */
  press: 120,
  /** Chip highlight / count change. */
  chip: 180,
  /** Read transition (dot fades, title eases). */
  read: 200,
  /** First-load row entrance. */
  entrance: 240,
  /** Delay between staggered rows. */
  stagger: 40,
  /** One shimmer sweep. */
  shimmer: 1400,
  /** Scale while pressed. */
  pressScale: 0.98,
  /** Rise distance (pt) for the entrance. */
  rise: 8,
  /** Cubic-bezier ease-out (out-quart). */
  easeOut: [0.25, 1, 0.5, 1] as const,
} as const;

export type ColorToken = keyof typeof colors;
