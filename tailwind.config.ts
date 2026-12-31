import type { Config } from 'tailwindcss';

import { colors, fontSize, radius, spacing } from './src/shared/theme/tokens';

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
  theme: {
    extend: {
      colors: {
        bg: colors.bg,
        surface: colors.surface,
        border: colors.border,
        text: colors.text,
        muted: colors.muted,
        primary: colors.primary,
        'on-primary': colors.onPrimary,
        danger: colors.danger,
        accent: colors.accent,
        success: colors.success,
        unread: colors.unread,
      },
      fontSize: {
        xs: `${fontSize.xs}px`,
        sm: `${fontSize.sm}px`,
        base: `${fontSize.base}px`,
        lg: `${fontSize.lg}px`,
        xl: `${fontSize.xl}px`,
        '2xl': `${fontSize['2xl']}px`,
      },
      spacing: {
        touch: `${spacing.touch}px`,
      },
      borderRadius: {
        sm: `${radius.sm}px`,
        md: `${radius.md}px`,
        lg: `${radius.lg}px`,
      },
    },
  },
  plugins: [],
};

export default config;
