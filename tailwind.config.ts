import type { Config } from 'tailwindcss';
import plugin from 'tailwindcss/plugin';

import { colors, fontSize, fontWeight, radius, spacing } from './src/shared/theme/tokens';

// Tailwind loads this config via jiti (CommonJS context); the preset ships no ESM types.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const nativewindPreset = require('nativewind/preset');

/**
 * Tailwind / NativeWind theme. Values come from `src/shared/theme/tokens.ts` so the
 * palette has a single source of truth shared with runtime code.
 */
const config: Config = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [nativewindPreset],
  // Custom fonts have no weight axis on native: each weight is its own family. The
  // `fontWeight` utilities are replaced by the plugin below, which sets the family.
  corePlugins: { fontWeight: false },
  theme: {
    extend: {
      colors: {
        bg: colors.bg,
        surface: colors.surface,
        'surface-muted': colors.surfaceMuted,
        border: colors.border,
        text: colors.text,
        muted: colors.muted,
        primary: colors.primary,
        'on-primary': colors.onPrimary,
        accent: colors.accent,
        danger: colors.danger,
        success: colors.success,
        'accent-soft': colors.accentSoft,
        'accent-wash': colors.accentWash,
        'danger-soft': colors.dangerSoft,
        'danger-wash': colors.dangerWash,
        'primary-soft': colors.primarySoft,
        unread: colors.unread,
        'unread-edge': colors.unreadEdge,
        'card-read': colors.cardRead,
        'read-edge': colors.readEdge,
        expired: colors.expired,
        'expired-edge': colors.expiredEdge,
        emergency: colors.emergency,
        'emergency-edge': colors.emergencyEdge,
        'priority-text': colors.priorityText,
        'tag-muted': colors.tagMuted,
        'tag-danger': colors.tagDanger,
        black: colors.black,
        'primary-pressed': colors.primaryPressed,
        'danger-pressed': colors.dangerPressed,
        'danger-soft-pressed': colors.dangerSoftPressed,
        'surface-muted-pressed': colors.surfaceMutedPressed,
      },
      // Semantic type scale (CR §4): text-caption / meta / body / heading / title.
      fontSize: Object.fromEntries(
        Object.entries(fontSize).map(([name, v]) => [
          name,
          [`${v.size}px`, { lineHeight: `${v.lineHeight}px` }],
        ]),
      ),
      spacing: {
        touch: `${spacing.touch}px`,
        gutter: `${spacing.gutter}px`,
        'card-gap': `${spacing.cardGap}px`,
        'card-pad': `${spacing.cardPad}px`,
      },
      maxWidth: {
        measure: `${spacing.measure}px`,
      },
      borderRadius: {
        sm: `${radius.sm}px`,
        md: `${radius.md}px`,
        input: `${radius.input}px`,
        card: `${radius.card}px`,
      },
    },
  },
  plugins: [
    plugin(({ addUtilities }) => {
      addUtilities({
        // System font (SF Pro / Roboto): weights only, never a fontFamily.
        '.font-normal': { fontWeight: fontWeight.regular },
        '.font-regular': { fontWeight: fontWeight.regular },
        '.font-medium': { fontWeight: fontWeight.medium },
        '.font-semibold': { fontWeight: fontWeight.semibold },
        '.font-bold': { fontWeight: fontWeight.bold },
      });
    }),
  ],
};

export default config;
