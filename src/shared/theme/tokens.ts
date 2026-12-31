/**
 * Design tokens — the single source of truth for colour, spacing and type scale.
 *
 * Consumed in two places:
 *  - `tailwind.config.ts` maps these into Tailwind's theme (so `className` utilities
 *    like `text-muted` or `bg-danger` resolve to these values).
 *  - Runtime code that can't use `className` (e.g. the splash background, expo-image
 *    placeholder colours, the status bar) imports the raw values from here.
 *
 * Keep this file free of React Native imports so `tailwind.config.ts` can load it.
 */

/** Colour palette. Priority/read state must never be conveyed by colour alone (a11y). */
export const colors = {
  /** App background. */
  bg: '#ffffff',
  /** Slightly raised surface (cards, skeletons). */
  surface: '#f1f5f9',
  /** Hairline borders and dividers. */
  border: '#e2e8f0',
  /** Primary foreground text. */
  text: '#0f172a',
  /** Secondary / de-emphasised text (also used for expired + read rows). */
  muted: '#64748b',
  /** Primary brand / interactive colour. */
  primary: '#208aef',
  /** Foreground on top of `primary`. */
  onPrimary: '#ffffff',
  /** Destructive / error colour. */
  danger: '#dc2626',
  /** High-priority accent (left border + tag background tint). */
  accent: '#d97706',
  /** Success / positive. */
  success: '#16a34a',
  /** Unread indicator dot. */
  unread: '#208aef',
} as const;

/** Spacing scale (pt). Extends Tailwind's defaults with named steps we reference in code. */
export const spacing = {
  /** Minimum interactive target per WCAG / platform HIG. */
  touch: 44,
} as const;

/** Type scale (pt) used by `AppText` variants. */
export const fontSize = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 22,
  '2xl': 28,
} as const;

/** Corner radii (pt). */
export const radius = {
  sm: 6,
  md: 10,
  lg: 16,
  full: 9999,
} as const;

export type ColorToken = keyof typeof colors;
