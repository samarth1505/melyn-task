/**
 * Design tokens — the single source of truth for colour, type, spacing, radius and
 * motion. `DESIGN.md` (repo root) describes the intent; this file is the implementation
 * (CR-001 §4).
 *
 * Consumed in two places:
 *  - `tailwind.config.ts` maps these into Tailwind's theme (so `className` utilities
 *    like `text-muted` or `bg-danger` resolve to these values).
 *  - Runtime code that can't use `className` (icon colours, Reanimated timing,
 *    the status bar) imports the raw values from here.
 *
 * This is the only file allowed to contain colour literals (ESLint enforces it). Keep it
 * free of React Native imports so `tailwind.config.ts` can load it.
 */

/** Colour palette. Priority/read state must never be conveyed by colour alone (a11y). */
export const colors = {
  /** App background (warm off-white; deep enough that white cards stand off it, CR-002). */
  bg: '#F5F1EA',
  /** Cards, inputs, stat rows. */
  surface: '#FFFFFF',
  /** Skeletons, chips at rest, secondary buttons, failed-image placeholder. */
  surfaceMuted: '#F1ECE4',
  /** Hairlines and dividers (inputs, banners). Cards use `edge` and friends below. */
  border: '#E7DFD3',
  /** Primary text (14:1 on bg). */
  text: '#2B2622',
  /** Secondary text, read titles, meta (5.6:1 on bg). */
  muted: '#6B6258',
  /** Deep river teal: actions, selected chip, unread dot. */
  primary: '#1E6B66',
  /** Foreground on top of `primary` / `danger` fills. */
  onPrimary: '#FFFFFF',
  /** High priority (non-emergency). */
  accent: '#9A4A07',
  /** Emergency and errors. */
  danger: '#B42318',
  /** Positive confirmation. */
  success: '#2F7D4F',

  /** Tints — solid colours so contrast can be checked (accent/danger/primary over surface). */
  /** 12% accent: High-priority tag background, stale banner. */
  accentSoft: '#F3E9E1',
  /** 8% accent: High-priority card background. */
  accentWash: '#F7F1EB',
  /** 12% danger: Emergency tag background, error banners. */
  dangerSoft: '#F6E5E3',
  /** 8% danger: Emergency card background. */
  dangerWash: '#F9EDED',
  /** 12% primary: quiet teal highlights. */
  primarySoft: '#E4EDED',

  /**
   * Notice card states (CR-002 §3.5). Each is a solid fill plus a 1 px edge so every card
   * separates from the page. Precedence: expired, emergency, high priority, unread, read.
   */
  /** Edge of a read (white) card, of an expired card and of a chip at rest. */
  edge: '#D6CDBE',
  /** Unread card fill and its edge (a lighter shade of the teal). */
  unread: '#DCEBE8',
  unreadEdge: '#A9CBC6',
  /** Expired card: quiet, slightly off-white. Edge is `edge`. */
  expired: '#EFEBE3',
  /** High-priority (non-emergency) card fill, edge and tag text (6.1:1 on the fill). */
  priority: '#F9E8C9',
  priorityEdge: '#E0BC72',
  priorityText: '#8A4205',
  /** Emergency card fill and edge. Its tag text is `danger`. */
  emergency: '#F9E0DC',
  emergencyEdge: '#DE9C94',

  /** Pressed tones (slightly deeper than the resting colour). */
  primaryPressed: '#17534F',
  dangerPressed: '#8E1C12',
  surfaceMutedPressed: '#E6DFD3',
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
  /** Cards, banners and the detail image (CR-002: tighter than CR-001's 16). */
  card: 12,
  /** Chips and tags. */
  full: 9999,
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
