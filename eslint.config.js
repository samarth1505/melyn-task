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

/**
 * React Compiler guard (blocker B-1). A Zustand store created with `create(...)` is a
 * hook: the compiler only treats a call as a hook when its name starts with `use`, so a
 * store bound to a non-`use` name gets memoised and the UI stops updating (crash on
 * launch). Force every `create(...)` / `create()(...)` binding to be `use`-prefixed.
 */
const STORE_NAME_MESSAGE =
  'Zustand stores are hooks: name them use* (e.g. useSessionStore) or the React Compiler will cache the call and break updates (see SHARED_CONTEXT §5.4 / B-1).';
const ZUSTAND_STORE_NAMING = [
  // const x = create(() => ...)
  {
    selector: "VariableDeclarator[id.name!=/^use/][init.callee.name='create']",
    message: STORE_NAME_MESSAGE,
  },
  // const x = create<T>()(...)  (curried form used with middleware)
  {
    selector: "VariableDeclarator[id.name!=/^use/][init.callee.callee.name='create']",
    message: STORE_NAME_MESSAGE,
  },
];

/**
 * CR-001 §7.2: colours live in `src/shared/theme/tokens.ts` only. Ban hex / rgb() / hsl()
 * literals (including Tailwind arbitrary values like `bg-[#fff]`) everywhere else.
 */
const COLOR_MESSAGE =
  'No hard-coded colours: use a token from src/shared/theme/tokens.ts (className utility or `colors.*`).';
const NO_COLOR_LITERALS = [
  { selector: 'Literal[value=/^#[0-9a-fA-F]{3,8}$/]', message: COLOR_MESSAGE },
  { selector: 'Literal[value=/\\[#[0-9a-fA-F]{3,8}\\]/]', message: COLOR_MESSAGE },
  { selector: 'Literal[value=/\\b(rgba?|hsla?)\\(/]', message: COLOR_MESSAGE },
  {
    selector: 'TemplateElement[value.raw=/\\b(rgba?|hsla?)\\(|#[0-9a-fA-F]{6}\\b/]',
    message: COLOR_MESSAGE,
  },
];

module.exports = [
  ...expoConfig,
  eslintConfigPrettier,
  {
    // `.claude/` holds the vendored Impeccable skill scripts (not app code).
    ignores: ['dist/*', '.expo/*', 'node_modules/*', 'coverage/*', '.claude/*'],
  },
  {
    // Layer rule 1: notices.json is off-limits everywhere by default.
    rules: {
      'no-restricted-imports': ['error', { patterns: [JSON_DATA_IMPORT] }],
    },
  },
  {
    // Blocker B-1 regression guard: enforce use*-named Zustand stores.
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': ['error', ...ZUSTAND_STORE_NAMING],
    },
  },
  {
    // CR-001: no hard-coded colours outside the token file (tests excluded).
    files: ['app/**/*.{ts,tsx}', 'src/**/*.{ts,tsx}'],
    ignores: ['src/shared/theme/tokens.ts', '**/__tests__/**', '**/*.test.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': ['error', ...ZUSTAND_STORE_NAMING, ...NO_COLOR_LITERALS],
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
