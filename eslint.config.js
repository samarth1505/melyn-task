// https://docs.expo.dev/guides/using-eslint/
const expoConfig = require('eslint-config-expo/flat');
const eslintConfigPrettier = require('eslint-config-prettier');

/** Glob for notices.json imports — only the mock API may reach the raw data. */
const JSON_DATA_IMPORT = {
  group: ['@/data/notices.json', '**/data/notices.json'],
  message: 'Only features/notices/api/mockNoticesApi.ts may import notices.json.',
};

/** Glob for api-folder imports — presentational UI must go through hooks/state instead. */
const API_IMPORT = {
  group: ['**/api', '**/api/*', '@/features/*/api', '@/features/*/api/*'],
  message: 'UI components must not import from api/. Use a hook from state/ or the feature hooks/.',
};

module.exports = [
  ...expoConfig,
  eslintConfigPrettier,
  {
    ignores: ['dist/*', '.expo/*', 'node_modules/*', 'coverage/*'],
  },
  {
    // Layer rule 1: notices.json is off-limits everywhere by default.
    rules: {
      'no-restricted-imports': ['error', { patterns: [JSON_DATA_IMPORT] }],
    },
  },
  {
    // The mock API is the one module allowed to read the raw JSON.
    files: ['src/features/notices/api/mockNoticesApi.ts'],
    rules: {
      'no-restricted-imports': 'off',
    },
  },
  {
    // Layer rule 2: UI (shared components + feature components/screens) must not import api/.
    files: [
      'app/**/*.{ts,tsx}',
      'src/shared/ui/**/*.{ts,tsx}',
      'src/features/**/components/**/*.{ts,tsx}',
      'src/features/**/screens/**/*.{ts,tsx}',
      'src/features/**/*Screen.tsx',
    ],
    rules: {
      'no-restricted-imports': ['error', { patterns: [JSON_DATA_IMPORT, API_IMPORT] }],
    },
  },
];
