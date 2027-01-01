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
        'surface-muted-pressed': colors.surfaceMutedPressed,
        border: colors.border,
        text: colors.text,
        muted: colors.muted,
        primary: colors.primary,
        'primary-pressed': colors.primaryPressed,
        'primary-soft': colors.primarySoft,
        'on-primary': colors.onPrimary,
        danger: colors.danger,
        'danger-pressed': colors.dangerPressed,
        'danger-soft': colors.dangerSoft,
        'danger-soft-pressed': colors.dangerSoftPressed,
        'danger-badge': colors.dangerBadge,
        success: colors.success,
        event: colors.event,
        'event-edge': colors.eventEdge,
        'event-pill': colors.eventPill,
        service: colors.service,
        'service-edge': colors.serviceEdge,
        'service-pill': colors.servicePill,
        emergency: colors.emergency,
        'emergency-edge': colors.emergencyEdge,
        expired: colors.expired,
        'expired-label': colors.expiredLabel,
        'expired-text': colors.expiredText,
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
